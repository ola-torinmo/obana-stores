import { MedusaRequest, MedusaResponse } from "@medusajs/framework"
import type { IOrderModuleService } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, MedusaError, Modules } from "@medusajs/framework/utils"
import { CARRIERS, Dispatch, readDispatch } from "../../../../lib/dispatch"
import { EMAIL_ENABLED } from "../../../../lib/constants"
import { sendPacked, sendShipped } from "../../../../lib/order-emails"
import { P2G_ENABLED } from "../../../../lib/parcel2go"

/**
 * POST /admin/dispatch/:id
 *   { action: "packed" }                                      mark packed (with Parcel2Go on, only once a label is booked)
 *   { action: "posted", carrier, tracking_number?, tracking_url? }  mark posted (emails the customer once)
 *   { action: "already_sent" }                                sent outside the Packing page: mark posted, never email
 *   { action: "undo" }                                        step back one stage (a mistaken tap)
 */
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const logger = req.scope.resolve(ContainerRegistrationKeys.LOGGER)
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const orderService: IOrderModuleService = req.scope.resolve(Modules.ORDER)
  const b = (req.body ?? {}) as any

  const {
    data: [order],
  } = await query.graph({
    entity: "order",
    fields: ["id", "display_id", "email", "status", "canceled_at", "metadata", "shipping_address.first_name", "items.title", "items.product_title", "items.thumbnail", "items.quantity"],
    filters: { id: req.params.id },
  })
  if (!order) throw new MedusaError(MedusaError.Types.NOT_FOUND, "Order not found")
  if (order.status === "canceled" || order.canceled_at) {
    throw new MedusaError(MedusaError.Types.NOT_ALLOWED, "This order was cancelled.")
  }

  const before = readDispatch(order.metadata)
  const now: Dispatch = { ...before }
  const stamp = new Date().toISOString()
  let sendPostedEmail = false
  let sendPackedEmail = false

  if (b.action === "packed") {
    // With Parcel2Go on, an order is packed by booking its label (that marks it packed)
    if (P2G_ENABLED && !before.p2g) {
      throw new MedusaError(MedusaError.Types.NOT_ALLOWED, "Book a label for this order first. Booking it marks the order packed.")
    }
    now.packed_at = before.packed_at ?? stamp
    // Once per order: undoing and packing again doesn't email the customer twice
    sendPackedEmail = !before.packed_email_sent_at && !before.posted_at && !!order.email && EMAIL_ENABLED
  } else if (b.action === "posted") {
    const carrier = String(b.carrier ?? "")
    if (!(carrier in CARRIERS)) throw new MedusaError(MedusaError.Types.INVALID_DATA, "Choose who is delivering it.")
    const byHand = carrier === "Hand delivered"
    // Left blank for a booked Parcel2Go label: use the number Parcel2Go sent, if we have it
    const typed = String(b.tracking_number ?? "").replace(/\s+/g, "").slice(0, 60)
    const number = byHand ? "" : typed || (before.p2g?.tracking_number ?? "")
    const link = byHand ? "" : String(b.tracking_url ?? "").trim().slice(0, 500)
    if (link && !/^https:\/\//.test(link)) {
      throw new MedusaError(MedusaError.Types.INVALID_DATA, "The tracking link should start with https://")
    }
    now.packed_at = before.packed_at ?? stamp
    now.posted_at = before.posted_at ?? stamp
    now.carrier = carrier
    now.tracking_number = number || null
    now.tracking_url = link || null
    sendPostedEmail = !before.posted_email_sent_at && !!order.email && EMAIL_ENABLED
    if (sendPostedEmail) now.posted_email_sent_at = stamp
  } else if (b.action === "already_sent") {
    // Posted with no courier or tracking, and the email counted as done so it is never sent later
    Object.assign(now, {
      packed_at: before.packed_at ?? stamp,
      posted_at: before.posted_at ?? stamp,
      already_sent: true,
      posted_email_sent_at: before.posted_email_sent_at ?? `skipped:${stamp}`,
    })
  } else if (b.action === "undo") {
    if (before.posted_at) {
      // Keep posted_email_sent_at, so posting again doesn't email the customer a second time
      Object.assign(now, { posted_at: null, carrier: null, tracking_number: null, tracking_url: null, already_sent: false })
    } else {
      now.packed_at = null
    }
  } else {
    throw new MedusaError(MedusaError.Types.INVALID_DATA, "Unknown action")
  }

  // Save first, so a failure after this point can never email the customer twice
  await orderService.updateOrders(order.id, { metadata: { ...(order.metadata ?? {}), dispatch: now } })
  logger.info(`[dispatch] order ${order.display_id}: ${b.action}${now.tracking_number ? ` (${now.carrier} ${now.tracking_number})` : ""}`)

  let emailed = false
  if (sendPackedEmail) {
    try {
      const r = await sendPacked(req.scope, order.id, { key: `order-packed-${order.id}-${stamp}` })
      if (r) {
        emailed = true
        now.packed_email_sent_at = stamp
        await orderService.updateOrders(order.id, { metadata: { ...(order.metadata ?? {}), dispatch: now } })
      }
    } catch (e: any) {
      // The order is still packed; the email is tried again if it's packed again after an undo
      logger.error(`[dispatch] "packed" email failed for order ${order.display_id}: ${e?.message ?? e}`)
    }
  }
  if (sendPostedEmail) {
    try {
      // One key per attempt: a failed send can then be retried by marking it posted again
      await sendShipped(req.scope, order.id, { key: `order-shipped-${order.id}-${stamp}`, dispatch: now })
      emailed = true
    } catch (e: any) {
      logger.error(`[dispatch] "on its way" email failed for order ${order.display_id}: ${e?.message ?? e}`)
      // Not sent, so allow it to be sent next time the order is marked posted
      now.posted_email_sent_at = null
      await orderService.updateOrders(order.id, { metadata: { ...(order.metadata ?? {}), dispatch: now } })
    }
  }

  res.json({ dispatch: now, emailed })
}

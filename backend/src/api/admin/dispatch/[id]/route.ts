import { MedusaRequest, MedusaResponse } from "@medusajs/framework"
import type { INotificationModuleService, IOrderModuleService } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, MedusaError, Modules } from "@medusajs/framework/utils"
import { CARRIERS, Dispatch, readDispatch, trackingLink } from "../../../../lib/dispatch"
import { fill, getEmailCopy } from "../../../../lib/email-copy"
import { EmailTemplates } from "../../../../modules/email-notifications/templates"
import {
  EMAIL_ENABLED,
  STORE_INSTAGRAM,
  STORE_NAME,
  STORE_SUPPORT_EMAIL,
  STOREFRONT_URL,
} from "../../../../lib/constants"

/**
 * POST /admin/dispatch/:id
 *   { action: "packed" }                                      mark packed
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

  if (b.action === "packed") {
    now.packed_at = before.packed_at ?? stamp
  } else if (b.action === "posted") {
    const carrier = String(b.carrier ?? "")
    if (!(carrier in CARRIERS)) throw new MedusaError(MedusaError.Types.INVALID_DATA, "Choose who is delivering it.")
    const byHand = carrier === "Hand delivered"
    const number = byHand ? "" : String(b.tracking_number ?? "").replace(/\s+/g, "").slice(0, 60)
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
  if (sendPostedEmail) {
    try {
      const notifications: INotificationModuleService = req.scope.resolve(Modules.NOTIFICATION)
      const copy = await getEmailCopy(req.scope, "order_shipped")
      const firstName = (order as any).shipping_address?.first_name ?? ""
      const courier = now.carrier && !/^(other|hand delivered)$/i.test(now.carrier) ? now.carrier : null
      await notifications.createNotifications({
        to: order.email as string,
        channel: "email",
        template: EmailTemplates.ORDER_SHIPPED,
        // One key per attempt: a failed send can then be retried by marking it posted again
        idempotency_key: `order-shipped-${order.id}-${stamp}`,
        resource_id: order.id,
        resource_type: "order",
        data: {
          storeName: STORE_NAME,
          storefrontUrl: STOREFRONT_URL,
          logoUrl: `${STOREFRONT_URL}/logo-cropped.png`,
          supportEmail: STORE_SUPPORT_EMAIL,
          instagram: STORE_INSTAGRAM,
          firstName,
          copy,
          displayId: order.display_id,
          carrier: now.carrier,
          trackingNumber: now.tracking_number,
          trackingUrl: trackingLink(now),
          trackUrl: `${STOREFRONT_URL}/gb/track-order?order=${order.display_id}`,
          items: (((order as any).items ?? []) as any[]).map((i) => ({
            title: i.product_title || i.title,
            thumbnail: typeof i.thumbnail === "string" && i.thumbnail.startsWith("https://") ? i.thumbnail : null,
            quantity: Number(i.quantity),
          })),
          emailOptions: {
            subject: fill(copy.subject, { name: firstName, order: order.display_id, courier, tracking: now.tracking_number }),
            replyTo: STORE_SUPPORT_EMAIL,
          },
        },
      })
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

import { MedusaRequest, MedusaResponse } from "@medusajs/framework"
import type { IOrderModuleService } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, MedusaError, Modules } from "@medusajs/framework/utils"
import { randomUUID } from "crypto"
import { EMAIL_ENABLED, STORE_NAME } from "../../../../../lib/constants"
import { Dispatch, readDispatch } from "../../../../../lib/dispatch"
import { sendPacked } from "../../../../../lib/order-emails"
import {
  customerAddress, loadSettings, loadShipOrder, P2G_LIVE, p2g, P2GBooking, readParcel, senderMissing, toP2GAddress,
} from "../../../../../lib/parcel2go"

/**
 * POST /admin/parcel2go/:id/book { service, service_name, courier, drop_off, collection_date, parcel, price }
 * Books the chosen service and pays from the Parcel2Go PrePay balance. Refuses if the price is now higher
 * than the one shown, or if this order already has a label.
 */
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const logger = req.scope.resolve(ContainerRegistrationKeys.LOGGER)
  const b = (req.body ?? {}) as any
  const order = await loadShipOrder(req.scope, req.params.id)
  if (!order) throw new MedusaError(MedusaError.Types.NOT_FOUND, "Order not found")
  if (order.status === "canceled" || order.canceled_at) throw new MedusaError(MedusaError.Types.NOT_ALLOWED, "This order was cancelled.")
  const before = readDispatch(order.metadata)
  if (before.p2g && !b.again) throw new MedusaError(MedusaError.Types.NOT_ALLOWED, "This order already has a label. Print it from the order's card.")
  if (before.posted_at) throw new MedusaError(MedusaError.Types.NOT_ALLOWED, "This order is already posted.")

  const service = String(b.service ?? "").trim()
  const shown = Number(b.price)
  if (!service || !Number.isFinite(shown) || shown <= 0) throw new MedusaError(MedusaError.Types.INVALID_DATA, "Choose a service first.")
  let parcel
  try { parcel = readParcel(b.parcel) } catch (e: any) { throw new MedusaError(MedusaError.Types.INVALID_DATA, e.message) }
  if (!parcel.value) parcel.value = Math.round(Number(order.total) || 0)

  const { settings } = await loadSettings(req.scope)
  if (senderMissing(settings.sender).length) throw new MedusaError(MedusaError.Types.NOT_ALLOWED, "Add your sender address in Parcel2Go settings first.")
  const to = customerAddress(order)
  const collectionDate = /^\d{4}-\d{2}-\d{2}$/.test(String(b.collection_date)) ? String(b.collection_date) : undefined
  const body = {
    Items: [{
      Id: randomUUID(),
      CollectionDate: collectionDate,
      OriginCountry: "GBR",
      Service: service,
      Reference: `OBANA-${order.display_id}`,
      CollectionAddress: toP2GAddress(settings.sender),
      Parcels: [{
        Id: "00000000-0000-0000-0000-000000000000",
        Weight: parcel.weight, Length: parcel.length, Width: parcel.width, Height: parcel.height,
        EstimatedValue: parcel.value, ContentsSummary: settings.contents || "Gifts",
        DeliveryAddress: toP2GAddress(to),
      }],
    }],
    CustomerDetails: {
      Email: settings.sender.email,
      Forename: settings.sender.name.split(" ")[0] || STORE_NAME,
      Surname: settings.sender.name.split(" ").slice(1).join(" ") || STORE_NAME,
      Reference: `OBANA-${order.display_id}`,
    },
  }

  const fail = (e: any, step: string) => {
    logger.error(`[parcel2go] ${step} failed for order ${order.display_id}: ${e?.message ?? e}`)
    return new MedusaError(MedusaError.Types.UNEXPECTED_STATE, `Parcel2Go: ${e?.message ?? e}`)
  }

  // 1. Check the address and the price without booking anything
  let verify: any
  try { verify = await p2g("POST", "/orders/verify", body) } catch (e) { throw fail(e, "check") }
  if (Array.isArray(verify?.Errors) && verify.Errors.length) {
    throw new MedusaError(MedusaError.Types.INVALID_DATA, `Parcel2Go: ${verify.Errors.map((e: any) => e?.Message || e?.Description || JSON.stringify(e)).join("; ")}`)
  }
  const price = Number(verify?.TotalPrice ?? verify?.Total ?? (Number(verify?.Cost ?? 0) + Number(verify?.Vat ?? 0)))
  if (Number.isFinite(price) && price > shown + 0.01) {
    throw new MedusaError(MedusaError.Types.NOT_ALLOWED, `The price has gone up to £${price.toFixed(2)}. Get the prices again before booking.`)
  }

  // 2. Create the order, then 3. pay from PrePay
  let created: any
  try { created = await p2g("POST", "/orders", body) } catch (e) { throw fail(e, "booking") }
  const p2gOrderId = String(created?.OrderId ?? "")
  const hash = String(created?.Hash ?? "")
  try {
    await p2g("POST", `/orders/${encodeURIComponent(p2gOrderId)}/paywithprepay?hash=${encodeURIComponent(hash)}`)
  } catch (e: any) {
    logger.error(`[parcel2go] payment failed for order ${order.display_id} (Parcel2Go order ${p2gOrderId}): ${e?.message ?? e}`)
    throw new MedusaError(MedusaError.Types.NOT_ALLOWED, `Parcel2Go couldn't take payment: ${e?.message ?? e}. Check the PrePay balance. Nothing was booked.`)
  }

  const stamp = new Date().toISOString()
  const booking: P2GBooking = {
    order_id: p2gOrderId,
    order_line_id: created?.OrderlineIdMap?.[0]?.OrderLineId ? String(created.OrderlineIdMap[0].OrderLineId) : null,
    hash,
    service,
    service_name: String(b.service_name ?? service).slice(0, 120),
    courier: String(b.courier ?? "").slice(0, 60),
    price: Number.isFinite(price) && price > 0 ? price : shown,
    drop_off: !!b.drop_off,
    collection_date: collectionDate ?? null,
    parcel,
    booked_at: stamp,
    sandbox: !P2G_LIVE,
  }
  const now: Dispatch = { ...before, p2g: booking, packed_at: before.packed_at ?? stamp }
  const orders: IOrderModuleService = req.scope.resolve(Modules.ORDER)
  await orders.updateOrders(order.id, { metadata: { ...(order.metadata ?? {}), dispatch: now } })
  logger.info(`[parcel2go] order ${order.display_id} booked: ${booking.courier} ${booking.service} £${booking.price.toFixed(2)} (Parcel2Go order ${p2gOrderId}${booking.sandbox ? ", sandbox" : ""})`)

  // Booking a label means it's packed: the "packed" email goes once, as from the Packing page
  let emailed = false
  if (!before.packed_at && !before.packed_email_sent_at && order.email && EMAIL_ENABLED) {
    try {
      const r = await sendPacked(req.scope, order.id, { key: `order-packed-${order.id}-${stamp}` })
      if (r) {
        emailed = true
        await orders.updateOrders(order.id, { metadata: { ...(order.metadata ?? {}), dispatch: { ...now, packed_email_sent_at: stamp } } })
      }
    } catch (e: any) {
      logger.error(`[parcel2go] "packed" email failed for order ${order.display_id}: ${e?.message ?? e}`)
    }
  }
  res.json({ booking, emailed })
}

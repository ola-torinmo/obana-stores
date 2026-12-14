import { MedusaRequest, MedusaResponse } from "@medusajs/framework"
import { MedusaError } from "@medusajs/framework/utils"
import { customerAddress, iso3, loadSettings, loadShipOrder, p2g, readParcel, senderMissing } from "../../../../../lib/parcel2go"

/**
 * POST /admin/parcel2go/:id/quotes { parcel: { weight, length, width, height, value? } }
 * Prices from every courier for this order's parcel, cheapest first. Nothing is booked.
 */
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const order = await loadShipOrder(req.scope, req.params.id)
  if (!order) throw new MedusaError(MedusaError.Types.NOT_FOUND, "Order not found")
  const { settings } = await loadSettings(req.scope)
  const missing = senderMissing(settings.sender)
  if (missing.length) throw new MedusaError(MedusaError.Types.NOT_ALLOWED, "Add your sender address in Parcel2Go settings first.")
  let parcel
  try { parcel = readParcel((req.body as any)?.parcel) } catch (e: any) { throw new MedusaError(MedusaError.Types.INVALID_DATA, e.message) }
  if (!parcel.value) parcel.value = Math.round(Number(order.total) || 0)
  const to = customerAddress(order)
  if (!to.postcode) throw new MedusaError(MedusaError.Types.INVALID_DATA, "This order has no delivery postcode.")

  let r: any
  try {
    r = await p2g("POST", "/quotes", {
      CollectionAddress: { Country: iso3(settings.sender.country), Postcode: settings.sender.postcode },
      DeliveryAddress: { Country: iso3(to.country), Postcode: to.postcode },
      Parcels: [{ Value: parcel.value, Weight: parcel.weight, Length: parcel.length, Width: parcel.width, Height: parcel.height }],
    })
  } catch (e: any) {
    throw new MedusaError(MedusaError.Types.UNEXPECTED_STATE, `Parcel2Go: ${e.message}`)
  }
  const quotes = ((r?.Quotes ?? []) as any[])
    .filter((q) => !q.RequiresCustoms && q.Service?.CollectionType !== "Pallet" && Number(q.TotalPrice) > 0)
    .map((q) => ({
      service: q.Service.Slug as string,
      // Parcel2Go still uses Evri's old name, Hermes
      courier: /hermes/i.test(q.Service.CourierName) ? "Evri" : (q.Service.CourierName as string),
      name: String(q.Service.Name).replace(/my ?hermes/gi, "Evri"),
      price: Number(q.TotalPrice),
      drop_off: q.Service.CollectionType === "Shop" || q.Service.CollectionType === "Locker",
      delivery_type: q.Service.DeliveryType as string,
      collection_date: q.Collection ? String(q.Collection).slice(0, 10) : null,
      cut_off: q.CutOff ?? null,
      estimated_delivery: q.EstimatedDeliveryDate ? String(q.EstimatedDeliveryDate).slice(0, 10) : null,
      max_weight: q.Service.MaxWeight ?? null,
      printer: !!q.Service.IsPrinterRequired,
    }))
    .filter((q) => !/pallet/i.test(q.courier))
    .sort((a, b) => a.price - b.price)
  res.json({ quotes, parcel, to: { name: to.name, town: to.town, postcode: to.postcode } })
}

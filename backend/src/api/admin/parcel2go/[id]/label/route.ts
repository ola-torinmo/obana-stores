import { MedusaRequest, MedusaResponse } from "@medusajs/framework"
import { MedusaError } from "@medusajs/framework/utils"
import { readDispatch } from "../../../../../lib/dispatch"
import { loadShipOrder, p2g } from "../../../../../lib/parcel2go"

/** GET /admin/parcel2go/:id/label?size=A4|Label4X6  the booked label as a PDF, to open and print */
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const order = await loadShipOrder(req.scope, req.params.id)
  const booking = order ? readDispatch(order.metadata).p2g : null
  if (!booking) throw new MedusaError(MedusaError.Types.NOT_FOUND, "No label has been booked for this order.")
  const size = (req.query as any)?.size === "Label4X6" ? "Label4X6" : "A4"
  let r: any
  try {
    r = await p2g("GET", `/labels/${encodeURIComponent(booking.order_id)}?referenceType=OrderId&detailLevel=Labels&labelMedia=${size}&labelFormat=PDF`)
  } catch (e: any) {
    throw new MedusaError(MedusaError.Types.UNEXPECTED_STATE, `Parcel2Go: ${e.message}. Labels can take a minute after booking; try again shortly.`)
  }
  const b64 = r?.Base64EncodedLabels?.[0]
  if (!b64) throw new MedusaError(MedusaError.Types.NOT_FOUND, "The label isn't ready yet. Try again in a minute.")
  const pdf = Buffer.from(b64, "base64")
  res.setHeader("Content-Type", "application/pdf")
  res.setHeader("Content-Disposition", `inline; filename="obana-order-${order.display_id}-label.pdf"`)
  res.setHeader("Cache-Control", "private, no-store")
  res.end(pdf)
}

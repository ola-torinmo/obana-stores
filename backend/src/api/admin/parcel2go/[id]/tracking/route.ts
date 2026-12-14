import { MedusaRequest, MedusaResponse } from "@medusajs/framework"
import type { IOrderModuleService } from "@medusajs/framework/types"
import { MedusaError, Modules } from "@medusajs/framework/utils"
import { readDispatch } from "../../../../../lib/dispatch"
import { carrierFor, loadShipOrder, p2g } from "../../../../../lib/parcel2go"

/**
 * GET /admin/parcel2go/:id/tracking  the courier's tracking number for a booked label (it appears
 * about a minute after booking), and the matching courier choice for the Posted form
 */
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const order = await loadShipOrder(req.scope, req.params.id)
  const d = order ? readDispatch(order.metadata) : null
  const booking = d?.p2g
  if (!booking) throw new MedusaError(MedusaError.Types.NOT_FOUND, "No label has been booked for this order.")
  let number: string | null = booking.tracking_number ?? null
  if (!number) {
    try {
      const r: any = await p2g("POST", `/orders/${encodeURIComponent(booking.order_id)}/parcelnumbers`)
      number = (r?.TrackingNumbers ?? []).map((t: any) => t?.TrackingNumber).find((t: any) => t) ?? null
    } catch {
      number = null
    }
    if (number) {
      const orders: IOrderModuleService = req.scope.resolve(Modules.ORDER)
      await orders.updateOrders(order.id, { metadata: { ...(order.metadata ?? {}), dispatch: { ...d, p2g: { ...booking, tracking_number: number } } } })
    }
  }
  res.json({ tracking_number: number, carrier: carrierFor(booking.courier || ""), courier: booking.courier })
}

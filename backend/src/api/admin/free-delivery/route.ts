import { MedusaRequest, MedusaResponse } from "@medusajs/framework"
import { MedusaError } from "@medusajs/framework/utils"
import { getFreeDelivery, setFreeDelivery } from "../../../lib/free-delivery"
import { date } from "../../../lib/journal-validation"
import { notifyStorefront } from "../../../lib/notify-storefront"

// GET /admin/free-delivery
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  res.json(await getFreeDelivery(req.scope))
}

/**
 * POST /admin/free-delivery
 *   { product_id: string, enabled: boolean }  switch one product on/off
 *   { ends_at: ISO date | null }              when the offer ends (all products)
 */
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const b = (req.body ?? {}) as any
  const current = await getFreeDelivery(req.scope)
  let productIds: string[] | undefined
  if (b.product_id !== undefined) {
    if (typeof b.product_id !== "string" || !/^prod_[A-Za-z0-9]+$/.test(b.product_id)) {
      throw new MedusaError(MedusaError.Types.INVALID_DATA, "product_id is not valid")
    }
    if (typeof b.enabled !== "boolean") throw new MedusaError(MedusaError.Types.INVALID_DATA, "enabled must be true or false")
    const set = new Set(current.product_ids)
    if (b.enabled) set.add(b.product_id)
    else set.delete(b.product_id)
    productIds = Array.from(set)
  }
  const endsAt = date(b.ends_at, "ends_at")
  const state = await setFreeDelivery(req.scope, { productIds, endsAt })
  notifyStorefront()
  res.json(state)
}

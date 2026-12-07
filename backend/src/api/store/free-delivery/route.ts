import { MedusaRequest, MedusaResponse } from "@medusajs/framework"
import { getFreeDelivery } from "../../../lib/free-delivery"

// GET /store/free-delivery — products with free delivery right now, and when it ends.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const s = await getFreeDelivery(req.scope)
  res.json(s.active ? { product_ids: s.product_ids, ends_at: s.ends_at } : { product_ids: [], ends_at: null })
}

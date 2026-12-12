import { MedusaRequest, MedusaResponse } from "@medusajs/framework"
import { ContainerRegistrationKeys, MedusaError } from "@medusajs/framework/utils"
import { readDispatch, trackingLink } from "../../../lib/dispatch"

// Simple per-process rate limit: 10 look-ups per IP per 10 minutes, so order
// numbers can't be tried one after another to guess someone's email.
const hits = new Map<string, number[]>()
function rateLimited(ip: string) {
  const now = Date.now()
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60 * 1000)
  recent.push(now)
  hits.set(ip, recent)
  if (hits.size > 5000) hits.clear()
  return recent.length > 10
}

const NOT_FOUND =
  "We couldn't find an order with that number and email. Check both match your order confirmation, then try again."

const royalMailUrl = (n: string) =>
  `https://www.royalmail.com/track-your-item#/tracking-results/${encodeURIComponent(n)}`

/**
 * POST /store/order-status { order_number, email }
 * Lets a shopper, signed in or not, check an order with the order number and
 * the email it was placed with. A wrong number and a wrong email get the same
 * answer, and only what the shopper needs to see comes back.
 */
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const ip = (req.headers["cf-connecting-ip"] as string) || req.ip || "unknown"
  if (rateLimited(ip)) {
    throw new MedusaError(MedusaError.Types.NOT_ALLOWED, "Too many attempts. Please try again in a few minutes.")
  }

  const b = (req.body ?? {}) as any
  const number = Number(String(b.order_number ?? "").replace(/^\s*(OBANA-|#)?/i, "").trim())
  const email = String(b.email ?? "").trim().toLowerCase()
  if (!Number.isInteger(number) || number <= 0 || number > 1e9 || !email || email.length > 200) {
    throw new MedusaError(MedusaError.Types.INVALID_DATA, "Please enter your order number and the email you ordered with.")
  }

  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const {
    data: [order],
  } = await query.graph({
    entity: "order",
    fields: [
      "display_id",
      "email",
      "created_at",
      "status",
      "canceled_at",
      "currency_code",
      "total",
      "metadata",
      "items.title",
      "items.product_title",
      "items.variant_title",
      "items.quantity",
      "items.thumbnail",
      "shipping_address.city",
      "fulfillments.packed_at",
      "fulfillments.shipped_at",
      "fulfillments.delivered_at",
      "fulfillments.canceled_at",
      "fulfillments.labels.tracking_number",
      "fulfillments.labels.tracking_url",
    ],
    filters: { display_id: number },
  })

  if (!order || String(order.email ?? "").trim().toLowerCase() !== email) {
    throw new MedusaError(MedusaError.Types.NOT_FOUND, NOT_FOUND)
  }

  const live = ((order.fulfillments ?? []) as any[]).filter((f) => f && !f.canceled_at)
  const first = (k: string) =>
    live.map((f) => f[k]).filter(Boolean).sort()[0] ?? null
  const all = (k: string) => live.length > 0 && live.every((f) => f[k])
  const tracking = live
    .flatMap((f) => f.labels ?? [])
    .filter((l: any) => l?.tracking_number)
    .map((l: any) => ({
      number: l.tracking_number,
      url: /^https:\/\//.test(l.tracking_url ?? "") ? l.tracking_url : royalMailUrl(l.tracking_number),
      carrier: null as string | null,
    }))

  // Packed / posted as marked on the Packing page in the admin
  const d = readDispatch(order.metadata)
  if (d.tracking_number || d.tracking_url) {
    tracking.unshift({ number: d.tracking_number ?? "", url: trackingLink(d) as any, carrier: d.carrier ?? null })
  }
  const packedFromFulfilment = all("packed_at") || all("shipped_at") ? first("packed_at") ?? first("shipped_at") : null
  const shippedFromFulfilment = all("shipped_at") ? first("shipped_at") : null

  res.json({
    order: {
      display_id: order.display_id,
      created_at: order.created_at,
      canceled: order.status === "canceled" || !!order.canceled_at,
      currency_code: order.currency_code,
      total: Number(order.total),
      city: order.shipping_address?.city ?? null,
      items: ((order.items ?? []) as any[]).map((i) => ({
        title: i.product_title || i.title,
        variant: i.variant_title && i.variant_title !== "Default variant" ? i.variant_title : null,
        quantity: Number(i.quantity),
        thumbnail: i.thumbnail ?? null,
      })),
      packed_at: d.packed_at ?? d.posted_at ?? packedFromFulfilment,
      shipped_at: d.posted_at ?? shippedFromFulfilment,
      carrier: d.posted_at ? d.carrier ?? null : null,
      delivered_at: all("delivered_at") ? first("delivered_at") : null,
      tracking,
    },
  })
}

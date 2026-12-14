import { MedusaRequest, MedusaResponse } from "@medusajs/framework"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { CARRIERS, PACKING_STARTED_AT, readDispatch } from "../../../lib/dispatch"
import { loadSettings, P2G_ENABLED, P2G_LIVE, senderMissing } from "../../../lib/parcel2go"

/**
 * GET /admin/dispatch
 * Orders from the last 60 days for the Packing page, newest first, in three groups:
 * to pack, packed (waiting to be posted) and posted (the last 14 days of them).
 * Admin routes need a signed-in admin, so this is never public.
 */
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  // A year back, so an order waiting to be packed or posted never drops off the list.
  // Posted orders are only shown for 14 days (below).
  const since = new Date(Date.now() - 365 * 24 * 3600 * 1000)
  const { data } = await query.graph({
    entity: "order",
    fields: [
      "id", "display_id", "created_at", "email", "status", "canceled_at", "total", "currency_code", "metadata",
      "items.title", "items.product_title", "items.variant_title", "items.quantity", "items.thumbnail",
      "shipping_address.first_name", "shipping_address.last_name", "shipping_address.address_1",
      "shipping_address.address_2", "shipping_address.city", "shipping_address.postal_code", "shipping_address.phone",
      "shipping_methods.name",
    ],
    filters: { created_at: { $gte: since } } as any,
  })

  const recentlyPosted = Date.now() - 14 * 24 * 3600 * 1000
  const orders = (data as any[])
    .filter((o) => o.status !== "canceled" && !o.canceled_at)
    .map((o) => {
      const d = readDispatch(o.metadata)
      const a = o.shipping_address ?? {}
      return {
        id: o.id,
        display_id: o.display_id,
        created_at: o.created_at,
        email: o.email,
        total: Number(o.total),
        currency_code: o.currency_code,
        delivery: o.shipping_methods?.[0]?.name ?? null,
        name: `${a.first_name ?? ""} ${a.last_name ?? ""}`.trim(),
        phone: a.phone ?? null,
        address: [a.address_1, a.address_2, a.city, a.postal_code].filter(Boolean).join(", "),
        items: ((o.items ?? []) as any[]).map((i) => ({
          title: i.product_title || i.title,
          variant: i.variant_title && !/^default/i.test(i.variant_title) ? i.variant_title : null,
          quantity: Number(i.quantity),
          thumbnail: i.thumbnail ?? null,
        })),
        dispatch: d,
        stage: d.posted_at ? "posted" : d.packed_at ? "packed" : "to_pack",
        before_packing_page: new Date(o.created_at) < new Date(PACKING_STARTED_AT),
      }
    })
    .filter((o) => o.stage !== "posted" || new Date(o.dispatch.posted_at as string).getTime() > recentlyPosted)
    .sort((a, b) => +new Date(b.created_at) - +new Date(a.created_at))

  const older = orders.filter((o) => o.stage !== "posted" && o.before_packing_page).length
  const { settings: p2gSettings } = await loadSettings(req.scope)
  res.json({
    orders,
    carriers: Object.keys(CARRIERS),
    older_unsent: older,
    packing_started_at: PACKING_STARTED_AT,
    parcel2go: {
      enabled: P2G_ENABLED,
      sandbox: !P2G_LIVE,
      ready: P2G_ENABLED && senderMissing(p2gSettings.sender).length === 0,
      label: p2gSettings.label,
      presets: p2gSettings.presets,
    },
  })
}

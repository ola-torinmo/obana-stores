import { MedusaContainer } from "@medusajs/framework/types"
import { Modules } from "@medusajs/framework/utils"

/**
 * Product-level free delivery, built on one automatic Medusa promotion.
 *
 * Rule: items.product.id  eq  [free-delivery product ids]
 * Medusa's "eq" means EVERY item in the basket must be on the list, so:
 *   - only free-delivery products in the basket -> delivery is free
 *   - any other product in the basket            -> standard delivery, charged once
 * The offer ends automatically at the campaign's ends_at.
 *
 * Safety: a promotion with no rules applies to every order, so when the list
 * becomes empty the promotion is set to draft BEFORE its rule is removed.
 */
export const FREE_DELIVERY_CODE = "FREE-DELIVERY"
const ATTRIBUTE = "items.product.id"

export type FreeDeliveryState = {
  promotion_id: string | null
  product_ids: string[]
  ends_at: string | null
  active: boolean
}

async function load(container: MedusaContainer) {
  const promotions: any = container.resolve(Modules.PROMOTION)
  const [promo] = await promotions.listPromotions(
    { code: FREE_DELIVERY_CODE },
    { relations: ["rules", "rules.values", "campaign", "application_method"], take: 1 }
  )
  return { promotions, promo }
}

export async function getFreeDelivery(container: MedusaContainer): Promise<FreeDeliveryState> {
  const { promo } = await load(container)
  if (!promo) return { promotion_id: null, product_ids: [], ends_at: null, active: false }
  const rule = (promo.rules ?? []).find((r: any) => r.attribute === ATTRIBUTE)
  const product_ids: string[] = (rule?.values ?? []).map((v: any) => v.value)
  const ends_at = promo.campaign?.ends_at ? new Date(promo.campaign.ends_at).toISOString() : null
  const starts = promo.campaign?.starts_at ? new Date(promo.campaign.starts_at).getTime() : 0
  const now = Date.now()
  const active =
    promo.status === "active" &&
    product_ids.length > 0 &&
    (!ends_at || new Date(ends_at).getTime() > now) &&
    starts <= now
  return { promotion_id: promo.id, product_ids, ends_at, active }
}

export async function setFreeDelivery(
  container: MedusaContainer,
  { productIds, endsAt }: { productIds?: string[]; endsAt?: Date | null }
): Promise<FreeDeliveryState> {
  const { promotions, promo } = await load(container)

  if (!promo) {
    const ids = Array.from(new Set(productIds ?? []))
    const [campaign] = await promotions.createCampaigns([
      {
        name: "Free delivery",
        campaign_identifier: "free-delivery",
        starts_at: new Date(),
        ends_at: endsAt ?? null,
      },
    ])
    await promotions.createPromotions([
      {
        code: FREE_DELIVERY_CODE,
        type: "standard",
        status: ids.length ? "active" : "draft",
        is_automatic: true,
        campaign_id: campaign.id,
        application_method: { type: "percentage", target_type: "shipping_methods", allocation: "across", value: 100 },
        rules: ids.length ? [{ attribute: ATTRIBUTE, operator: "eq", values: ids }] : [],
      },
    ])
    return getFreeDelivery(container)
  }

  if (endsAt !== undefined && promo.campaign?.id) {
    await promotions.updateCampaigns([{ id: promo.campaign.id, ends_at: endsAt }])
  }

  if (productIds !== undefined) {
    const ids = Array.from(new Set(productIds))
    const rule = (promo.rules ?? []).find((r: any) => r.attribute === ATTRIBUTE)
    if (!ids.length) {
      // Pause first so the promotion is never active without its product rule
      await promotions.updatePromotions([{ id: promo.id, status: "draft" }])
      if (rule) await promotions.removePromotionRules(promo.id, [rule.id])
    } else {
      if (rule) await promotions.removePromotionRules(promo.id, [rule.id])
      await promotions.addPromotionRules(promo.id, [{ attribute: ATTRIBUTE, operator: "eq", values: ids }])
      await promotions.updatePromotions([{ id: promo.id, status: "active" }])
    }
  }
  return getFreeDelivery(container)
}

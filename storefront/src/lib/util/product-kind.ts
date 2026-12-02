/**
 * One place that decides what kind of thing a product is, so listings, the
 * gift finder and the box builder never mix them up:
 *
 * - "packaging":  gift wrap used by Build a box (not sold on its own)
 * - "gift-box":   a ready-made gift box (not allowed inside a custom box)
 * - "item":       an individual product
 *
 * Business owners control this from the Medusa admin by putting products in
 * the "gift-boxes" or "packaging" categories. The handle rules are fallbacks
 * for products that haven't been categorised yet.
 */
export const GIFT_BOX_CATEGORY = "gift-boxes"
export const PACKAGING_CATEGORY = "packaging"
export const PACKAGING_HANDLES = ["box1", "box2", "box3", "box4"]

type ProductLike = {
  handle?: string | null
  categories?: { handle?: string | null }[] | null
}

const inCategory = (p: ProductLike, handle: string) =>
  (p.categories ?? []).some((c) => c?.handle === handle)

export type ProductKind = "packaging" | "gift-box" | "item"

export function productKind(p: ProductLike): ProductKind {
  const handle = p.handle ?? ""
  if (inCategory(p, PACKAGING_CATEGORY) || PACKAGING_HANDLES.includes(handle)) {
    return "packaging"
  }
  if (inCategory(p, GIFT_BOX_CATEGORY) || /-box$/.test(handle)) {
    return "gift-box"
  }
  return "item"
}

export const isPackaging = (p: ProductLike) => productKind(p) === "packaging"
export const isGiftBox = (p: ProductLike) => productKind(p) === "gift-box"
export const isItem = (p: ProductLike) => productKind(p) === "item"

/** Cheapest calculated price (in major units) and whether anything is in stock. */
export function priceAndStock(p: {
  variants?: any[] | null
}): { price: number | null; inStock: boolean; variantId: string | null } {
  let best: { price: number; id: string } | null = null
  let inStock = false
  for (const v of p.variants ?? []) {
    const amount = v?.calculated_price?.calculated_amount
    const available =
      !v?.manage_inventory || v?.allow_backorder || (v?.inventory_quantity ?? 0) > 0
    if (available) inStock = true
    if (typeof amount === "number" && available && (!best || amount < best.price)) {
      best = { price: amount, id: v.id }
    }
  }
  if (!best) {
    // nothing available: still report the lowest price for display
    for (const v of p.variants ?? []) {
      const amount = v?.calculated_price?.calculated_amount
      if (typeof amount === "number" && (!best || amount < best.price)) best = { price: amount, id: v.id }
    }
  }
  return { price: best?.price ?? null, inStock, variantId: best?.id ?? null }
}

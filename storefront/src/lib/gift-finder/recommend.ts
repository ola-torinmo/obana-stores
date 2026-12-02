import { BOX_MIN_ITEMS } from "@lib/util/box-rules"
import { isGiftBox, isItem, isPackaging, priceAndStock } from "@lib/util/product-kind"

export type Recipient = "expecting" | "new-mum" | "baby" | "myself" | "unsure"
export type Occasion = "pregnancy" | "baby-shower" | "new-arrival" | "postpartum" | "christmas" | "just-because"
export type Budget = "under-15" | "15-30" | "30-50" | "50-plus" | "any"
export type Style = "ready-made" | "build" | "single" | "any"

export type Answers = {
  recipient: Recipient | null
  occasion: Occasion | null
  budget: Budget | null
  style: Style | null
}

export const BUDGETS: Record<Budget, { label: string; min: number; max: number }> = {
  "under-15": { label: "Under £15", min: 0, max: 15 },
  "15-30": { label: "£15 to £30", min: 15, max: 30 },
  "30-50": { label: "£30 to £50", min: 30, max: 50 },
  "50-plus": { label: "£50 or more", min: 50, max: Infinity },
  any: { label: "No set budget", min: 0, max: Infinity },
}

// Which shop categories suit each answer (category handles in Medusa).
const RECIPIENT_CATEGORIES: Record<Recipient, string[]> = {
  expecting: ["pregnancy"],
  "new-mum": ["postpartum"],
  baby: ["baby"],
  myself: ["pregnancy", "postpartum"],
  unsure: [],
}
const OCCASION_CATEGORIES: Record<Occasion, string[]> = {
  pregnancy: ["pregnancy"],
  "baby-shower": ["baby", "pregnancy"],
  "new-arrival": ["baby", "postpartum"],
  postpartum: ["postpartum"],
  christmas: [],
  "just-because": [],
}
const CATEGORY_NAMES: Record<string, string> = {
  pregnancy: "Pregnancy",
  postpartum: "Postpartum",
  baby: "Baby",
}

export type ProductInput = {
  id?: string
  handle?: string | null
  title?: string | null
  thumbnail?: string | null
  categories?: { handle?: string | null }[] | null
  variants?: any[] | null
}

export type Recommendation = {
  product: ProductInput
  kind: "gift-box" | "item"
  price: number
  score: number
  reasons: string[]
}

export type BoxSuggestion = {
  items: { handle: string; title: string; price: number }[]
  packagingPrice: number
  total: number
}

const money = (n: number) => `£${n.toFixed(2).replace(/\.00$/, "")}`

/** Text hints for products that aren't categorised (e.g. gift boxes). */
function keywordCategories(p: ProductInput): string[] {
  const t = `${p.handle ?? ""} ${p.title ?? ""}`.toLowerCase()
  const out: string[] = []
  if (/bump|pregnan|mum-to-be|maternity/.test(t)) out.push("pregnancy")
  if (/postpartum|new mum|recovery/.test(t)) out.push("postpartum")
  if (/baby|newborn|infant/.test(t)) out.push("baby")
  return out
}

/** Shop category handles a product relates to (its categories plus name hints). */
export function relatedCategories(p: ProductInput): string[] {
  return Array.from(
    new Set([
      ...(p.categories ?? []).map((c) => c?.handle ?? "").filter(Boolean),
      ...keywordCategories(p),
    ])
  )
}

/** Customer-facing "suitable for" labels. */
export function suitableFor(p: ProductInput): string[] {
  const cats = relatedCategories(p)
  const out: string[] = []
  if (cats.includes("pregnancy")) out.push("A mum-to-be")
  if (cats.includes("postpartum")) out.push("A new mum")
  if (cats.includes("baby")) out.push("A new baby")
  return out
}

export const matchesRecipient = (p: ProductInput, r: Recipient | null) =>
  !r || r === "unsure" || RECIPIENT_CATEGORIES[r].some((c) => relatedCategories(p).includes(c))

export const matchesOccasion = (p: ProductInput, o: Occasion | null) => {
  if (!o || o === "just-because") return true
  if (o === "christmas") return /christmas|festive/i.test(`${p.title} ${p.handle}`)
  return OCCASION_CATEGORIES[o].some((c) => relatedCategories(p).includes(c))
}

export function recommend(products: ProductInput[], answers: Answers) {
  const budget = BUDGETS[answers.budget ?? "any"]
  const wanted = new Set([
    ...(answers.recipient ? RECIPIENT_CATEGORIES[answers.recipient] : []),
    ...(answers.occasion ? OCCASION_CATEGORIES[answers.occasion] : []),
  ])
  const style = answers.style ?? "any"

  const scored: Recommendation[] = []
  for (const p of products) {
    if (isPackaging(p)) continue
    const kind = isGiftBox(p) ? "gift-box" : isItem(p) ? "item" : null
    if (!kind) continue
    const { price, inStock } = priceAndStock(p)
    if (price == null || !inStock) continue // never recommend what can't be bought
    if (price > budget.max) continue // stay within budget

    const cats = new Set([
      ...(p.categories ?? []).map((c) => c?.handle ?? "").filter(Boolean),
      ...keywordCategories(p),
    ])
    const reasons: string[] = []
    let score = 0

    const matched = Array.from(wanted).filter((c) => cats.has(c))
    if (matched.length) {
      score += 2 * matched.length
      reasons.push(`Chosen for ${matched.map((c) => CATEGORY_NAMES[c] ?? c).join(" and ")}`)
    }
    if (answers.occasion === "christmas" && /christmas|festive/i.test(`${p.title} ${p.handle}`)) {
      score += 3
      reasons.push("Made for Christmas")
    }
    if (kind === "gift-box") {
      score += style === "ready-made" ? 4 : style === "any" ? 1 : 0
      reasons.push("Grab & Go: a ready-made gift box")
    } else if (style === "single") {
      score += 2
    }
    if (price >= budget.min && Number.isFinite(budget.max)) {
      score += 1
      reasons.push(`Within your ${budget.label.toLowerCase()} budget`)
    } else if (Number.isFinite(budget.max)) {
      reasons.push(`Under your budget, at ${money(price)}`)
    }
    reasons.push("In stock")

    // Hide things that clearly don't fit the chosen style
    if (style === "ready-made" && kind !== "gift-box") continue
    if (style === "single" && kind !== "item") continue

    scored.push({ product: p, kind, price, score, reasons })
  }

  scored.sort((a, b) => b.score - a.score || a.price - b.price)

  return { results: scored, box: suggestBox(products, scored, budget.max, style) }
}

/** A starting point for Build a box: the best-matching items that fit the budget. */
function suggestBox(
  products: ProductInput[],
  scored: Recommendation[],
  maxBudget: number,
  style: Style
): BoxSuggestion | { unavailable: string } | null {
  if (style === "ready-made" || style === "single") return null

  const packagingPrices = products
    .filter(isPackaging)
    .map((p) => priceAndStock(p))
    .filter((x) => x.inStock && x.price != null)
    .map((x) => x.price as number)
  const packagingPrice = packagingPrices.length ? Math.min(...packagingPrices) : 0

  const items = scored.filter((r) => r.kind === "item")
  if (items.length < BOX_MIN_ITEMS) {
    return { unavailable: `A custom box needs at least ${BOX_MIN_ITEMS} items. Try a wider budget or a different occasion.` }
  }
  const pick = (list: Recommendation[]) => list.slice(0, BOX_MIN_ITEMS)
  let chosen = pick(items) // best matches first
  let total = chosen.reduce((s, r) => s + r.price, 0) + packagingPrice
  if (total > maxBudget) {
    chosen = pick([...items].sort((a, b) => a.price - b.price)) // cheapest that still match
    total = chosen.reduce((s, r) => s + r.price, 0) + packagingPrice
  }
  if (total > maxBudget) {
    return { unavailable: `A custom box of ${BOX_MIN_ITEMS} items starts from ${money(total)}, which is over this budget.` }
  }
  return {
    items: chosen.map((r) => ({ handle: r.product.handle ?? "", title: r.product.title ?? "", price: r.price })),
    packagingPrice,
    total,
  }
}

import { MedusaRequest, MedusaResponse } from "@medusajs/framework"
import { JOURNAL_MODULE } from "../../../../modules/journal"
import type JournalModuleService from "../../../../modules/journal/service"
import { listLiveArticles, toPublic } from "../helpers"

/**
 * GET /store/journal/articles
 *   ?q=          search title, summary, tags and text
 *   ?category=   journal category handle
 *   ?shop_category= shop category handle (articles linked to it)
 *   ?product=    product handle (articles recommending it)
 *   ?author=     author handle
 *   ?featured=true
 *   ?exclude=    article slug to leave out
 *   ?limit= ?offset=
 */
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const journal: JournalModuleService = req.scope.resolve(JOURNAL_MODULE)
  const q = String(req.query.q ?? "").trim().toLowerCase().slice(0, 100)
  const category = String(req.query.category ?? "")
  const shopCategory = String(req.query.shop_category ?? "")
  const product = String(req.query.product ?? "")
  const author = String(req.query.author ?? "")
  const exclude = String(req.query.exclude ?? "")
  const featured = req.query.featured === "true"
  const limit = Math.min(Number(req.query.limit) || 12, 50)
  const offset = Math.max(Number(req.query.offset) || 0, 0)

  let list = await listLiveArticles(journal)
  if (category) list = list.filter((a: any) => a.category?.handle === category)
  if (shopCategory) {
    list = list.filter((a: any) => ((a.category?.shop_category_handles as string[]) ?? []).includes(shopCategory))
  }
  if (product) list = list.filter((a: any) => ((a.product_handles as string[]) ?? []).includes(product))
  if (author) list = list.filter((a: any) => a.author?.handle === author)
  if (exclude) list = list.filter((a: any) => a.slug !== exclude)
  if (featured) list = list.filter((a: any) => a.featured)
  if (q) {
    const terms = q.split(/\s+/).filter(Boolean)
    list = list.filter((a: any) => {
      const hay = `${a.title} ${a.summary ?? ""} ${(a.tags ?? []).join(" ")} ${a.body ?? ""}`.toLowerCase()
      return terms.every((t) => hay.includes(t))
    })
  }

  res.json({
    articles: list.slice(offset, offset + limit).map((a: any) => toPublic(a)),
    count: list.length,
    limit,
    offset,
  })
}

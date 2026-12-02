import { MedusaRequest, MedusaResponse } from "@medusajs/framework"
import { MedusaError } from "@medusajs/framework/utils"
import { notifyStorefront } from "../../../../lib/notify-storefront"
import { JOURNAL_MODULE } from "../../../../modules/journal"
import type JournalModuleService from "../../../../modules/journal/service"
import { articleInput, assertPublishable } from "../../../../lib/journal-validation"

// GET /admin/journal/articles?q=&status=&category_id=&limit=&offset=
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const journal: JournalModuleService = req.scope.resolve(JOURNAL_MODULE)
  const { q, status, category_id } = req.query as Record<string, string | undefined>
  const limit = Math.min(Number(req.query.limit) || 50, 200)
  const offset = Math.max(Number(req.query.offset) || 0, 0)

  const filters: Record<string, unknown> = {}
  if (status === "draft" || status === "published") filters.status = status
  if (category_id) filters.category_id = category_id
  if (q && q.trim()) {
    const like = `%${q.trim().slice(0, 100)}%`
    filters.$or = [{ title: { $ilike: like } }, { summary: { $ilike: like } }, { slug: { $ilike: like } }]
  }

  const [articles, count] = await journal.listAndCountJournalArticles(filters, {
    relations: ["category", "author"],
    order: { updated_at: "DESC" },
    skip: offset,
    take: limit,
  })
  res.json({ articles, count, limit, offset })
}

// POST /admin/journal/articles
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const journal: JournalModuleService = req.scope.resolve(JOURNAL_MODULE)
  const data = articleInput(req.body, { creating: true }) as any
  data.status ??= "draft"
  data.review_type ??= "none"
  data.review_status ??= data.review_type === "none" ? "not_required" : "pending"
  assertPublishable(data)
  if (data.status === "published" && !data.published_at) data.published_at = new Date()

  const [existing] = await journal.listJournalArticles({ slug: data.slug }, { take: 1 })
  if (existing) throw new MedusaError(MedusaError.Types.DUPLICATE_ERROR, `An article with the URL "${data.slug}" already exists`)

  const article = await journal.createJournalArticles(data)
  notifyStorefront()
  res.status(201).json({ article })
}

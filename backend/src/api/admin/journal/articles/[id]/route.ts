import { MedusaRequest, MedusaResponse } from "@medusajs/framework"
import { MedusaError } from "@medusajs/framework/utils"
import { notifyStorefront } from "../../../../../lib/notify-storefront"
import { JOURNAL_MODULE } from "../../../../../modules/journal"
import type JournalModuleService from "../../../../../modules/journal/service"
import { articleInput, assertPublishable } from "../../../../../lib/journal-validation"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const journal: JournalModuleService = req.scope.resolve(JOURNAL_MODULE)
  const article = await journal.retrieveJournalArticle(req.params.id, { relations: ["category", "author"] })
  res.json({ article })
}

// POST /admin/journal/articles/:id  (partial update)
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const journal: JournalModuleService = req.scope.resolve(JOURNAL_MODULE)
  const current = await journal.retrieveJournalArticle(req.params.id)
  const data = articleInput(req.body, { creating: false }) as any

  // Changing the review type resets approval
  if (data.review_type && data.review_type !== current.review_type && data.review_status === undefined) {
    data.review_status = data.review_type === "none" ? "not_required" : "pending"
  }
  const merged = { ...current, ...data }
  assertPublishable(merged)
  if (merged.status === "published" && !merged.published_at) data.published_at = new Date()

  if (data.slug && data.slug !== current.slug) {
    const [clash] = await journal.listJournalArticles({ slug: data.slug }, { take: 1 })
    if (clash) throw new MedusaError(MedusaError.Types.DUPLICATE_ERROR, `An article with the URL "${data.slug}" already exists`)
  }

  const article = await journal.updateJournalArticles({ id: current.id, ...data })
  notifyStorefront()
  res.json({ article })
}

export async function DELETE(req: MedusaRequest, res: MedusaResponse) {
  const journal: JournalModuleService = req.scope.resolve(JOURNAL_MODULE)
  await journal.retrieveJournalArticle(req.params.id) // 404 if missing
  await journal.deleteJournalArticles(req.params.id)
  notifyStorefront()
  res.json({ id: req.params.id, object: "journal_article", deleted: true })
}

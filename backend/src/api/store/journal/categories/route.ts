import { MedusaRequest, MedusaResponse } from "@medusajs/framework"
import { JOURNAL_MODULE } from "../../../../modules/journal"
import type JournalModuleService from "../../../../modules/journal/service"
import { listLiveArticles } from "../helpers"

// GET /store/journal/categories — all categories with their live article counts
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const journal: JournalModuleService = req.scope.resolve(JOURNAL_MODULE)
  const [categories, live] = await Promise.all([
    journal.listJournalCategories({}, { order: { rank: "ASC" } }),
    listLiveArticles(journal),
  ])
  res.json({
    categories: categories.map((c: any) => ({
      id: c.id,
      name: c.name,
      handle: c.handle,
      description: c.description,
      article_count: live.filter((a: any) => a.category_id === c.id).length,
    })),
  })
}

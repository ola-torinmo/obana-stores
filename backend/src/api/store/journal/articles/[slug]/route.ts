import { MedusaRequest, MedusaResponse } from "@medusajs/framework"
import { MedusaError } from "@medusajs/framework/utils"
import { JOURNAL_MODULE } from "../../../../../modules/journal"
import type JournalModuleService from "../../../../../modules/journal/service"
import { listLiveArticles, toPublic } from "../../helpers"

// GET /store/journal/articles/:slug — published, live articles only (drafts and
// scheduled posts return 404), plus up to three related articles.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const journal: JournalModuleService = req.scope.resolve(JOURNAL_MODULE)
  const live = await listLiveArticles(journal)
  const article = live.find((a: any) => a.slug === req.params.slug)
  if (!article) throw new MedusaError(MedusaError.Types.NOT_FOUND, "Article not found")

  const tagSet = new Set<string>((article.tags as unknown as string[]) ?? [])
  const related = live
    .filter((a: any) => a.id !== article.id)
    .map((a: any) => ({
      a,
      score:
        (a.category_id && a.category_id === article.category_id ? 3 : 0) +
        ((a.tags as string[]) ?? []).filter((t) => tagSet.has(t)).length,
    }))
    .sort((x, y) => y.score - x.score)
    .slice(0, 3)
    .map(({ a }) => toPublic(a))

  res.json({ article: toPublic(article, { withBody: true }), related })
}

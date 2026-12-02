import { MedusaRequest, MedusaResponse } from "@medusajs/framework"
import { MedusaError } from "@medusajs/framework/utils"
import { JOURNAL_MODULE } from "../../../../../modules/journal"
import type JournalModuleService from "../../../../../modules/journal/service"
import { listLiveArticles, toPublic } from "../../helpers"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const journal: JournalModuleService = req.scope.resolve(JOURNAL_MODULE)
  const [author] = await journal.listJournalAuthors({ handle: req.params.handle }, { take: 1 })
  if (!author) throw new MedusaError(MedusaError.Types.NOT_FOUND, "Author not found")
  const live = (await listLiveArticles(journal)).filter((a: any) => a.author_id === author.id)
  res.json({
    author: { name: author.name, handle: author.handle, role: author.role, bio: author.bio, avatar_url: author.avatar_url },
    articles: live.map((a: any) => toPublic(a)),
  })
}

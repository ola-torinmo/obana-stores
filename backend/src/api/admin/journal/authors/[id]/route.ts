import { MedusaRequest, MedusaResponse } from "@medusajs/framework"
import { MedusaError } from "@medusajs/framework/utils"
import { notifyStorefront } from "../../../../../lib/notify-storefront"
import { JOURNAL_MODULE } from "../../../../../modules/journal"
import type JournalModuleService from "../../../../../modules/journal/service"
import { slug, str, url } from "../../../../../lib/journal-validation"

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const journal: JournalModuleService = req.scope.resolve(JOURNAL_MODULE)
  await journal.retrieveJournalAuthor(req.params.id)
  const b = (req.body ?? {}) as any
  const data: Record<string, unknown> = {
    name: str(b.name, "name", { max: 120 }),
    handle: slug(b.handle, "handle"),
    role: str(b.role, "role", { max: 120 }),
    bio: str(b.bio, "bio", { max: 1500 }),
    avatar_url: url(b.avatar_url, "avatar_url"),
  }
  for (const k of Object.keys(data)) if (data[k] === undefined) delete data[k]
  const author = await journal.updateJournalAuthors({ id: req.params.id, ...data })
  notifyStorefront()
  res.json({ author })
}

export async function DELETE(req: MedusaRequest, res: MedusaResponse) {
  const journal: JournalModuleService = req.scope.resolve(JOURNAL_MODULE)
  const [, count] = await journal.listAndCountJournalArticles({ author_id: req.params.id }, { take: 1 })
  if (count > 0) {
    throw new MedusaError(MedusaError.Types.NOT_ALLOWED, `This author still has ${count} article(s). Reassign them first.`)
  }
  await journal.deleteJournalAuthors(req.params.id)
  notifyStorefront()
  res.json({ id: req.params.id, object: "journal_author", deleted: true })
}

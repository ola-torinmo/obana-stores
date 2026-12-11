import { MedusaRequest, MedusaResponse } from "@medusajs/framework"
import { MedusaError } from "@medusajs/framework/utils"
import { notifyStorefront } from "../../../../lib/notify-storefront"
import { JOURNAL_MODULE } from "../../../../modules/journal"
import type JournalModuleService from "../../../../modules/journal/service"
import { slug, str, url } from "../../../../lib/journal-validation"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const journal: JournalModuleService = req.scope.resolve(JOURNAL_MODULE)
  const authors = await journal.listJournalAuthors({}, { order: { name: "ASC" } })
  res.json({ authors })
}

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const journal: JournalModuleService = req.scope.resolve(JOURNAL_MODULE)
  const b = (req.body ?? {}) as any
  const data = {
    name: str(b.name, "name", { max: 120, required: true })!,
    handle: slug(b.handle, "handle", true)!,
    role: str(b.role, "role", { max: 120 }) ?? null,
    bio: str(b.bio, "bio", { max: 1500 }) ?? null,
    avatar_url: url(b.avatar_url, "avatar_url") ?? null,
  }
  const [clash] = await journal.listJournalAuthors({ handle: data.handle }, { take: 1 })
  if (clash) throw new MedusaError(MedusaError.Types.DUPLICATE_ERROR, `Author "${data.handle}" already exists`)
  const author = await journal.createJournalAuthors(data)
  notifyStorefront()
  res.status(201).json({ author })
}

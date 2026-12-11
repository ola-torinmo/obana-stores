import { MedusaRequest, MedusaResponse } from "@medusajs/framework"
import { MedusaError } from "@medusajs/framework/utils"
import { notifyStorefront } from "../../../../../lib/notify-storefront"
import { JOURNAL_MODULE } from "../../../../../modules/journal"
import type JournalModuleService from "../../../../../modules/journal/service"
import { handles, slug, str } from "../../../../../lib/journal-validation"

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const journal: JournalModuleService = req.scope.resolve(JOURNAL_MODULE)
  await journal.retrieveJournalCategory(req.params.id)
  const b = (req.body ?? {}) as any
  const data: Record<string, unknown> = {
    name: str(b.name, "name", { max: 80 }),
    handle: slug(b.handle, "handle"),
    description: str(b.description, "description", { max: 400 }),
    shop_category_handles: handles(b.shop_category_handles, "shop_category_handles"),
    rank: Number.isInteger(b.rank) ? b.rank : undefined,
  }
  for (const k of Object.keys(data)) if (data[k] === undefined) delete data[k]
  const category = await journal.updateJournalCategories({ id: req.params.id, ...data })
  notifyStorefront()
  res.json({ category })
}

export async function DELETE(req: MedusaRequest, res: MedusaResponse) {
  const journal: JournalModuleService = req.scope.resolve(JOURNAL_MODULE)
  const [, count] = await journal.listAndCountJournalArticles({ category_id: req.params.id }, { take: 1 })
  if (count > 0) {
    throw new MedusaError(MedusaError.Types.NOT_ALLOWED, `This category still has ${count} article(s). Move them to another category first.`)
  }
  await journal.deleteJournalCategories(req.params.id)
  notifyStorefront()
  res.json({ id: req.params.id, object: "journal_category", deleted: true })
}

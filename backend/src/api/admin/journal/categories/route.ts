import { MedusaRequest, MedusaResponse } from "@medusajs/framework"
import { MedusaError } from "@medusajs/framework/utils"
import { notifyStorefront } from "../../../../lib/notify-storefront"
import { JOURNAL_MODULE } from "../../../../modules/journal"
import type JournalModuleService from "../../../../modules/journal/service"
import { handles, slug, str } from "../../../../lib/journal-validation"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const journal: JournalModuleService = req.scope.resolve(JOURNAL_MODULE)
  const categories = await journal.listJournalCategories({}, { order: { rank: "ASC" } })
  res.json({ categories })
}

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const journal: JournalModuleService = req.scope.resolve(JOURNAL_MODULE)
  const b = (req.body ?? {}) as any
  const data = {
    name: str(b.name, "name", { max: 80, required: true })!,
    handle: slug(b.handle, "handle", true)!,
    description: str(b.description, "description", { max: 400 }) ?? null,
    shop_category_handles: handles(b.shop_category_handles, "shop_category_handles") ?? null,
    rank: Number.isInteger(b.rank) ? b.rank : 0,
  }
  const [clash] = await journal.listJournalCategories({ handle: data.handle }, { take: 1 })
  if (clash) throw new MedusaError(MedusaError.Types.DUPLICATE_ERROR, `Category "${data.handle}" already exists`)
  const category = await journal.createJournalCategories(data as any)
  notifyStorefront()
  res.status(201).json({ category })
}

import { MedusaRequest, MedusaResponse } from "@medusajs/framework"
import { JOURNAL_MODULE } from "../../../../modules/journal"
import type JournalModuleService from "../../../../modules/journal/service"

// GET /admin/journal/subscribers — newsletter sign-ups with consent time
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const journal: JournalModuleService = req.scope.resolve(JOURNAL_MODULE)
  const limit = Math.min(Number(req.query.limit) || 100, 500)
  const offset = Math.max(Number(req.query.offset) || 0, 0)
  const [subscribers, count] = await journal.listAndCountJournalSubscribers(
    { unsubscribed_at: null },
    { order: { consented_at: "DESC" }, skip: offset, take: limit }
  )
  res.json({ subscribers, count, limit, offset })
}

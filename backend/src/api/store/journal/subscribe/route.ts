import { MedusaRequest, MedusaResponse } from "@medusajs/framework"
import { MedusaError } from "@medusajs/framework/utils"
import { JOURNAL_MODULE } from "../../../../modules/journal"
import type JournalModuleService from "../../../../modules/journal/service"
import { email as parseEmail, str } from "../../../../lib/journal-validation"

// Simple per-process rate limit: 5 sign-ups per IP per 10 minutes.
const hits = new Map<string, number[]>()
function rateLimited(ip: string) {
  const now = Date.now()
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60 * 1000)
  recent.push(now)
  hits.set(ip, recent)
  if (hits.size > 5000) hits.clear()
  return recent.length > 5
}

/**
 * POST /store/journal/subscribe { email, consent: true, source? }
 * Stores explicit marketing consent with a timestamp. Always answers the same
 * way whether or not the email already exists, so it can't be used to check
 * who has subscribed.
 */
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const ip = (req.headers["cf-connecting-ip"] as string) || req.ip || "unknown"
  if (rateLimited(ip)) {
    throw new MedusaError(MedusaError.Types.NOT_ALLOWED, "Too many attempts. Please try again in a few minutes.")
  }
  const b = (req.body ?? {}) as any
  if (b.consent !== true) {
    throw new MedusaError(MedusaError.Types.INVALID_DATA, "Please tick the box to agree to receive our emails.")
  }
  const email = parseEmail(b.email)
  const source = str(b.source, "source", { max: 60 }) ?? "journal"

  const journal: JournalModuleService = req.scope.resolve(JOURNAL_MODULE)
  const [existing] = await journal.listJournalSubscribers({ email }, { take: 1 })
  if (!existing) {
    await journal.createJournalSubscribers({ email, source, consented_at: new Date() })
  } else if (existing.unsubscribed_at) {
    await journal.updateJournalSubscribers({ id: existing.id, unsubscribed_at: null, consented_at: new Date(), source })
  }
  res.json({ subscribed: true })
}

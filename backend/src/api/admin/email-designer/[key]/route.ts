import { MedusaRequest, MedusaResponse } from "@medusajs/framework"
import { MedusaError, Modules } from "@medusajs/framework/utils"
import { cleanCopy, EMAILS, EmailKey, loadAllCopy, withDefaults } from "../../../../lib/email-copy"

/**
 * POST /admin/email-designer/:key { copy }   save the wording
 * POST /admin/email-designer/:key { reset: true }   go back to the original wording
 */
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const key = req.params.key as EmailKey
  if (!EMAILS[key]) throw new MedusaError(MedusaError.Types.NOT_FOUND, "Unknown email")
  const b = (req.body ?? {}) as any

  const { store, saved } = await loadAllCopy(req.scope)
  if (!store) throw new MedusaError(MedusaError.Types.NOT_FOUND, "Store not found")
  const next = { ...saved }
  if (b.reset) delete next[key]
  else next[key] = cleanCopy(b.copy)

  const storeService = req.scope.resolve(Modules.STORE)
  await storeService.updateStores(store.id, { metadata: { ...(store.metadata ?? {}), email_copy: next } })
  res.json({ copy: withDefaults(key, next[key]), edited: !!next[key] })
}

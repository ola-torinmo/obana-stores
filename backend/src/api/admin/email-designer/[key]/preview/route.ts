import { MedusaRequest, MedusaResponse } from "@medusajs/framework"
import { MedusaError } from "@medusajs/framework/utils"
import { cleanCopy, EMAILS, EmailKey, unknownTags, withDefaults } from "../../../../../lib/email-copy"
import { renderExample } from "../../../../../lib/email-preview"

// POST /admin/email-designer/:key/preview { copy }: the email as it would look, with example details
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const key = req.params.key as EmailKey
  if (!EMAILS[key]) throw new MedusaError(MedusaError.Types.NOT_FOUND, "Unknown email")
  const typed = cleanCopy((req.body as any)?.copy)
  // Tags this email can't fill in, per box, so the page can point at them
  const unknown: Record<string, string[]> = {}
  for (const [field, v] of Object.entries(typed)) {
    if (typeof v === "string") {
      const bad = unknownTags(key, v)
      if (bad.length) unknown[field] = [...new Set(bad)]
    }
  }
  res.json({ ...(await renderExample(key, withDefaults(key, typed))), unknown })
}

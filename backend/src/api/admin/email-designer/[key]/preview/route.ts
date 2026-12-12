import { MedusaRequest, MedusaResponse } from "@medusajs/framework"
import { MedusaError } from "@medusajs/framework/utils"
import { cleanCopy, EMAILS, EmailKey, withDefaults } from "../../../../../lib/email-copy"
import { renderExample } from "../../../../../lib/email-preview"

// POST /admin/email-designer/:key/preview { copy }: the email as it would look, with example details
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const key = req.params.key as EmailKey
  if (!EMAILS[key]) throw new MedusaError(MedusaError.Types.NOT_FOUND, "Unknown email")
  res.json(await renderExample(key, withDefaults(key, cleanCopy((req.body as any)?.copy))))
}

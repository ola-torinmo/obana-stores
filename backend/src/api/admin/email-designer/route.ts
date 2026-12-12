import { MedusaRequest, MedusaResponse } from "@medusajs/framework"
import { EMAIL_TAGS, EMAILS, EmailKey, LIMITS, loadAllCopy, TAGS, withDefaults } from "../../../lib/email-copy"
import { LOCAL_SMTP } from "../../../lib/local-smtp"
import { RESEND_API_KEY, RESEND_FROM_EMAIL } from "../../../lib/constants"

// GET /admin/email-designer: each customer email with its current wording and the original wording
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const { saved } = await loadAllCopy(req.scope)
  const emails = (Object.keys(EMAILS) as EmailKey[]).map((key) => ({
    key,
    title: EMAILS[key].title,
    when: EMAILS[key].when,
    defaults: EMAILS[key].defaults,
    copy: withDefaults(key, saved[key]),
    edited: !!saved[key] && Object.keys(saved[key] ?? {}).length > 0,
    tags: EMAIL_TAGS[key].map((tag) => ({ tag: `{${tag}}`, label: TAGS[tag].label, example: TAGS[tag].example, about: TAGS[tag].about })),
  }))
  const user = (req as any).auth_context?.actor_id
  res.json({
    emails,
    limits: LIMITS,
    sending: RESEND_API_KEY && RESEND_FROM_EMAIL ? "live" : LOCAL_SMTP ? "local" : "off",
    user,
  })
}

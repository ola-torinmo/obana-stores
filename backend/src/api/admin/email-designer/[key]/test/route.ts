import { MedusaRequest, MedusaResponse } from "@medusajs/framework"
import type { INotificationModuleService } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, MedusaError, Modules } from "@medusajs/framework/utils"
import { cleanCopy, EMAILS, EmailKey, withDefaults } from "../../../../../lib/email-copy"
import { renderExample } from "../../../../../lib/email-preview"
import { LOCAL_SMTP, sendLocalMail } from "../../../../../lib/local-smtp"
import { RESEND_API_KEY, RESEND_FROM_EMAIL, STORE_NAME } from "../../../../../lib/constants"
import { EmailTemplates } from "../../../../../modules/email-notifications/templates"
import { OrderPlacedTemplate } from "../../../../../modules/email-notifications/templates/order-placed"
import { OrderShippedTemplate } from "../../../../../modules/email-notifications/templates/order-shipped"

// POST /admin/email-designer/:key/test { copy, to }: sends the email with example details to one address
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const logger = req.scope.resolve(ContainerRegistrationKeys.LOGGER)
  const key = req.params.key as EmailKey
  if (!EMAILS[key]) throw new MedusaError(MedusaError.Types.NOT_FOUND, "Unknown email")
  const b = (req.body ?? {}) as any
  const to = String(b.to ?? "").trim()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) throw new MedusaError(MedusaError.Types.INVALID_DATA, "Enter the email address to send the test to.")
  const copy = withDefaults(key, cleanCopy(b.copy))
  const { html, subject } = await renderExample(key, copy)

  if (LOCAL_SMTP) {
    await sendLocalMail({ from: `${STORE_NAME} <test@obana.local>`, to, subject: `[Test] ${subject}`, html })
    logger.info(`[email-designer] test "${key}" sent to the local mail server for ${to}`)
    return res.json({ sent: true, where: "local" })
  }
  if (!RESEND_API_KEY || !RESEND_FROM_EMAIL) {
    throw new MedusaError(MedusaError.Types.NOT_ALLOWED, "Email sending isn't set up here, so a test can't be sent.")
  }
  const notifications: INotificationModuleService = req.scope.resolve(Modules.NOTIFICATION)
  const data =
    key === "order_receipt"
      ? { ...OrderPlacedTemplate.PreviewProps, copy }
      : { ...OrderShippedTemplate.PreviewProps, copy }
  await notifications.createNotifications({
    to,
    channel: "email",
    template: key === "order_receipt" ? EmailTemplates.ORDER_PLACED : EmailTemplates.ORDER_SHIPPED,
    data: { ...data, emailOptions: { subject: `[Test] ${subject}` } },
  })
  logger.info(`[email-designer] test "${key}" sent to ${to}`)
  res.json({ sent: true, where: "live" })
}

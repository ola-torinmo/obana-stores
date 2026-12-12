import { MedusaRequest, MedusaResponse } from "@medusajs/framework"
import type { INotificationModuleService } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, MedusaError, Modules } from "@medusajs/framework/utils"
import { EmailTemplates } from "../../../modules/email-notifications/templates"
import { RESEND_API_KEY, RESEND_FROM_EMAIL, STORE_SUPPORT_EMAIL } from "../../../lib/constants"

import { overLimit } from "../../../lib/rate-limit"

export const CONTACT_TOPICS = [
  "Question about an order",
  "Returns or a problem with an item",
  "Product question",
  "Gift boxes and custom orders",
  "Something else",
]

const looksLikeSpam = (text: string) =>
  (text.match(/https?:\/\//gi) ?? []).length > 2 || /\b(seo|backlinks?|crypto|casino|guest post)\b/i.test(text)

/**
 * POST /store/contact { name, email, topic, order_number?, message, website?, started_at? }
 * Emails the message to the shop (STORE_SUPPORT_EMAIL) with reply-to set to the
 * customer. `website` is a hidden trap field real people never fill in, and
 * `started_at` is when the form was shown; anything sent too quickly is a bot.
 * Bots get the same "sent" answer so they can't tell they were dropped.
 */
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const logger = req.scope.resolve(ContainerRegistrationKeys.LOGGER)
  const b = (req.body ?? {}) as any
  const clean = (v: unknown, max: number) => String(v ?? "").replace(/\r\n/g, "\n").trim().slice(0, max)
  const name = clean(b.name, 100)
  const email = clean(b.email, 200)
  const topic = CONTACT_TOPICS.includes(b.topic) ? b.topic : "Something else"
  // Accept "1042", "#1042", "OB-1042" or "Order 1042": keep the digits
  const orderNumber = clean(b.order_number, 20).replace(/\D/g, "")
  const message = clean(b.message, 4000)

  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || message.length < 5) {
    throw new MedusaError(MedusaError.Types.INVALID_DATA, "Please add your name, your email and a message.")
  }
  if (orderNumber && !/^\d{1,9}$/.test(orderNumber)) {
    throw new MedusaError(MedusaError.Types.INVALID_DATA, "The order number is the number on your confirmation email, like 1042.")
  }

  // Counted only once the form is filled in properly, so typing mistakes don't lock anyone out.
  // 5 an hour from one email address, and 60 an hour in total as a flood guard.
  // (All customers reach us through the storefront's server, so IPs can't be told apart.)
  const hour = 60 * 60 * 1000
  if (overLimit(`contact:${email.toLowerCase()}`, 5, hour) || overLimit("contact:all", 60, hour)) {
    throw new MedusaError(MedusaError.Types.NOT_ALLOWED, "You've sent a few messages already. Please try again later, or message us on WhatsApp.")
  }

  const startedAt = Number(b.started_at)
  const tooFast = !Number.isFinite(startedAt) || Date.now() - startedAt < 3000
  if (b.website || tooFast || looksLikeSpam(`${name} ${message}`)) {
    logger.info(`[contact] dropped a likely spam message (${b.website ? "trap field" : tooFast ? "too fast" : "spam words"})`)
    res.json({ sent: true })
    return
  }

  if (!RESEND_API_KEY || !RESEND_FROM_EMAIL) {
    logger.error("[contact] RESEND_API_KEY / RESEND_FROM_EMAIL not set, can't deliver a contact message")
    throw new MedusaError(MedusaError.Types.UNEXPECTED_STATE, "Sorry, the form isn't working right now. Please message us on WhatsApp.")
  }

  const notifications: INotificationModuleService = req.scope.resolve(Modules.NOTIFICATION)
  const sentAt = new Date().toLocaleString("en-GB", {
    weekday: "short", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "Europe/London",
  })
  try {
    await notifications.createNotifications({
      to: STORE_SUPPORT_EMAIL,
      channel: "email",
      template: EmailTemplates.CONTACT_MESSAGE,
      data: {
        name, email, topic, orderNumber: orderNumber || undefined, message, sentAt,
        emailOptions: {
          subject: `${topic}${orderNumber ? ` (order #${orderNumber})` : ""}: ${name}`,
          replyTo: email,
        },
      },
    })
  } catch (e: any) {
    logger.error(`[contact] could not send a message from the Contact us page: ${e?.message ?? e}`)
    throw new MedusaError(MedusaError.Types.UNEXPECTED_STATE, "Sorry, your message didn't send. Please message us on WhatsApp.")
  }
  res.json({ sent: true })
}

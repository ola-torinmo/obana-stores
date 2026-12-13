import { MedusaRequest, MedusaResponse } from "@medusajs/framework"
import type { IOrderModuleService } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, MedusaError, Modules } from "@medusajs/framework/utils"
import { EMAIL_ENABLED } from "../../../../../lib/constants"
import { readDispatch } from "../../../../../lib/dispatch"
import { OrderEmail, sendReceipt, sendShipped } from "../../../../../lib/order-emails"

const LABEL: Record<OrderEmail, string> = { receipt: "Receipt", shipped: "On its way" }
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/** GET /admin/dispatch/:id/resend  -> which emails can be resent, and the resend history */
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const order = await load(req)
  const d = readDispatch(order.metadata)
  res.json({
    email: order.email ?? null,
    sending: EMAIL_ENABLED,
    can: { receipt: !!order.email, shipped: !!order.email && !!d.posted_at },
    posted: !!d.posted_at,
    already_sent: !!d.already_sent,
    history: (order.metadata?.email_log ?? []) as any[],
  })
}

/**
 * POST /admin/dispatch/:id/resend  { email: "receipt" | "shipped", to?: string }
 * Sends the email again, to the customer or to another address, and adds it to the order's history.
 */
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const logger = req.scope.resolve(ContainerRegistrationKeys.LOGGER)
  const b = (req.body ?? {}) as any
  const kind = b.email as OrderEmail
  if (!(kind in LABEL)) throw new MedusaError(MedusaError.Types.INVALID_DATA, "Choose which email to resend.")
  if (!EMAIL_ENABLED) throw new MedusaError(MedusaError.Types.NOT_ALLOWED, "Email sending isn't set up, so nothing can be sent.")

  const order = await load(req)
  const to = String(b.to ?? "").trim() || order.email
  if (!to) throw new MedusaError(MedusaError.Types.INVALID_DATA, "This order has no email address. Type one to send it to.")
  if (to.length > 200 || !EMAIL_RE.test(to)) throw new MedusaError(MedusaError.Types.INVALID_DATA, "That email address doesn't look right.")
  if (kind === "shipped" && !readDispatch(order.metadata).posted_at) {
    throw new MedusaError(MedusaError.Types.NOT_ALLOWED, "This order hasn't been posted yet, so there's no 'on its way' email to send.")
  }

  const at = new Date().toISOString()
  const key = `resend-${kind}-${order.id}-${at}`
  try {
    if (kind === "receipt") await sendReceipt(req.scope, order.id, { key, to })
    else await sendShipped(req.scope, order.id, { key, to })
  } catch (e: any) {
    logger.error(`[resend] ${kind} for order ${order.display_id} to ${to} failed: ${e?.message ?? e}`)
    throw new MedusaError(MedusaError.Types.UNEXPECTED_STATE, "The email couldn't be sent. Try again in a minute.")
  }

  // Keep a short history on the order, newest first
  const log = [{ email: kind, to, at, by: (req as any).auth_context?.actor_id ?? null }, ...((order.metadata?.email_log ?? []) as any[])].slice(0, 20)
  const orders: IOrderModuleService = req.scope.resolve(Modules.ORDER)
  await orders.updateOrders(order.id, { metadata: { ...(order.metadata ?? {}), email_log: log } })
  logger.info(`[resend] ${kind} email for order ${order.display_id} sent to ${to}`)
  res.json({ sent: true, to, email: kind, history: log })
}

async function load(req: MedusaRequest) {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const {
    data: [order],
  } = await query.graph({ entity: "order", fields: ["id", "display_id", "email", "metadata"], filters: { id: req.params.id } })
  if (!order) throw new MedusaError(MedusaError.Types.NOT_FOUND, "Order not found")
  return order as any
}

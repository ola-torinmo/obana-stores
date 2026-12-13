import { MedusaRequest, MedusaResponse } from "@medusajs/framework"
import type { IOrderModuleService } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, MedusaError, Modules } from "@medusajs/framework/utils"
import { EMAIL_ENABLED } from "../../../../../lib/constants"
import { CARRIERS, readDispatch } from "../../../../../lib/dispatch"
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
    carriers: Object.keys(CARRIERS),
    tracking: { carrier: d.carrier ?? null, tracking_number: d.tracking_number ?? null, tracking_url: d.tracking_url ?? null },
    history: (order.metadata?.email_log ?? []) as any[],
  })
}

/**
 * POST /admin/dispatch/:id/resend  { email: "receipt" | "shipped", to?: string, carrier?, tracking_number?, tracking_url? }
 * Sends the email again, to the customer or to another address, and adds it to the order's history.
 * For "shipped", a courier and tracking given here replace the saved ones first, so a wrong number can be corrected.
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
  let dispatch = readDispatch(order.metadata)
  if (kind === "shipped" && !dispatch.posted_at) {
    throw new MedusaError(MedusaError.Types.NOT_ALLOWED, "This order hasn't been posted yet, so there's no 'on its way' email to send.")
  }
  let changedTracking = false
  if (kind === "shipped" && b.carrier !== undefined) {
    const carrier = String(b.carrier ?? "")
    if (!(carrier in CARRIERS)) throw new MedusaError(MedusaError.Types.INVALID_DATA, "Choose who is delivering it.")
    const byHand = carrier === "Hand delivered"
    const number = byHand ? "" : String(b.tracking_number ?? "").replace(/\s+/g, "").slice(0, 60)
    const link = byHand ? "" : String(b.tracking_url ?? "").trim().slice(0, 500)
    if (link && !/^https:\/\//.test(link)) {
      throw new MedusaError(MedusaError.Types.INVALID_DATA, "The tracking link should start with https://")
    }
    changedTracking = carrier !== dispatch.carrier || (number || null) !== (dispatch.tracking_number ?? null) || (link || null) !== (dispatch.tracking_url ?? null)
    dispatch = { ...dispatch, carrier, tracking_number: number || null, tracking_url: link || null, already_sent: false }
  }

  const at = new Date().toISOString()
  const key = `resend-${kind}-${order.id}-${at}`
  try {
    if (kind === "receipt") await sendReceipt(req.scope, order.id, { key, to })
    else await sendShipped(req.scope, order.id, { key, to, dispatch })
  } catch (e: any) {
    logger.error(`[resend] ${kind} for order ${order.display_id} to ${to} failed: ${e?.message ?? e}`)
    throw new MedusaError(MedusaError.Types.UNEXPECTED_STATE, "The email couldn't be sent. Try again in a minute.")
  }

  // Keep a short history on the order, newest first
  const log = [
    { email: kind, to, at, by: (req as any).auth_context?.actor_id ?? null, ...(kind === "shipped" ? { carrier: dispatch.carrier ?? null, tracking_number: dispatch.tracking_number ?? null } : {}) },
    ...((order.metadata?.email_log ?? []) as any[]),
  ].slice(0, 20)
  const orders: IOrderModuleService = req.scope.resolve(Modules.ORDER)
  // The corrected courier and tracking are saved only once the email has gone, so the order and the email agree
  await orders.updateOrders(order.id, { metadata: { ...(order.metadata ?? {}), email_log: log, ...(changedTracking ? { dispatch } : {}) } })
  if (changedTracking) logger.info(`[resend] order ${order.display_id} tracking changed to ${dispatch.carrier} ${dispatch.tracking_number ?? ""}`)
  logger.info(`[resend] ${kind} email for order ${order.display_id} sent to ${to}`)
  res.json({ sent: true, to, email: kind, history: log, tracking: { carrier: dispatch.carrier ?? null, tracking_number: dispatch.tracking_number ?? null, tracking_url: dispatch.tracking_url ?? null } })
}

async function load(req: MedusaRequest) {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const {
    data: [order],
  } = await query.graph({ entity: "order", fields: ["id", "display_id", "email", "metadata"], filters: { id: req.params.id } })
  if (!order) throw new MedusaError(MedusaError.Types.NOT_FOUND, "Order not found")
  return order as any
}

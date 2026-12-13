import { MedusaRequest, MedusaResponse } from "@medusajs/framework"
import type { IOrderModuleService } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { PACKING_STARTED_AT, readDispatch } from "../../../../lib/dispatch"

/**
 * POST /admin/dispatch/already-sent { confirm?: boolean }
 * Orders placed before the Packing page existed were packed and posted outside it.
 * Without confirm: says how many would be marked. With confirm: marks them posted
 * ("already sent"), with no courier, no tracking number and no email to the customer.
 */
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const logger = req.scope.resolve(ContainerRegistrationKeys.LOGGER)
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const orderService: IOrderModuleService = req.scope.resolve(Modules.ORDER)

  const { data } = await query.graph({
    entity: "order",
    fields: ["id", "display_id", "status", "canceled_at", "metadata"],
    filters: { created_at: { $lt: new Date(PACKING_STARTED_AT) } } as any,
  })
  const todo = (data as any[]).filter(
    (o) => o.status !== "canceled" && !o.canceled_at && !readDispatch(o.metadata).posted_at
  )

  if (!(req.body as any)?.confirm) {
    return res.json({ count: todo.length, before: PACKING_STARTED_AT })
  }

  const stamp = new Date().toISOString()
  for (const o of todo) {
    const d = readDispatch(o.metadata)
    await orderService.updateOrders(o.id, {
      metadata: {
        ...(o.metadata ?? {}),
        dispatch: {
          ...d,
          packed_at: d.packed_at ?? stamp,
          posted_at: stamp,
          already_sent: true,
          posted_email_sent_at: d.posted_email_sent_at ?? `skipped:${stamp}`,
        },
      },
    })
  }
  logger.info(`[dispatch] marked ${todo.length} orders placed before the Packing page as already sent (no emails)`)
  res.json({ marked: todo.length })
}

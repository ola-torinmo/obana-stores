// src/subscribers/order-placed.ts
// Emails the customer a receipt when an order is placed (the email itself is built in lib/order-emails.ts).
import type { SubscriberArgs, SubscriberConfig } from '@medusajs/framework'
import { ContainerRegistrationKeys } from '@medusajs/framework/utils'
import { EMAIL_ENABLED } from '../lib/constants'
import { sendReceipt } from '../lib/order-emails'

export default async function orderPlacedHandler({ event, container }: SubscriberArgs<{ id: string }>) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  if (!EMAIL_ENABLED) {
    logger.warn('[order-receipt] RESEND_API_KEY / RESEND_FROM_EMAIL not set, skipping receipt')
    return
  }
  try {
    // The idempotency key stops a duplicate receipt if the event is retried
    const r = await sendReceipt(container, event.data.id, { key: `order-placed-${event.data.id}` })
    logger.info(`[order-receipt] receipt queued for order ${r.displayId}`)
  } catch (e: any) {
    logger.error(`[order-receipt] failed for order ${event.data.id}: ${e?.message ?? e}`)
  }
}

export const config: SubscriberConfig = { event: 'order.placed' }

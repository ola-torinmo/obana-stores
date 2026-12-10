// Emails the shop the moment an order is placed, so nobody has to keep
// checking the admin. Goes to STORE_ORDER_ALERT_EMAIL (default: the shop's
// contact address). Needs Resend set up, like every other store email.
import type { SubscriberArgs, SubscriberConfig } from '@medusajs/framework'
import { ContainerRegistrationKeys, Modules } from '@medusajs/framework/utils'
import { INotificationModuleService } from '@medusajs/framework/types'
import { EmailTemplates } from '../modules/email-notifications/templates'
import { BACKEND_URL, STORE_CONTACT_EMAIL, STORE_ORDER_ALERT_EMAILS } from '../lib/constants'

const money = (value: unknown, currency: string) => {
  const n = Number(value)
  try {
    return new Intl.NumberFormat('en-GB', { style: 'currency', currency: (currency || 'gbp').toUpperCase() }).format(n)
  } catch {
    return `${n.toFixed(2)} ${currency}`
  }
}

const adminBase = () => {
  const u = String(BACKEND_URL).replace(/\/+$/, '')
  return /^https?:\/\//.test(u) ? u : `https://${u}`
}

export default async function newOrderAlert({ event, container }: SubscriberArgs<{ id: string }>) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  if (!STORE_ORDER_ALERT_EMAILS.length) return

  let notifications: INotificationModuleService
  try {
    notifications = container.resolve(Modules.NOTIFICATION)
  } catch {
    logger.warn('[new-order-alert] email is not set up (RESEND_API_KEY / RESEND_FROM_EMAIL), so the shop was not emailed')
    return
  }

  try {
    const query = container.resolve(ContainerRegistrationKeys.QUERY)
    const {
      data: [order],
    } = await query.graph({
      entity: 'order',
      fields: [
        'id',
        'display_id',
        'email',
        'created_at',
        'currency_code',
        'total',
        'items.title',
        'items.product_title',
        'items.variant_title',
        'items.quantity',
        'items.unit_price',
        'shipping_address.*',
        'shipping_methods.name',
      ],
      filters: { id: event.data.id },
    })
    if (!order) return

    const a: any = order.shipping_address ?? {}
    const currency = order.currency_code as string
    const items = ((order.items ?? []) as any[]).map((i) => {
      const variant = i.variant_title && i.variant_title !== 'Default variant' ? ` (${i.variant_title})` : ''
      return {
        title: `${i.product_title || i.title}${variant}`,
        quantity: Number(i.quantity),
        price: money(Number(i.unit_price) * Number(i.quantity), currency),
      }
    })
    const count = items.reduce((n, i) => n + i.quantity, 0)
    const total = money(order.total, currency)
    const name = `${a.first_name ?? ''} ${a.last_name ?? ''}`.trim() || order.email

    await notifications.createNotifications(
      STORE_ORDER_ALERT_EMAILS.map((to) => ({
        to,
        channel: 'email',
        template: EmailTemplates.NEW_ORDER_ALERT,
        data: {
          emailOptions: {
            // Replying goes straight to the customer.
            replyTo: order.email || STORE_CONTACT_EMAIL,
            subject: `New order #${order.display_id}: ${total}, ${count} item${count === 1 ? '' : 's'}`,
          },
          orderNumber: order.display_id,
          placedAt: new Date(order.created_at as any).toLocaleString('en-GB', {
            weekday: 'short',
            day: 'numeric',
            month: 'long',
            hour: '2-digit',
            minute: '2-digit',
            timeZone: 'Europe/London',
          }),
          total,
          customerName: name,
          customerEmail: order.email,
          customerPhone: a.phone || null,
          addressLines: [
            a.company,
            a.address_1,
            a.address_2,
            a.city,
            a.province,
            a.postal_code,
            (a.country_code ?? '').toUpperCase(),
          ].filter(Boolean),
          deliveryMethod: ((order.shipping_methods ?? []) as any[]).map((m) => m?.name).filter(Boolean).join(', ') || null,
          items,
          adminUrl: `${adminBase()}/app/orders/${order.id}`,
          preview: `${name} ordered ${count} item${count === 1 ? '' : 's'} (${total})`,
        },
      }))
    )
    logger.info(`[new-order-alert] emailed the shop about order ${order.display_id}`)
  } catch (e: any) {
    logger.error(`[new-order-alert] could not email the shop about order ${event.data.id}: ${e?.message ?? e}`)
  }
}

export const config: SubscriberConfig = {
  event: 'order.placed',
}

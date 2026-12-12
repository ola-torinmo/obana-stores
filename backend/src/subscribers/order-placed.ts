// src/subscribers/order-placed.ts
// Emails the customer a receipt when an order is placed.
// Needs RESEND_API_KEY and RESEND_FROM_EMAIL set in Railway (see lib/constants.ts).

import type { SubscriberArgs, SubscriberConfig } from '@medusajs/framework'
import type { INotificationModuleService } from '@medusajs/framework/types'
import { ContainerRegistrationKeys, Modules } from '@medusajs/framework/utils'
import { EmailTemplates } from '../modules/email-notifications/templates'
import { fill, getEmailCopy } from '../lib/email-copy'

const safeMoney = (amount: number, currency?: string) => {
  try {
    return new Intl.NumberFormat('en-GB', { style: 'currency', currency: String(currency || 'gbp').toUpperCase() }).format(Number(amount) || 0)
  } catch {
    return `${(Number(amount) || 0).toFixed(2)}`
  }
}
import type { OrderPlacedTemplateProps } from '../modules/email-notifications/templates/order-placed'
import {
  RESEND_API_KEY,
  RESEND_FROM_EMAIL,
  STORE_INSTAGRAM,
  STORE_NAME,
  STORE_SUPPORT_EMAIL,
  STOREFRONT_URL,
} from '../lib/constants'

const num = (v: unknown) => Number(v ?? 0) || 0

export default async function orderPlacedHandler({
  event,
  container,
}: SubscriberArgs<{ id: string }>) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)

  if (!RESEND_API_KEY || !RESEND_FROM_EMAIL) {
    logger.warn('[order-receipt] RESEND_API_KEY / RESEND_FROM_EMAIL not set, skipping receipt')
    return
  }

  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const notificationService: INotificationModuleService = container.resolve(Modules.NOTIFICATION)

  try {
    // 1. Load the order (same approach as royal-mail.ts)
    const {
      data: [order],
    } = await query.graph({
      entity: 'order',
      fields: [
        'id',
        'display_id',
        'email',
        'currency_code',
        'created_at',
        'total',
        'shipping_total',
        'discount_total',
        'tax_total',
        'items.id',
        'items.title',
        'items.product_title',
        'items.variant_title',
        'items.thumbnail',
        'items.quantity',
        'items.unit_price',
        'shipping_address.*',
        'shipping_methods.name',
      ],
      filters: { id: event.data.id },
    })

    if (!order?.email) {
      logger.warn(`[order-receipt] order ${event.data.id} has no email, skipping`)
      return
    }

    // 2. Shape it into plain data for the template
    const a: any = order.shipping_address ?? {}
    const items = ((order.items ?? []) as any[]).map((item) => {
      const unitPrice = num(item.unit_price)
      const quantity = num(item.quantity)
      const variant = item.variant_title
      return {
        id: item.id,
        title: item.product_title || item.title,
        // Medusa names single-variant products "Default variant" - no point showing that
        variant: variant && !/^default/i.test(variant) ? variant : undefined,
        // Only use images on a public https URL, otherwise email clients show a broken image
        thumbnail: typeof item.thumbnail === 'string' && item.thumbnail.startsWith('https://')
          ? item.thumbnail
          : undefined,
        quantity,
        unitPrice,
        lineTotal: unitPrice * quantity,
      }
    })

    const data: OrderPlacedTemplateProps = {
      storeName: STORE_NAME,
      storefrontUrl: STOREFRONT_URL,
      logoUrl: `${STOREFRONT_URL}/logo-cropped.png`,
      supportEmail: STORE_SUPPORT_EMAIL,
      instagram: STORE_INSTAGRAM,
      trackUrl: `${STOREFRONT_URL}/gb/track-order?order=${order.display_id}`,
      order: {
        displayId: order.display_id as any,
        createdAt: new Date(order.created_at as any).toISOString(),
        currencyCode: order.currency_code,
        customerFirstName: a.first_name ?? '',
        items,
        subtotal: items.reduce((sum, i) => sum + i.lineTotal, 0),
        shippingTotal: num(order.shipping_total),
        discountTotal: num(order.discount_total),
        taxTotal: num(order.tax_total),
        total: num(order.total),
        shippingMethod: (order.shipping_methods as any[])?.[0]?.name,
        shippingAddress: {
          name: `${a.first_name ?? ''} ${a.last_name ?? ''}`.trim(),
          company: a.company || undefined,
          address1: a.address_1 ?? '',
          address2: a.address_2 || undefined,
          city: a.city ?? '',
          province: a.province || undefined,
          postalCode: a.postal_code ?? '',
          countryCode: a.country_code ?? '',
        },
      },
    }

    // 3. Send it with the wording from the admin Emails page.
    // The idempotency key stops a duplicate receipt if the event is retried.
    const copy = await getEmailCopy(container, 'order_receipt')
    await notificationService.createNotifications({
      to: order.email,
      channel: 'email',
      template: EmailTemplates.ORDER_PLACED,
      idempotency_key: `order-placed-${order.id}`,
      resource_id: order.id,
      resource_type: 'order',
      data: {
        ...data,
        copy,
        emailOptions: {
          subject: fill(copy.subject, {
            name: data.order.customerFirstName,
            order: order.display_id,
            total: safeMoney(data.order.total, data.order.currencyCode),
          }),
          ...(STORE_SUPPORT_EMAIL ? { replyTo: STORE_SUPPORT_EMAIL } : {}),
        },
      },
    })
    logger.info(`[order-receipt] receipt queued for order ${order.display_id}`)
  } catch (e: any) {
    logger.error(`[order-receipt] failed for order ${event.data.id}: ${e?.message ?? e}`)
  }
}

export const config: SubscriberConfig = {
  event: 'order.placed',
}

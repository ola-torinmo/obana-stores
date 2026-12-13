// Builds and sends the two customer emails about an order, so the first send and any resend
// from the admin look exactly the same:
//   receipt  - "Your receipt for order #N"   (sent when the order is placed)
//   shipped  - "Your order #N is on its way" (sent when it's marked Posted on the Packing page)
import type { MedusaContainer } from "@medusajs/framework/types"
import type { INotificationModuleService } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { EmailTemplates } from "../modules/email-notifications/templates"
import type { OrderPlacedTemplateProps } from "../modules/email-notifications/templates/order-placed"
import { fill, getEmailCopy } from "./email-copy"
import { Dispatch, readDispatch, trackingLink } from "./dispatch"
import { STORE_INSTAGRAM, STORE_NAME, STORE_SUPPORT_EMAIL, STOREFRONT_URL } from "./constants"

export type OrderEmail = "receipt" | "shipped"

const num = (v: unknown) => Number(v ?? 0) || 0
const httpsOnly = (u: unknown) => (typeof u === "string" && u.startsWith("https://") ? u : undefined)
export const safeMoney = (amount: number, currency?: string) => {
  try {
    return new Intl.NumberFormat("en-GB", { style: "currency", currency: String(currency || "gbp").toUpperCase() }).format(Number(amount) || 0)
  } catch {
    return `${(Number(amount) || 0).toFixed(2)}`
  }
}

async function loadOrder(container: MedusaContainer, id: string) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const {
    data: [order],
  } = await query.graph({
    entity: "order",
    fields: [
      "id", "display_id", "email", "currency_code", "created_at", "metadata",
      "total", "shipping_total", "discount_total", "tax_total",
      "items.id", "items.title", "items.product_title", "items.variant_title", "items.thumbnail", "items.quantity", "items.unit_price",
      "shipping_address.*", "shipping_methods.name",
    ],
    filters: { id },
  })
  return order as any
}

/** Sends the receipt. `to` defaults to the order's email. Returns the address it went to. */
export async function sendReceipt(container: MedusaContainer, orderId: string, opts: { key: string; to?: string }) {
  const order = await loadOrder(container, orderId)
  const to = opts.to || order?.email
  if (!order || !to) throw new Error(`order ${orderId} has no email address`)

  const a: any = order.shipping_address ?? {}
  const items = ((order.items ?? []) as any[]).map((item) => {
    const unitPrice = num(item.unit_price), quantity = num(item.quantity), variant = item.variant_title
    return {
      id: item.id,
      title: item.product_title || item.title,
      // Medusa names single-variant products "Default variant": no point showing that
      variant: variant && !/^default/i.test(variant) ? variant : undefined,
      thumbnail: httpsOnly(item.thumbnail),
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
      displayId: order.display_id,
      createdAt: new Date(order.created_at).toISOString(),
      currencyCode: order.currency_code,
      customerFirstName: a.first_name ?? "",
      items,
      subtotal: items.reduce((sum, i) => sum + i.lineTotal, 0),
      shippingTotal: num(order.shipping_total),
      discountTotal: num(order.discount_total),
      taxTotal: num(order.tax_total),
      total: num(order.total),
      shippingMethod: order.shipping_methods?.[0]?.name,
      shippingAddress: {
        name: `${a.first_name ?? ""} ${a.last_name ?? ""}`.trim(),
        company: a.company || undefined,
        address1: a.address_1 ?? "",
        address2: a.address_2 || undefined,
        city: a.city ?? "",
        province: a.province || undefined,
        postalCode: a.postal_code ?? "",
        countryCode: a.country_code ?? "",
      },
    },
  }
  const copy = await getEmailCopy(container, "order_receipt")
  const notifications: INotificationModuleService = container.resolve(Modules.NOTIFICATION)
  await notifications.createNotifications({
    to,
    channel: "email",
    template: EmailTemplates.ORDER_PLACED,
    idempotency_key: opts.key,
    resource_id: order.id,
    resource_type: "order",
    data: {
      ...data,
      copy,
      emailOptions: {
        subject: fill(copy.subject, { name: data.order.customerFirstName, order: order.display_id, total: safeMoney(data.order.total, data.order.currencyCode) }),
        ...(STORE_SUPPORT_EMAIL ? { replyTo: STORE_SUPPORT_EMAIL } : {}),
      },
    },
  })
  return { to, displayId: order.display_id }
}

/** Sends "your order is packed". Returns null without sending when it's switched off in the email designer. */
export async function sendPacked(container: MedusaContainer, orderId: string, opts: { key: string; to?: string; force?: boolean }) {
  const copy = await getEmailCopy(container, "order_packed")
  if (copy.enabled === false && !opts.force) return null
  const order = await loadOrder(container, orderId)
  const to = opts.to || order?.email
  if (!order || !to) throw new Error(`order ${orderId} has no email address`)
  const firstName = order.shipping_address?.first_name ?? ""
  const notifications: INotificationModuleService = container.resolve(Modules.NOTIFICATION)
  await notifications.createNotifications({
    to,
    channel: "email",
    template: EmailTemplates.ORDER_PACKED,
    idempotency_key: opts.key,
    resource_id: order.id,
    resource_type: "order",
    data: {
      storeName: STORE_NAME,
      storefrontUrl: STOREFRONT_URL,
      logoUrl: `${STOREFRONT_URL}/logo-cropped.png`,
      supportEmail: STORE_SUPPORT_EMAIL,
      instagram: STORE_INSTAGRAM,
      firstName,
      copy,
      displayId: order.display_id,
      trackUrl: `${STOREFRONT_URL}/gb/track-order?order=${order.display_id}`,
      items: ((order.items ?? []) as any[]).map((i) => ({ title: i.product_title || i.title, thumbnail: httpsOnly(i.thumbnail) ?? null, quantity: Number(i.quantity) })),
      emailOptions: {
        subject: fill(copy.subject, { name: firstName, order: order.display_id }),
        replyTo: STORE_SUPPORT_EMAIL,
      },
    },
  })
  return { to, displayId: order.display_id }
}

/** Sends "your order is on its way", using the courier and tracking saved on the Packing page. */
export async function sendShipped(container: MedusaContainer, orderId: string, opts: { key: string; to?: string; dispatch?: Dispatch }) {
  const order = await loadOrder(container, orderId)
  const to = opts.to || order?.email
  if (!order || !to) throw new Error(`order ${orderId} has no email address`)
  const d = opts.dispatch ?? readDispatch(order.metadata)
  const firstName = order.shipping_address?.first_name ?? ""
  const courier = d.carrier && !/^(other|hand delivered)$/i.test(d.carrier) ? d.carrier : null
  const copy = await getEmailCopy(container, "order_shipped")
  const notifications: INotificationModuleService = container.resolve(Modules.NOTIFICATION)
  await notifications.createNotifications({
    to,
    channel: "email",
    template: EmailTemplates.ORDER_SHIPPED,
    idempotency_key: opts.key,
    resource_id: order.id,
    resource_type: "order",
    data: {
      storeName: STORE_NAME,
      storefrontUrl: STOREFRONT_URL,
      logoUrl: `${STOREFRONT_URL}/logo-cropped.png`,
      supportEmail: STORE_SUPPORT_EMAIL,
      instagram: STORE_INSTAGRAM,
      firstName,
      copy,
      displayId: order.display_id,
      carrier: d.carrier,
      trackingNumber: d.tracking_number,
      trackingUrl: trackingLink(d),
      trackUrl: `${STOREFRONT_URL}/gb/track-order?order=${order.display_id}`,
      items: ((order.items ?? []) as any[]).map((i) => ({ title: i.product_title || i.title, thumbnail: httpsOnly(i.thumbnail) ?? null, quantity: Number(i.quantity) })),
      emailOptions: {
        subject: fill(copy.subject, { name: firstName, order: order.display_id, courier, tracking: d.tracking_number }),
        replyTo: STORE_SUPPORT_EMAIL,
      },
    },
  })
  return { to, displayId: order.display_id }
}

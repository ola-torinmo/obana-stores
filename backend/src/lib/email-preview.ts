import { render } from "@react-email/components"
import { generateEmailTemplate, EmailTemplates } from "../modules/email-notifications/templates"
import { OrderPlacedTemplate } from "../modules/email-notifications/templates/order-placed"
import { OrderShippedTemplate } from "../modules/email-notifications/templates/order-shipped"
import { OrderPackedTemplate } from "../modules/email-notifications/templates/order-packed"
import { EmailCopy, EmailKey, fill } from "./email-copy"
import { STORE_INSTAGRAM, STORE_NAME, STORE_SUPPORT_EMAIL, STOREFRONT_URL } from "./constants"

const site = {
  storeName: STORE_NAME,
  storefrontUrl: STOREFRONT_URL,
  logoUrl: `${STOREFRONT_URL}/logo-cropped.png`,
  supportEmail: STORE_SUPPORT_EMAIL,
  instagram: STORE_INSTAGRAM,
}

/** The email with example customer details, for the admin preview and test emails. */
export async function renderExample(key: EmailKey, copy: EmailCopy) {
  if (key === "order_receipt") {
    const p = OrderPlacedTemplate.PreviewProps
    const html = await render(generateEmailTemplate(EmailTemplates.ORDER_PLACED, {
      ...p, ...site, trackUrl: `${STOREFRONT_URL}/gb/track-order?order=${p.order.displayId}`, copy,
      order: { ...p.order, createdAt: new Date().toISOString() },
    }))
    return { html, subject: fill(copy.subject, { name: p.order.customerFirstName, order: p.order.displayId, total: `£${p.order.total.toFixed(2)}` }) }
  }
  if (key === "order_packed") {
    const p = OrderPackedTemplate.PreviewProps
    const html = await render(generateEmailTemplate(EmailTemplates.ORDER_PACKED, {
      ...p, ...site, trackUrl: `${STOREFRONT_URL}/gb/track-order?order=${p.displayId}`, copy,
    }))
    return { html, subject: fill(copy.subject, { name: p.firstName, order: p.displayId }) }
  }
  const p = OrderShippedTemplate.PreviewProps
  const html = await render(generateEmailTemplate(EmailTemplates.ORDER_SHIPPED, {
    ...p, ...site, trackUrl: `${STOREFRONT_URL}/gb/track-order?order=${p.displayId}`, copy,
  }))
  return { html, subject: fill(copy.subject, { name: p.firstName, order: p.displayId, courier: p.carrier, tracking: p.trackingNumber }) }
}

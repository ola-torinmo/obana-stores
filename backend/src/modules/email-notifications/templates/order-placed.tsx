import { Column, Hr, Img, Row, Section, Text } from '@react-email/components'
import * as React from 'react'
import { Button, C, FounderNote, heading, Help, Hero, Progress, SANS, Shell, small, text } from './obana-email'

export const ORDER_PLACED = 'order-placed'

export interface ReceiptItem {
  id: string
  title: string
  variant?: string
  thumbnail?: string
  quantity: number
  unitPrice: number
  lineTotal: number
}

export interface OrderPlacedTemplateProps {
  storeName: string
  storefrontUrl: string
  logoUrl?: string
  supportEmail?: string
  instagram?: string
  trackUrl?: string
  preview?: string
  order: {
    displayId: string | number
    createdAt: string
    currencyCode: string
    customerFirstName?: string
    items: ReceiptItem[]
    subtotal: number
    shippingTotal: number
    discountTotal: number
    taxTotal: number
    total: number
    shippingMethod?: string
    shippingAddress: {
      name: string
      company?: string
      address1: string
      address2?: string
      city: string
      province?: string
      postalCode: string
      countryCode: string
    }
  }
}

export const isOrderPlacedTemplateData = (data: any): data is OrderPlacedTemplateProps =>
  typeof data?.order === 'object' && Array.isArray(data.order.items)

// Medusa v2 stores prices in major units (12.5 = £12.50), so no dividing by 100
const money = (amount: number, currency: string) => {
  try {
    return new Intl.NumberFormat('en-GB', { style: 'currency', currency: currency.toUpperCase() }).format(amount)
  } catch {
    return `${amount.toFixed(2)} ${currency.toUpperCase()}`
  }
}

const longDate = (iso: string) => {
  try {
    return new Date(iso).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'Europe/London',
    })
  } catch {
    return iso.slice(0, 10)
  }
}

const countryName = (code: string) => {
  try {
    return new Intl.DisplayNames(['en-GB'], { type: 'region' }).of(code.toUpperCase()) ?? code.toUpperCase()
  } catch {
    return code.toUpperCase()
  }
}

const Line = ({ name, value, strong }: { name: string; value: string; strong?: boolean }) => (
  <Row>
    <Column style={{ padding: '4px 0' }}>
      <Text style={strong ? { ...text, fontWeight: 700, fontSize: '17px' } : small}>{name}</Text>
    </Column>
    <Column align="right" style={{ padding: '4px 0' }}>
      <Text style={strong ? { ...text, fontWeight: 700, fontSize: '17px' } : { ...text, fontSize: '14px' }}>{value}</Text>
    </Column>
  </Row>
)

export const OrderPlacedTemplate: React.FC<OrderPlacedTemplateProps> & {
  PreviewProps: OrderPlacedTemplateProps
} = ({ storeName, storefrontUrl, logoUrl, supportEmail, instagram, trackUrl, preview, order }) => {
  const c = order.currencyCode
  const addr = order.shippingAddress
  const name = order.customerFirstName?.trim()
  const count = order.items.reduce((n, i) => n + i.quantity, 0)

  return (
    <Shell
      preview={preview ?? `Thank you${name ? `, ${name}` : ''}! Your order #${order.displayId} is in and we're getting it ready.`}
      storeName={storeName}
      storefrontUrl={storefrontUrl}
      logoUrl={logoUrl}
      instagram={instagram}
      reason={`You're getting this email because you placed an order with ${storeName}.`}
    >
      <Hero eyebrow={`Order #${order.displayId} · ${longDate(order.createdAt)}`} title={name ? `Thank you, ${name}.` : 'Thank you for your order.'}>
        Your order is in and we're getting it ready. We'll email you again as soon as it's on its way.
      </Hero>

      <Progress done={1} />
      {trackUrl ? <Button href={trackUrl}>Track your order</Button> : null}

      {/* What's in it */}
      <Section style={{ padding: '30px 32px 0' }}>
        <Text style={{ ...heading(20), marginBottom: '6px' }}>
          Your order <span style={{ fontFamily: SANS, fontSize: '14px', color: C.brownLight }}>({count} item{count === 1 ? '' : 's'})</span>
        </Text>
        {order.items.map((item) => (
          <Row key={item.id} style={{ borderBottom: `1px solid ${C.line}` }}>
            <Column width="84" style={{ padding: '14px 14px 14px 0', verticalAlign: 'middle' }}>
              {item.thumbnail ? (
                <Img src={item.thumbnail} alt="" width="70" height="70" style={{ borderRadius: '12px', objectFit: 'cover', backgroundColor: C.cream, display: 'block' }} />
              ) : (
                <div style={{ width: '70px', height: '70px', borderRadius: '12px', backgroundColor: C.blush }} />
              )}
            </Column>
            <Column style={{ padding: '14px 0', verticalAlign: 'middle' }}>
              <Text style={{ ...text, fontWeight: 600 }}>{item.title}</Text>
              <Text style={small}>
                {item.variant ? `${item.variant} · ` : ''}Qty {item.quantity}
              </Text>
            </Column>
            <Column align="right" style={{ padding: '14px 0', verticalAlign: 'middle', whiteSpace: 'nowrap' }}>
              <Text style={text}>{money(item.lineTotal, c)}</Text>
            </Column>
          </Row>
        ))}
        <Section style={{ padding: '12px 0 0' }}>
          <Line name="Subtotal" value={money(order.subtotal, c)} />
          <Line
            name={order.shippingMethod ? `Delivery · ${order.shippingMethod}` : 'Delivery'}
            value={order.shippingTotal > 0 ? money(order.shippingTotal, c) : 'Free'}
          />
          {order.discountTotal > 0 ? <Line name="Discount" value={`-${money(order.discountTotal, c)}`} /> : null}
          <Hr style={{ borderColor: C.line, margin: '10px 0' }} />
          <Line name="Total paid" value={money(order.total, c)} strong />
          {order.taxTotal > 0 ? (
            <Text style={{ ...small, fontSize: '12px', textAlign: 'right' }}>Includes {money(order.taxTotal, c)} tax</Text>
          ) : null}
        </Section>
      </Section>

      {/* Where it's going */}
      <Section style={{ padding: '24px 32px 22px' }}>
        <Text style={{ ...small, fontWeight: 700, color: C.brown, marginBottom: '4px' }}>Delivering to</Text>
        <Text style={text}>
          {[addr.name, addr.company, addr.address1, addr.address2, [addr.city, addr.province].filter(Boolean).join(', '), addr.postalCode, countryName(addr.countryCode)]
            .filter(Boolean)
            .join(', ')}
        </Text>
      </Section>

      <FounderNote photoUrl={`${storefrontUrl}/email/jummie.jpg`}>
        Thank you for choosing Obana. Every order means so much to us, and I hope what's inside brings a little comfort and joy.
      </FounderNote>

      <Help supportEmail={supportEmail} lead="Questions about your order?" />
    </Shell>
  )
}

// Sample data for `pnpm email:dev` (preview server on localhost:3002)
OrderPlacedTemplate.PreviewProps = {
  storeName: 'The Obana Company',
  storefrontUrl: 'https://www.theobanacompany.co.uk',
  logoUrl: 'https://www.theobanacompany.co.uk/logo-cropped.png',
  supportEmail: 'Obanacompany@gmail.com',
  instagram: 'theobanacompany',
  trackUrl: 'https://www.theobanacompany.co.uk/gb/track-order?order=1042',
  order: {
    displayId: 1042,
    createdAt: new Date().toISOString(),
    currencyCode: 'gbp',
    customerFirstName: 'Amara',
    items: [
      { id: 'item_1', title: 'Bamboo Baby Wipes', variant: 'Pack of 4', thumbnail: 'https://www.theobanacompany.co.uk/wipes.jpg', quantity: 2, unitPrice: 12.5, lineTotal: 25 },
      { id: 'item_2', title: 'Newborn Nappies', variant: 'Size 1', thumbnail: 'https://www.theobanacompany.co.uk/nappy.jpg', quantity: 1, unitPrice: 18, lineTotal: 18 },
    ],
    subtotal: 43,
    shippingTotal: 3.99,
    discountTotal: 0,
    taxTotal: 0,
    total: 46.99,
    shippingMethod: 'Tracked delivery',
    shippingAddress: {
      name: 'Amara Okafor',
      address1: '12 Queen Street',
      city: 'Nuneaton',
      postalCode: 'CV11 5AB',
      countryCode: 'gb',
    },
  },
}

export default OrderPlacedTemplate

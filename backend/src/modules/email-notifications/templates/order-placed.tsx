import {
  Body,
  Column,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Img,
  Link,
  Preview,
  Row,
  Section,
  Text,
} from '@react-email/components'
import * as React from 'react'

export const ORDER_PLACED = 'order-placed'

// Obana brand colours (from the storefront's tailwind config / logo)
const PINK = '#E495C0'
const BROWN = '#3D2420'
const BROWN_LIGHT = '#6B4040'
const CREAM = '#F1EAE1'
const LINE = '#EADFD3'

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

const label: React.CSSProperties = {
  margin: '0 0 6px',
  fontSize: '11px',
  letterSpacing: '1.5px',
  textTransform: 'uppercase',
  color: BROWN_LIGHT,
}
const body: React.CSSProperties = { margin: 0, fontSize: '14px', lineHeight: '22px', color: BROWN }
const muted: React.CSSProperties = { ...body, fontSize: '13px', color: BROWN_LIGHT }

const TotalRow = ({ name, value, strong }: { name: string; value: string; strong?: boolean }) => (
  <Row>
    <Column style={{ padding: '3px 0' }}>
      <Text style={strong ? { ...body, fontSize: '16px', fontWeight: 700 } : muted}>{name}</Text>
    </Column>
    <Column align="right" style={{ padding: '3px 0' }}>
      <Text style={strong ? { ...body, fontSize: '16px', fontWeight: 700 } : body}>{value}</Text>
    </Column>
  </Row>
)

export const OrderPlacedTemplate: React.FC<OrderPlacedTemplateProps> & {
  PreviewProps: OrderPlacedTemplateProps
} = ({ storeName, storefrontUrl, logoUrl, supportEmail, instagram, trackUrl, preview, order }) => {
  const c = order.currencyCode
  const addr = order.shippingAddress
  const hello = order.customerFirstName ? `Thanks for your order, ${order.customerFirstName}!` : 'Thanks for your order!'

  return (
    <Html lang="en">
      <Head />
      <Preview>{preview ?? `Your receipt for order #${order.displayId}`}</Preview>
      <Body style={{ backgroundColor: CREAM, margin: 0, padding: '24px 0', fontFamily: 'Helvetica, Arial, sans-serif' }}>
        <Container style={{ maxWidth: '560px', width: '100%', margin: '0 auto' }}>
          {/* Logo */}
          <Section style={{ textAlign: 'center', padding: '8px 0 20px' }}>
            <Link href={storefrontUrl}>
              {logoUrl ? (
                <Img src={logoUrl} alt={storeName} width="150" style={{ margin: '0 auto', display: 'block' }} />
              ) : (
                <Text style={{ ...body, fontSize: '22px', fontWeight: 700, color: PINK }}>{storeName}</Text>
              )}
            </Link>
          </Section>

          {/* Card */}
          <Section style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', padding: '32px 28px' }}>
            <Text style={label}>Order #{order.displayId} · {longDate(order.createdAt)}</Text>
            <Heading as="h1" style={{ margin: '0 0 12px', fontSize: '24px', lineHeight: '30px', color: BROWN }}>
              {hello}
            </Heading>
            <Text style={{ ...body, margin: '0 0 24px' }}>
              We've received your order and we're getting it ready. Here's your receipt.
            </Text>

            {/* Items */}
            <Hr style={{ borderColor: LINE, margin: '0 0 8px' }} />
            {order.items.map((item) => (
              <Row key={item.id} style={{ borderBottom: `1px solid ${LINE}` }}>
                {item.thumbnail ? (
                  <Column width="68" style={{ padding: '12px 12px 12px 0', verticalAlign: 'top' }}>
                    <Img
                      src={item.thumbnail}
                      alt={item.title}
                      width="56"
                      height="56"
                      style={{ borderRadius: '8px', objectFit: 'cover', backgroundColor: CREAM }}
                    />
                  </Column>
                ) : null}
                <Column style={{ padding: '12px 0', verticalAlign: 'top' }}>
                  <Text style={{ ...body, fontWeight: 700 }}>{item.title}</Text>
                  {item.variant ? <Text style={muted}>{item.variant}</Text> : null}
                  <Text style={muted}>
                    Qty {item.quantity}
                    {item.quantity > 1 ? ` × ${money(item.unitPrice, c)}` : ''}
                  </Text>
                </Column>
                <Column align="right" style={{ padding: '12px 0', verticalAlign: 'top', whiteSpace: 'nowrap' }}>
                  <Text style={body}>{money(item.lineTotal, c)}</Text>
                </Column>
              </Row>
            ))}

            {/* Totals */}
            <Section style={{ padding: '12px 0 0' }}>
              <TotalRow name="Subtotal" value={money(order.subtotal, c)} />
              <TotalRow
                name={order.shippingMethod ? `Delivery (${order.shippingMethod})` : 'Delivery'}
                value={order.shippingTotal > 0 ? money(order.shippingTotal, c) : 'Free'}
              />
              {order.discountTotal > 0 ? (
                <TotalRow name="Discount" value={`-${money(order.discountTotal, c)}`} />
              ) : null}
              <Hr style={{ borderColor: LINE, margin: '8px 0' }} />
              <TotalRow name="Total paid" value={money(order.total, c)} strong />
              {order.taxTotal > 0 ? (
                <Text style={{ ...muted, fontSize: '12px', textAlign: 'right' }}>
                  Includes {money(order.taxTotal, c)} tax
                </Text>
              ) : null}
            </Section>

            {/* Delivery address */}
            <Section style={{ marginTop: '28px', backgroundColor: CREAM, borderRadius: '8px', padding: '16px 18px' }}>
              <Text style={label}>Delivering to</Text>
              <Text style={body}>{addr.name}</Text>
              {addr.company ? <Text style={body}>{addr.company}</Text> : null}
              <Text style={body}>{addr.address1}</Text>
              {addr.address2 ? <Text style={body}>{addr.address2}</Text> : null}
              <Text style={body}>
                {addr.city}
                {addr.province ? `, ${addr.province}` : ''}
              </Text>
              <Text style={body}>{addr.postalCode}</Text>
              <Text style={body}>{countryName(addr.countryCode)}</Text>
            </Section>

            {/* Track your order */}
            {trackUrl ? (
              <Section style={{ marginTop: '24px', textAlign: 'center' }}>
                <Link
                  href={trackUrl}
                  style={{ display: 'inline-block', backgroundColor: BROWN, color: '#FFFFFF', fontWeight: 600, fontSize: '15px', textDecoration: 'none', borderRadius: '999px', padding: '12px 26px' }}
                >
                  Track your order
                </Link>
                <Text style={{ ...muted, fontSize: '13px', margin: '10px 0 0' }}>
                  You'll see when it's packed and posted, with the Royal Mail tracking number.
                </Text>
              </Section>
            ) : null}

            {/* Help */}
            <Text style={{ ...muted, margin: '28px 0 0' }}>
              Questions about your order?{' '}
              {supportEmail ? (
                <>
                  Just reply to this email or write to{' '}
                  <Link href={`mailto:${supportEmail}`} style={{ color: BROWN, textDecoration: 'underline' }}>
                    {supportEmail}
                  </Link>
                  .
                </>
              ) : (
                <>Just reply to this email.</>
              )}
            </Text>
          </Section>

          {/* Footer */}
          <Section style={{ textAlign: 'center', padding: '20px 0 8px' }}>
            <Text style={{ ...muted, fontSize: '12px' }}>
              <Link href={storefrontUrl} style={{ color: BROWN_LIGHT }}>
                {storefrontUrl.replace(/^https?:\/\//, '')}
              </Link>
              {instagram ? (
                <>
                  {'  ·  '}
                  <Link href={`https://instagram.com/${instagram}`} style={{ color: BROWN_LIGHT }}>
                    @{instagram}
                  </Link>
                </>
              ) : null}
            </Text>
            <Text style={{ ...muted, fontSize: '12px' }}>
              You're getting this email because you placed an order with {storeName}.
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  )
}

// Sample data for `pnpm email:dev` (preview server on localhost:3002)
OrderPlacedTemplate.PreviewProps = {
  storeName: 'The Obana Company',
  storefrontUrl: 'https://theobanacompany.co.uk',
  logoUrl: 'https://theobanacompany.co.uk/logo-cropped.png',
  supportEmail: 'hello@theobanacompany.co.uk',
  instagram: 'theobanacompany',
  order: {
    displayId: 1042,
    createdAt: new Date().toISOString(),
    currencyCode: 'gbp',
    customerFirstName: 'Amara',
    items: [
      { id: 'item_1', title: 'Bamboo Baby Wipes', variant: 'Pack of 4', quantity: 2, unitPrice: 12.5, lineTotal: 25 },
      { id: 'item_2', title: 'Newborn Nappies', variant: 'Size 1', quantity: 1, unitPrice: 18, lineTotal: 18 },
    ],
    subtotal: 43,
    shippingTotal: 3.99,
    discountTotal: 0,
    taxTotal: 0,
    total: 46.99,
    shippingMethod: 'Royal Mail Tracked 48',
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

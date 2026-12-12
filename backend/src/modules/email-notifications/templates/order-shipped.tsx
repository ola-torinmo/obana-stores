import { Column, Img, Link, Row, Section, Text } from '@react-email/components'
import * as React from 'react'
import { Button, C, FounderNote, heading, Help, Hero, Progress, Shell, small, text } from './obana-email'

export const ORDER_SHIPPED = 'order-shipped'

export interface OrderShippedTemplateProps {
  storeName: string
  storefrontUrl: string
  logoUrl?: string
  supportEmail?: string
  instagram?: string
  firstName?: string
  displayId: string | number
  carrier?: string | null
  trackingNumber?: string | null
  trackingUrl?: string | null
  trackUrl: string
  items?: { title: string; thumbnail?: string | null; quantity: number }[]
}

export const isOrderShippedTemplateData = (data: any): data is OrderShippedTemplateProps =>
  data != null && (typeof data.displayId === 'number' || typeof data.displayId === 'string') && typeof data.trackUrl === 'string'

export const OrderShippedTemplate: React.FC<OrderShippedTemplateProps> & { PreviewProps: OrderShippedTemplateProps } = ({
  storeName, storefrontUrl, logoUrl, supportEmail, instagram, firstName, displayId, carrier, trackingNumber, trackingUrl, trackUrl, items = [],
}) => {
  const byHand = !!carrier && /^hand delivered$/i.test(carrier)
  const by = carrier && !/^(other|hand delivered)$/i.test(carrier) ? carrier : null
  const name = firstName?.trim()

  return (
    <Shell
      preview={`Your order #${displayId} is on its way${trackingNumber ? `. Tracking number ${trackingNumber}` : ''}.`}
      storeName={storeName}
      storefrontUrl={storefrontUrl}
      logoUrl={logoUrl}
      instagram={instagram}
      reason={`You're getting this email because you placed an order with ${storeName}.`}
    >
      <Hero eyebrow={`Order #${displayId}`} title={name ? `It's on its way, ${name}.` : 'Your order is on its way.'}>
        {byHand
          ? "We've packed your order and it's on its way to you by hand."
          : `We've packed your order and handed it to ${by ?? 'the courier'}. Tracked deliveries usually arrive in 2 to 3 working days.`}
      </Hero>

      <Progress done={3} />

      {trackingNumber ? (
        <Section style={{ padding: '22px 32px 0' }}>
          <Section style={{ border: `1px solid ${C.line}`, borderRadius: '16px', padding: '18px 20px', textAlign: 'center' }}>
            <Text style={small}>{by ? `${by} tracking number` : 'Tracking number'}</Text>
            <Text style={{ ...text, fontSize: '20px', lineHeight: '28px', fontWeight: 700, letterSpacing: '1px', marginTop: '4px' }}>
              {trackingNumber}
            </Text>
            {trackingUrl ? (
              <Text style={{ ...small, marginTop: '6px' }}>
                <Link href={trackingUrl} style={{ color: C.pinkText, textDecoration: 'underline' }}>
                  {by ? `Follow it on the ${by} website` : 'Follow your parcel'}
                </Link>
              </Text>
            ) : null}
          </Section>
        </Section>
      ) : null}

      <Button href={trackUrl}>See your order</Button>

      {items.length ? (
        <Section style={{ padding: '28px 32px 10px' }}>
          <Text style={{ ...heading(20), marginBottom: '10px' }}>In your parcel</Text>
          {items.map((it, i) => (
            <Row key={i} style={{ borderBottom: `1px solid ${C.line}` }}>
              <Column width="70" style={{ padding: '10px 12px 10px 0', verticalAlign: 'middle' }}>
                {it.thumbnail ? (
                  <Img src={it.thumbnail} alt="" width="56" height="56" style={{ borderRadius: '10px', objectFit: 'cover', display: 'block', backgroundColor: C.cream }} />
                ) : (
                  <div style={{ width: '56px', height: '56px', borderRadius: '10px', backgroundColor: C.blush }} />
                )}
              </Column>
              <Column style={{ padding: '10px 0', verticalAlign: 'middle' }}>
                <Text style={text}>
                  {it.title}
                  {it.quantity > 1 ? <span style={{ color: C.brownLight }}> × {it.quantity}</span> : null}
                </Text>
              </Column>
            </Row>
          ))}
        </Section>
      ) : null}

      <Section style={{ height: '18px' }} />
      <FounderNote photoUrl={`${storefrontUrl}/email/jummie.jpg`}>
        Your parcel is on its way. I hope it arrives safely and brings a smile. Thank you again for shopping with us.
      </FounderNote>

      <Help supportEmail={supportEmail} lead="Not arrived after 5 working days, or something not right? We'll sort it out." />
    </Shell>
  )
}

OrderShippedTemplate.PreviewProps = {
  storeName: 'The Obana Company',
  storefrontUrl: 'https://www.theobanacompany.co.uk',
  logoUrl: 'https://www.theobanacompany.co.uk/logo-cropped.png',
  supportEmail: 'Obanacompany@gmail.com',
  instagram: 'theobanacompany',
  firstName: 'Amara',
  displayId: 1042,
  carrier: 'Royal Mail',
  trackingNumber: 'TT123456785GB',
  trackingUrl: 'https://www.royalmail.com/track-your-item#/tracking-results/TT123456785GB',
  trackUrl: 'https://www.theobanacompany.co.uk/gb/track-order?order=1042',
  items: [
    { title: 'Bamboo Baby Wipes', thumbnail: 'https://www.theobanacompany.co.uk/wipes.jpg', quantity: 2 },
    { title: 'Newborn Nappies', thumbnail: 'https://www.theobanacompany.co.uk/nappy.jpg', quantity: 1 },
  ],
}

export default OrderShippedTemplate

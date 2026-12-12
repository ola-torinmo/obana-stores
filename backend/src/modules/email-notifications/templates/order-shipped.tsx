import { Body, Container, Head, Heading, Html, Img, Link, Preview, Section, Text } from '@react-email/components'
import * as React from 'react'

export const ORDER_SHIPPED = 'order-shipped'

// Same brand colours as the receipt (order-placed.tsx)
const PINK = '#E495C0'
const BROWN = '#3D2420'
const BROWN_LIGHT = '#6B4040'
const CREAM = '#F1EAE1'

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
}

export const isOrderShippedTemplateData = (data: any): data is OrderShippedTemplateProps =>
  data != null && (typeof data.displayId === 'number' || typeof data.displayId === 'string') && typeof data.trackUrl === 'string'

const body: React.CSSProperties = { margin: 0, fontSize: '14px', lineHeight: '22px', color: BROWN }
const muted: React.CSSProperties = { ...body, fontSize: '13px', color: BROWN_LIGHT }
const label: React.CSSProperties = { margin: '0 0 6px', fontSize: '11px', letterSpacing: '1.5px', textTransform: 'uppercase', color: BROWN_LIGHT }
const button: React.CSSProperties = {
  display: 'inline-block', backgroundColor: BROWN, color: '#FFFFFF', fontWeight: 600, fontSize: '15px',
  textDecoration: 'none', borderRadius: '999px', padding: '12px 26px',
}

export const OrderShippedTemplate: React.FC<OrderShippedTemplateProps> & { PreviewProps: OrderShippedTemplateProps } = ({
  storeName, storefrontUrl, logoUrl, supportEmail, instagram, firstName, displayId, carrier, trackingNumber, trackingUrl, trackUrl,
}) => {
  const by = carrier && !/^(other|hand delivered)$/i.test(carrier) ? carrier : null
  return (

  <Html lang="en">
    <Head />
    <Preview>{`Your order #${displayId} is on its way${trackingNumber ? `. ${by ?? 'Tracking'}: ${trackingNumber}` : ''}`}</Preview>
    <Body style={{ backgroundColor: CREAM, margin: 0, padding: '24px 0', fontFamily: 'Helvetica, Arial, sans-serif' }}>
      <Container style={{ maxWidth: '560px', width: '100%', margin: '0 auto' }}>
        <Section style={{ textAlign: 'center', padding: '8px 0 20px' }}>
          <Link href={storefrontUrl}>
            {logoUrl ? (
              <Img src={logoUrl} alt={storeName} width="150" style={{ margin: '0 auto', display: 'block' }} />
            ) : (
              <Text style={{ ...body, fontSize: '22px', fontWeight: 700, color: PINK }}>{storeName}</Text>
            )}
          </Link>
        </Section>

        <Section style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', padding: '32px 28px' }}>
          <Text style={label}>Order #{displayId}</Text>
          <Heading as="h1" style={{ margin: '0 0 12px', fontSize: '24px', lineHeight: '30px', color: BROWN }}>
            {firstName ? `Good news, ${firstName}: your order is on its way` : 'Good news: your order is on its way'}
          </Heading>
          <Text style={{ ...body, margin: '0 0 20px' }}>
            {carrier && /^hand delivered$/i.test(carrier)
              ? "We've packed your order and it's on its way to you by hand."
              : `We've packed your order and handed it to ${by ?? 'the courier'}.${trackingNumber ? ' Here are the tracking details.' : ''}`}
          </Text>

          {trackingNumber ? (
            <Section style={{ backgroundColor: CREAM, borderRadius: '8px', padding: '16px 18px', margin: '0 0 24px' }}>
              <Text style={label}>{by ? `${by} tracking number` : 'Tracking number'}</Text>
              <Text style={{ ...body, fontSize: '17px', fontWeight: 700, letterSpacing: '0.5px' }}>{trackingNumber}</Text>
              {trackingUrl ? (
                <Text style={{ ...muted, margin: '6px 0 0' }}>
                  <Link href={trackingUrl} style={{ color: BROWN, textDecoration: 'underline' }}>
                    {by ? `Track it on the ${by} website` : 'Track your parcel'}
                  </Link>
                </Text>
              ) : null}
            </Section>
          ) : null}

          <Section style={{ textAlign: 'center' }}>
            <Link href={trackUrl} style={button}>See your order</Link>
          </Section>

          <Text style={{ ...muted, margin: '28px 0 0' }}>
            Not arrived after 5 working days, or something not right?{' '}
            {supportEmail ? (
              <>
                Reply to this email or write to{' '}
                <Link href={`mailto:${supportEmail}`} style={{ color: BROWN, textDecoration: 'underline' }}>{supportEmail}</Link>
                {' '}and we'll sort it out.
              </>
            ) : (
              <>Reply to this email and we'll sort it out.</>
            )}
          </Text>
        </Section>

        <Section style={{ textAlign: 'center', padding: '20px 0 8px' }}>
          <Text style={{ ...muted, fontSize: '12px' }}>
            <Link href={storefrontUrl} style={{ color: BROWN_LIGHT }}>{storefrontUrl.replace(/^https?:\/\//, '')}</Link>
            {instagram ? (
              <>
                {'  ·  '}
                <Link href={`https://instagram.com/${instagram}`} style={{ color: BROWN_LIGHT }}>@{instagram}</Link>
              </>
            ) : null}
          </Text>
        </Section>
      </Container>
    </Body>
  </Html>
  )
}

OrderShippedTemplate.PreviewProps = {
  storeName: 'The Obana Company',
  storefrontUrl: 'https://www.theobanacompany.co.uk',
  logoUrl: 'https://www.theobanacompany.co.uk/logo-cropped.png',
  supportEmail: 'Obanacompany@gmail.com',
  instagram: 'theobanacompany',
  firstName: 'Amara',
  displayId: 42,
  carrier: 'Royal Mail',
  trackingNumber: 'TT123456785GB',
  trackingUrl: 'https://www.royalmail.com/track-your-item#/tracking-results/TT123456785GB',
  trackUrl: 'https://www.theobanacompany.co.uk/gb/track-order?order=42',
}

export default OrderShippedTemplate

import { Column, Img, Row, Section, Text } from '@react-email/components'
import * as React from 'react'
import { Button, C, FounderNote, heading, Help, Hero, Progress, Shell, text } from './obana-email'
import { EmailCopy, fill, withDefaults } from '../../../lib/email-copy'

export const ORDER_PACKED = 'order-packed'

export interface OrderPackedTemplateProps {
  storeName: string
  storefrontUrl: string
  logoUrl?: string
  supportEmail?: string
  instagram?: string
  firstName?: string
  displayId: string | number
  trackUrl: string
  items?: { title: string; thumbnail?: string | null; quantity: number }[]
  copy?: EmailCopy
}

export const isOrderPackedTemplateData = (data: any): data is OrderPackedTemplateProps =>
  data != null && (typeof data.displayId === 'number' || typeof data.displayId === 'string') && typeof data.trackUrl === 'string'

/** "Your order is packed": sent once, when the order is marked Packed on the Packing page. */
export const OrderPackedTemplate: React.FC<OrderPackedTemplateProps> & { PreviewProps: OrderPackedTemplateProps } = ({
  storeName, storefrontUrl, logoUrl, supportEmail, instagram, firstName, displayId, trackUrl, items = [], copy,
}) => {
  const name = firstName?.trim()
  const w = copy ?? withDefaults('order_packed')
  const vars = { name, order: displayId }

  return (
    <Shell
      preview={`Your order #${displayId} is packed and ready to go.`}
      storeName={storeName}
      storefrontUrl={storefrontUrl}
      logoUrl={logoUrl}
      instagram={instagram}
      reason={`You're getting this email because you placed an order with ${storeName}.`}
    >
      <Hero eyebrow={`Order #${displayId}`} title={fill(w.headline, vars) || 'Your order is packed.'}>
        {fill(w.message, vars)}
      </Hero>

      <Progress done={2} />

      <Button href={trackUrl}>{w.button}</Button>

      {items.length ? (
        <Section style={{ padding: '28px 32px 10px' }}>
          <Text style={{ ...heading(20), marginBottom: '10px' }}>In your box</Text>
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
      {w.show_note ? <FounderNote photoUrl={`${storefrontUrl}/email/jummie.jpg`}>{fill(w.note, vars)}</FounderNote> : null}

      <Help supportEmail={supportEmail} lead={fill(w.help, vars)} />
    </Shell>
  )
}

OrderPackedTemplate.PreviewProps = {
  storeName: 'The Obana Company',
  storefrontUrl: 'https://www.theobanacompany.co.uk',
  logoUrl: 'https://www.theobanacompany.co.uk/logo-cropped.png',
  supportEmail: 'Obanacompany@gmail.com',
  instagram: 'theobanacompany',
  firstName: 'Amara',
  displayId: 1042,
  trackUrl: 'https://www.theobanacompany.co.uk/gb/track-order?order=1042',
  items: [
    { title: 'Bamboo Baby Wipes', thumbnail: 'https://www.theobanacompany.co.uk/wipes.jpg', quantity: 2 },
    { title: 'Newborn Nappies', thumbnail: 'https://www.theobanacompany.co.uk/nappy.jpg', quantity: 1 },
  ],
}

export default OrderPackedTemplate

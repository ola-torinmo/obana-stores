import { Text, Section, Hr, Button, Link } from '@react-email/components'
import * as React from 'react'
import { Base } from './base'

export const NEW_ORDER_ALERT = 'new-order-alert'

/** Everything is worked out by the subscriber, so the email only lays it out. */
export interface NewOrderAlertProps {
  orderNumber: number | string
  placedAt: string
  total: string
  customerName: string
  customerEmail: string
  customerPhone?: string | null
  addressLines: string[]
  deliveryMethod?: string | null
  items: { title: string; quantity: number; price: string }[]
  adminUrl: string
  preview?: string
}

export const isNewOrderAlertData = (data: any): data is NewOrderAlertProps =>
  data != null && typeof data.adminUrl === 'string' && Array.isArray(data.items) && Array.isArray(data.addressLines)

const label: React.CSSProperties = { fontSize: '13px', color: '#636363', margin: '0 0 2px', textTransform: 'uppercase', letterSpacing: '0.04em' }
const line: React.CSSProperties = { margin: '0 0 4px', fontSize: '15px' }

export const NewOrderAlertTemplate: React.FC<NewOrderAlertProps> & { PreviewProps: NewOrderAlertProps } = ({
  orderNumber,
  placedAt,
  total,
  customerName,
  customerEmail,
  customerPhone,
  addressLines,
  deliveryMethod,
  items,
  adminUrl,
  preview = 'You have a new order',
}) => (
  <Base preview={preview}>
    <Section>
      <Text style={{ fontSize: '24px', fontWeight: 'bold', textAlign: 'center', margin: '0 0 6px' }}>
        New order #{orderNumber}
      </Text>
      <Text style={{ textAlign: 'center', margin: '0 0 24px', color: '#636363' }}>
        {placedAt} · {total}
      </Text>

      <Section style={{ textAlign: 'center', margin: '0 0 24px' }}>
        <Button
          href={adminUrl}
          style={{ backgroundColor: '#FF67B3', color: '#101010', padding: '14px 28px', borderRadius: '999px', fontWeight: 'bold', textDecoration: 'none' }}
        >
          Open the order
        </Button>
      </Section>

      <Text style={{ fontSize: '18px', fontWeight: 'bold', margin: '0 0 10px' }}>To pack</Text>
      {items.map((it, i) => (
        <Text key={i} style={line}>
          <strong>{it.quantity} ×</strong> {it.title} <span style={{ color: '#636363' }}>({it.price})</span>
        </Text>
      ))}

      <Hr style={{ margin: '20px 0' }} />

      <Text style={label}>Customer</Text>
      <Text style={line}>{customerName}</Text>
      <Text style={line}>
        <Link href={`mailto:${customerEmail}`}>{customerEmail}</Link>
      </Text>
      {customerPhone ? <Text style={line}>{customerPhone}</Text> : null}

      <Text style={{ ...label, marginTop: '16px' }}>Deliver to</Text>
      {addressLines.map((l, i) => (
        <Text key={i} style={line}>
          {l}
        </Text>
      ))}
      {deliveryMethod ? (
        <>
          <Text style={{ ...label, marginTop: '16px' }}>Delivery</Text>
          <Text style={line}>{deliveryMethod}</Text>
        </>
      ) : null}

      <Hr style={{ margin: '20px 0' }} />
      <Text style={{ fontSize: '14px', color: '#636363', margin: 0 }}>
        Reply to this email to write to the customer. When it's packed and posted, tap Packed and Posted on the
        Packing page in the admin, so the customer can follow it on the website.
      </Text>
    </Section>
  </Base>
)

NewOrderAlertTemplate.PreviewProps = {
  orderNumber: 42,
  placedAt: 'Wed 10 December, 09:04',
  total: '£45.00',
  customerName: 'Test Customer',
  customerEmail: 'customer@example.com',
  customerPhone: '07000 000000',
  addressLines: ['1 Test Street', 'Birmingham', 'B1 1AA', 'GB'],
  deliveryMethod: 'Royal Mail Tracked (2–3 working days)',
  items: [
    { title: 'Postpartum Care Box', quantity: 1, price: '£35.00' },
    { title: 'Nipple Balm', quantity: 2, price: '£5.00' },
  ],
  adminUrl: 'https://example.com/app/orders/order_123',
}

export default NewOrderAlertTemplate

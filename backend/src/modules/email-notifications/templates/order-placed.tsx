import { Text, Section, Hr, Button, Link } from '@react-email/components'
import * as React from 'react'
import { Base } from './base'
import { OrderDTO, OrderAddressDTO } from '@medusajs/framework/types'

export const ORDER_PLACED = 'order-placed'

interface OrderPlacedPreviewProps {
  order: OrderDTO & { display_id: string; summary: { raw_current_order_total: { value: number } } }
  shippingAddress: OrderAddressDTO
}

export interface OrderPlacedTemplateProps {
  order: OrderDTO & { display_id: string; summary: { raw_current_order_total: { value: number } } }
  shippingAddress: OrderAddressDTO
  preview?: string
  trackUrl?: string
  contactEmail?: string
}

const money = (value: unknown, currency: string) => {
  const n = Number(value)
  if (!Number.isFinite(n)) return `${value} ${currency}`
  try {
    return new Intl.NumberFormat('en-GB', { style: 'currency', currency: (currency || 'gbp').toUpperCase() }).format(n)
  } catch {
    return `${n.toFixed(2)} ${currency}`
  }
}

export const isOrderPlacedTemplateData = (data: any): data is OrderPlacedTemplateProps =>
  typeof data.order === 'object' && typeof data.shippingAddress === 'object'

export const OrderPlacedTemplate: React.FC<OrderPlacedTemplateProps> & {
  PreviewProps: OrderPlacedPreviewProps
} = ({ order, shippingAddress, preview = 'Your order has been placed!', trackUrl, contactEmail }) => {
  return (
    <Base preview={preview}>
      <Section>
        <Text style={{ fontSize: '24px', fontWeight: 'bold', textAlign: 'center', margin: '0 0 30px' }}>
          Order Confirmation
        </Text>

        <Text style={{ margin: '0 0 15px' }}>
          Dear {shippingAddress.first_name} {shippingAddress.last_name},
        </Text>

        <Text style={{ margin: '0 0 30px' }}>
          Thank you for your order! It&apos;s confirmed and we&apos;re getting it ready. Keep this email: you&apos;ll need
          your order number to check on it.
        </Text>

        {trackUrl && (
          <Section style={{ textAlign: 'center', margin: '0 0 30px' }}>
            <Button
              href={trackUrl}
              style={{ backgroundColor: '#FF67B3', color: '#101010', padding: '14px 28px', borderRadius: '999px', fontWeight: 'bold', textDecoration: 'none' }}
            >
              Track your order
            </Button>
            <Text style={{ margin: '12px 0 0', fontSize: '14px', color: '#636363' }}>
              Use order number {order.display_id} and this email address. Once it&apos;s posted, you&apos;ll see the Royal
              Mail tracking number there too.
            </Text>
          </Section>
        )}

        <Text style={{ fontSize: '18px', fontWeight: 'bold', margin: '0 0 10px' }}>
          Order Summary
        </Text>
        <Text style={{ margin: '0 0 5px' }}>
          Order number: {order.display_id}
        </Text>
        <Text style={{ margin: '0 0 5px' }}>
          Order date: {new Date(order.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
        </Text>
        <Text style={{ margin: '0 0 20px' }}>
          Total: {money(order.summary.raw_current_order_total.value, order.currency_code)}
        </Text>

        <Hr style={{ margin: '20px 0' }} />

        <Text style={{ fontSize: '18px', fontWeight: 'bold', margin: '0 0 10px' }}>
          Shipping Address
        </Text>
        <Text style={{ margin: '0 0 5px' }}>
          {shippingAddress.address_1}
        </Text>
        <Text style={{ margin: '0 0 5px' }}>
          {[shippingAddress.city, shippingAddress.province, shippingAddress.postal_code].filter(Boolean).join(', ')}
        </Text>
        <Text style={{ margin: '0 0 20px' }}>
          {(shippingAddress.country_code ?? '').toUpperCase()}
        </Text>

        <Hr style={{ margin: '20px 0' }} />

        <Text style={{ fontSize: '18px', fontWeight: 'bold', margin: '0 0 15px' }}>
          Order Items
        </Text>

        <div style={{
          width: '100%',
          borderCollapse: 'collapse',
          border: '1px solid #ddd',
          margin: '10px 0'
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            backgroundColor: '#f2f2f2',
            padding: '8px',
            borderBottom: '1px solid #ddd'
          }}>
            <Text style={{ fontWeight: 'bold' }}>Item</Text>
            <Text style={{ fontWeight: 'bold' }}>Quantity</Text>
            <Text style={{ fontWeight: 'bold' }}>Price</Text>
          </div>
          {order.items.map((item) => (
            <div key={item.id} style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '8px',
              borderBottom: '1px solid #ddd'
            }}>
              <Text>{item.product_title || item.title}{item.variant_title && item.variant_title !== 'Default variant' ? ` (${item.variant_title})` : ''}</Text>
              <Text>{Number(item.quantity)}</Text>
              <Text>{money(item.unit_price, order.currency_code)}</Text>
            </div>
          ))}
        </div>

        {contactEmail && (
          <Text style={{ margin: '30px 0 0', fontSize: '14px', color: '#636363' }}>
            Questions about your order? Just reply to this email or write to{' '}
            <Link href={`mailto:${contactEmail}`}>{contactEmail}</Link>.
          </Text>
        )}
      </Section>
    </Base>
  )
}

OrderPlacedTemplate.PreviewProps = {
  order: {
    id: 'test-order-id',
    display_id: 'ORD-123',
    created_at: new Date().toISOString(),
    email: 'test@example.com',
    currency_code: 'USD',
    items: [
      { id: 'item-1', title: 'Item 1', product_title: 'Product 1', quantity: 2, unit_price: 10 },
      { id: 'item-2', title: 'Item 2', product_title: 'Product 2', quantity: 1, unit_price: 25 }
    ],
    shipping_address: {
      first_name: 'Test',
      last_name: 'User',
      address_1: '123 Main St',
      city: 'Anytown',
      province: 'CA',
      postal_code: '12345',
      country_code: 'US'
    },
    summary: { raw_current_order_total: { value: 45 } }
  },
  shippingAddress: {
    first_name: 'Test',
    last_name: 'User',
    address_1: '123 Main St',
    city: 'Anytown',
    province: 'CA',
    postal_code: '12345',
    country_code: 'US'
  }
} as OrderPlacedPreviewProps

export default OrderPlacedTemplate

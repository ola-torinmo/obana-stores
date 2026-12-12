import { Body, Container, Head, Heading, Html, Preview, Section, Text } from '@react-email/components'
import * as React from 'react'

export const CONTACT_MESSAGE = 'contact-message'

// Sent to the shop when someone uses the Contact us form. Replying goes to the customer.
export interface ContactMessageTemplateProps {
  name: string
  email: string
  topic: string
  orderNumber?: string
  message: string
  sentAt: string
}

export const isContactMessageData = (data: any): data is ContactMessageTemplateProps =>
  data != null && typeof data.name === 'string' && typeof data.email === 'string' && typeof data.message === 'string'

const label: React.CSSProperties = { margin: '0 0 2px', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px', color: '#6B6B6B' }
const value: React.CSSProperties = { margin: '0 0 14px', fontSize: '15px', lineHeight: '22px', color: '#101010' }

export const ContactMessageTemplate: React.FC<ContactMessageTemplateProps> & { PreviewProps: ContactMessageTemplateProps } = ({
  name, email, topic, orderNumber, message, sentAt,
}) => (
  <Html lang="en">
    <Head />
    <Preview>{`${topic} from ${name}: ${message.slice(0, 80)}`}</Preview>
    <Body style={{ backgroundColor: '#FFFFFF', fontFamily: 'Helvetica, Arial, sans-serif', margin: 0, padding: '24px 0' }}>
      <Container style={{ maxWidth: '520px', margin: '0 auto', border: '1px solid #EADFD3', borderRadius: '8px', padding: '24px' }}>
        <Heading as="h1" style={{ margin: '0 0 4px', fontSize: '22px', color: '#101010' }}>New message: {topic}</Heading>
        <Text style={{ margin: '0 0 20px', fontSize: '13px', color: '#6B6B6B' }}>From the Contact us page, {sentAt}</Text>
        <Section>
          <Text style={label}>From</Text>
          <Text style={value}>{name} ({email})</Text>
          {orderNumber ? (
            <>
              <Text style={label}>Order number</Text>
              <Text style={value}>#{orderNumber}</Text>
            </>
          ) : null}
          <Text style={label}>Message</Text>
          <Text style={{ ...value, whiteSpace: 'pre-wrap' }}>{message}</Text>
        </Section>
        <Text style={{ margin: '16px 0 0', fontSize: '13px', color: '#6B6B6B' }}>Reply to this email to answer {name} directly.</Text>
      </Container>
    </Body>
  </Html>
)

ContactMessageTemplate.PreviewProps = {
  name: 'Amara Okafor',
  email: 'amara@example.com',
  topic: 'Question about an order',
  orderNumber: '42',
  message: 'Hi, will my order arrive before Saturday? It is a gift for my sister.',
  sentAt: 'Fri 12 December at 10:15',
}

export default ContactMessageTemplate

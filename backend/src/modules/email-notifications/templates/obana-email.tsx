import { Body, Column, Container, Head, Html, Img, Link, Preview, Row, Section, Text } from '@react-email/components'
import * as React from 'react'

// Shared look for the emails customers receive (receipt, on its way).
// Colours come from the storefront's tailwind config so the emails feel like the shop.
export const C = {
  cream: '#F1EAE1',
  blush: '#F9E3EB',
  pink: '#F2A0B8',
  pinkText: '#B0307A',
  brown: '#3D2420',
  brownLight: '#6B4040',
  line: '#EADFD3',
  white: '#FFFFFF',
}
export const SERIF = "Georgia, 'Times New Roman', serif"
export const SANS = "'Helvetica Neue', Helvetica, Arial, sans-serif"

export const text: React.CSSProperties = { margin: 0, fontFamily: SANS, fontSize: '15px', lineHeight: '24px', color: C.brown }
export const small: React.CSSProperties = { ...text, fontSize: '13px', lineHeight: '20px', color: C.brownLight }
export const heading = (size = 30): React.CSSProperties => ({
  margin: 0, fontFamily: SERIF, fontWeight: 400, fontSize: `${size}px`, lineHeight: `${Math.round(size * 1.2)}px`, color: C.brown,
})

type ShellProps = {
  preview: string
  storeName: string
  storefrontUrl: string
  logoUrl?: string
  instagram?: string
  reason: string
  children: React.ReactNode
}

/** Page, logo, white card and footer. */
export const Shell = ({ preview, storeName, storefrontUrl, logoUrl, instagram, reason, children }: ShellProps) => (
  <Html lang="en">
    <Head>
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <meta name="color-scheme" content="light only" />
      <meta name="supported-color-schemes" content="light only" />
    </Head>
    <Preview>{preview}</Preview>
    <Body style={{ backgroundColor: C.cream, margin: 0, padding: '28px 12px' }}>
      <Container style={{ maxWidth: '560px', width: '100%', margin: '0 auto' }}>
        <Section style={{ textAlign: 'center', padding: '4px 0 22px' }}>
          <Link href={storefrontUrl}>
            {logoUrl ? (
              <Img src={logoUrl} alt={storeName} width="132" style={{ margin: '0 auto', display: 'block' }} />
            ) : (
              <Text style={{ ...heading(26), color: C.pinkText }}>{storeName}</Text>
            )}
          </Link>
        </Section>

        <Section style={{ backgroundColor: C.white, borderRadius: '20px', overflow: 'hidden' }}>{children}</Section>

        <Section style={{ textAlign: 'center', padding: '22px 16px 4px' }}>
          <Text style={{ ...small, fontSize: '12px' }}>
            <Link href={storefrontUrl} style={{ color: C.brownLight }}>
              {storefrontUrl.replace(/^https?:\/\/(www\.)?/, '')}
            </Link>
            {instagram ? (
              <>
                {'   ·   '}
                <Link href={`https://instagram.com/${instagram}`} style={{ color: C.brownLight }}>
                  Instagram @{instagram}
                </Link>
              </>
            ) : null}
          </Text>
          <Text style={{ ...small, fontSize: '12px', marginTop: '6px' }}>{reason}</Text>
        </Section>
      </Container>
    </Body>
  </Html>
)

/** Blush band at the top of the card with the big greeting. */
export const Hero = ({ eyebrow, title, children }: { eyebrow: string; title: string; children?: React.ReactNode }) => (
  <Section style={{ backgroundColor: C.blush, padding: '34px 32px 30px' }}>
    <Text style={{ ...small, marginBottom: '10px' }}>{eyebrow}</Text>
    <Text style={heading(32)}>{title}</Text>
    {children ? <Text style={{ ...text, marginTop: '12px', fontSize: '16px', lineHeight: '25px' }}>{children}</Text> : null}
  </Section>
)

const STEPS = ['Received', 'Packed', 'Posted', 'Delivered']

/** Where the order is: the same four steps as the Track your order page. `done` = how many are complete. */
export const Progress = ({ done }: { done: number }) => (
  <Section style={{ padding: '26px 24px 6px' }}>
    <Row>
      {STEPS.map((label, i) => {
        const complete = i < done
        const current = i === done - 1
        return (
          <Column key={label} align="center" style={{ width: '25%', verticalAlign: 'top' }}>
            <table role="presentation" cellPadding={0} cellSpacing={0} style={{ width: '100%' }}>
              <tbody>
                <tr>
                  <td style={{ width: '50%', padding: 0 }}>
                    {i > 0 ? <div style={{ height: '3px', backgroundColor: complete ? C.pink : C.line }} /> : null}
                  </td>
                  <td style={{ padding: 0 }}>
                    <div
                      style={{
                        width: '22px', height: '22px', borderRadius: '11px', margin: '0 auto',
                        backgroundColor: complete ? C.pink : C.white,
                        border: `2px solid ${complete ? C.pink : C.line}`,
                        color: C.brown, fontFamily: SANS, fontSize: '12px', lineHeight: '22px', textAlign: 'center', fontWeight: 700,
                      }}
                    >
                      {complete ? '✓' : ''}
                    </div>
                  </td>
                  <td style={{ width: '50%', padding: 0 }}>
                    {i < STEPS.length - 1 ? <div style={{ height: '3px', backgroundColor: i + 1 < done ? C.pink : C.line }} /> : null}
                  </td>
                </tr>
              </tbody>
            </table>
            <Text
              style={{
                ...small, fontSize: '12px', marginTop: '8px', textAlign: 'center',
                color: complete ? C.brown : '#A89290', fontWeight: current ? 700 : 400,
              }}
            >
              {label}
            </Text>
          </Column>
        )
      })}
    </Row>
  </Section>
)

export const Button = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <Section style={{ textAlign: 'center', padding: '22px 32px 6px' }}>
    <Link
      href={href}
      style={{
        display: 'inline-block', backgroundColor: C.brown, color: C.white, fontFamily: SANS, fontWeight: 600,
        fontSize: '15px', lineHeight: '20px', textDecoration: 'none', borderRadius: '999px', padding: '14px 30px',
      }}
    >
      {children}
    </Link>
  </Section>
)

/** A short personal thank-you from the founder, with her photo. */
export const FounderNote = ({ photoUrl, children }: { photoUrl: string; children: React.ReactNode }) => (
  <Section style={{ padding: '6px 32px 0' }}>
    <Section style={{ backgroundColor: C.cream, borderRadius: '16px', padding: '20px 22px' }}>
      <Row>
        <Column width="72" style={{ verticalAlign: 'top' }}>
          <Img src={photoUrl} alt="Jummie" width="56" height="56" style={{ borderRadius: '28px', display: 'block' }} />
        </Column>
        <Column style={{ verticalAlign: 'top' }}>
          <Text style={{ ...text, fontFamily: SERIF, fontStyle: 'italic', fontSize: '16px', lineHeight: '25px' }}>{children}</Text>
          <Text style={{ ...small, marginTop: '8px' }}>Jummie, founder of Obana</Text>
        </Column>
      </Row>
    </Section>
  </Section>
)

export const Help = ({ supportEmail, lead }: { supportEmail?: string; lead: string }) => (
  <Section style={{ padding: '22px 32px 30px' }}>
    <Text style={small}>
      {lead}{' '}
      {supportEmail ? (
        <>
          Reply to this email or write to{' '}
          <Link href={`mailto:${supportEmail}`} style={{ color: C.pinkText, textDecoration: 'underline' }}>
            {supportEmail}
          </Link>
          .
        </>
      ) : (
        <>Just reply to this email.</>
      )}
    </Text>
  </Section>
)

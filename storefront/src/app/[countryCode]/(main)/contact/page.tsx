import { Metadata } from "next"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ContactForm from "@modules/contact/contact-form"
import { STORE_INFO } from "@lib/store-info"

export const metadata: Metadata = {
  title: "Contact us | The Obana Company",
  description:
    "Get in touch with The Obana Company about an order, a product or a gift box. Message us on WhatsApp, Instagram or by email.",
}

const SUPPORT_EMAIL = "Obanacompany@gmail.com"

export default function ContactPage() {
  const { contact } = STORE_INFO
  return (
    <div className="bg-obana-cream py-12 small:py-16">
      <div className="content-container max-w-4xl flex flex-col gap-10">
        <div>
          <h1 className="font-heading text-3xl small:text-[44px] font-bold text-[#101010] leading-tight">Contact us</h1>
          <p className="mt-3 text-base text-[#636363] max-w-2xl">
            Questions about an order, a product or a gift? We&apos;re a small team and we read every message.
          </p>
        </div>

        <div className="grid grid-cols-1 small:grid-cols-3 gap-4">
          <LocalizedClientLink
            href="/track-order"
            className="rounded-[24px] bg-white p-6 hover:ring-2 hover:ring-obana-pink focus-visible:ring-2 focus-visible:ring-obana-pink"
          >
            <h2 className="font-heading font-bold text-lg text-[#101010]">Where&apos;s my order?</h2>
            <p className="mt-1 text-sm text-[#636363]">
              Track it with your order number and email. You&apos;ll see when it&apos;s packed and posted.
            </p>
          </LocalizedClientLink>
          <a
            href={contact.whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="rounded-[24px] bg-white p-6 hover:ring-2 hover:ring-obana-pink focus-visible:ring-2 focus-visible:ring-obana-pink"
          >
            <h2 className="font-heading font-bold text-lg text-[#101010]">WhatsApp</h2>
            <p className="mt-1 text-sm text-[#636363]">The quickest way to reach us: {contact.whatsappDisplay}</p>
          </a>
          <a
            href={contact.instagramUrl}
            target="_blank"
            rel="noreferrer"
            className="rounded-[24px] bg-white p-6 hover:ring-2 hover:ring-obana-pink focus-visible:ring-2 focus-visible:ring-obana-pink"
          >
            <h2 className="font-heading font-bold text-lg text-[#101010]">Instagram</h2>
            <p className="mt-1 text-sm text-[#636363]">Send us a message at {contact.instagramHandle}</p>
          </a>
        </div>

        <section aria-labelledby="form-h" className="flex flex-col gap-4">
          <div>
            <h2 id="form-h" className="font-heading font-bold text-2xl text-[#101010]">Send us a message</h2>
            <p className="mt-1 text-sm text-[#636363]">
              Or email us at{" "}
              <a href={`mailto:${SUPPORT_EMAIL}`} className="underline">
                {SUPPORT_EMAIL}
              </a>
              . If it&apos;s about an order, add your order number so we can find it quickly.
            </p>
          </div>
          <ContactForm />
        </section>
      </div>
    </div>
  )
}

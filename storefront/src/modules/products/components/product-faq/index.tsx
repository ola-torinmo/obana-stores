"use client"

import { ChevronDown } from "@medusajs/icons"
import { useId, useState } from "react"

import { STORE_INFO } from "@lib/store-info"

export type FaqItem = { question: string; answer: string }

const { delivery, contact } = STORE_INFO

// Only confirmed answers. Questions that need business input (returns,
// product safety and care) are added once the answers are confirmed.
const DEFAULT_FAQS: FaqItem[] = [
  {
    question: "How long does delivery take?",
    answer: [
      `UK orders are sent by ${delivery.standardMethod}, which usually arrives within ${delivery.standardEstimate}.`,
      delivery.dispatchTime,
      delivery.christmasLastOrderDate,
      "The delivery cost, and any delivery offer that applies, is shown at checkout before you pay.",
    ]
      .filter(Boolean)
      .join(" "),
  },
  {
    question: "Can I include a gift message?",
    answer:
      "Yes. Type your message in the gift message box above before adding the item to your basket. It is saved with your order and shown in your basket so you can check it.",
  },
  ...(STORE_INFO.returnsPolicy
    ? [{ question: "What is your returns policy?", answer: STORE_INFO.returnsPolicy }]
    : []),
  {
    question: "How can I contact you?",
    answer: `Message us on WhatsApp at ${contact.whatsappDisplay} or on Instagram at ${contact.instagramHandle}. We're happy to help with orders, delivery and gift questions.`,
  },
]

export default function ProductFaq({
  items = DEFAULT_FAQS,
}: {
  items?: FaqItem[]
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(null)
  const baseId = useId()

  return (
    <section
      aria-labelledby={`${baseId}-heading`}
      className="max-w-[883px] mx-auto w-full"
      data-testid="product-faq"
    >
      <h2
        id={`${baseId}-heading`}
        className="font-heading font-bold text-[28px] small:text-[36px] text-center text-[#101010] mb-8 small:mb-12"
      >
        Frequently Asked Questions
      </h2>

      <ul>
        {items.map(({ question, answer }, i) => {
          const isOpen = openIndex === i
          const buttonId = `${baseId}-q-${i}`
          const panelId = `${baseId}-a-${i}`

          return (
            <li key={question} className="border-b border-grey-20">
              <h3>
                <button
                  type="button"
                  id={buttonId}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenIndex(isOpen ? null : i)}
                  className="w-full flex items-center justify-between gap-x-4 py-6 text-left text-lg small:text-xl text-[#101010] hover:text-obana-pink-text transition-colors"
                >
                  <span>{question}</span>
                  <ChevronDown
                    aria-hidden="true"
                    className={`w-5 h-5 flex-shrink-0 text-[#636363] transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
              </h3>
              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                hidden={!isOpen}
                className="pb-6 pr-9 text-base text-[#636363]"
              >
                {answer}
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

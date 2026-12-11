"use client"

import Image from "next/image"
import { useMemo, useState } from "react"
import { addToCart } from "@lib/data/cart"
import { STORE_INFO } from "@lib/store-info"
import { priceAndStock } from "@lib/util/product-kind"
import {
  BUDGETS,
  Budget,
  Occasion,
  Recipient,
  matchesOccasion,
  matchesRecipient,
  suitableFor,
} from "@lib/gift-finder/recommend"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ProductFaq, { FaqItem } from "@modules/products/components/product-faq"

type Box = {
  id: string
  handle?: string | null
  title?: string | null
  description?: string | null
  thumbnail?: string | null
  images: string[]
  categories: { handle?: string | null }[]
  variants: any[]
}

const RECIPIENTS: { value: Recipient; label: string }[] = [
  { value: "expecting", label: "A mum-to-be" },
  { value: "new-mum", label: "A new mum" },
  { value: "baby", label: "A new baby" },
]
const OCCASIONS: { value: Occasion; label: string }[] = [
  { value: "pregnancy", label: "Pregnancy" },
  { value: "baby-shower", label: "Baby shower" },
  { value: "new-arrival", label: "New arrival" },
  { value: "christmas", label: "Christmas" },
]

const FAQS: FaqItem[] = [
  {
    question: "What's the difference between Grab & Go and Build your own box?",
    answer:
      "Grab & Go gift boxes are ready-made: we've chosen the contents and they're ready to give. With Build your own box you choose every item, the wrapping and the note yourself.",
  },
  {
    question: "Can I add a personal message?",
    answer:
      "Yes. Open the box and add your message before you add it to your basket. It's saved with your order so it reaches her with the gift.",
  },
  {
    question: "Can I change what's inside a Grab & Go box?",
    answer:
      "Grab & Go boxes come as they are. If you'd like to choose the items yourself, Build your own box is the place to start.",
  },
  {
    question: "How is it delivered?",
    answer: `UK orders are sent by ${STORE_INFO.delivery.standardMethod}, which usually arrives within ${STORE_INFO.delivery.standardEstimate}. You'll see the delivery cost at checkout before you pay.`,
  },
]

export default function GrabAndGoTemplate({
  boxes,
  countryCode,
  freeDelivery,
}: {
  boxes: Box[]
  countryCode: string
  freeDelivery?: { ids: string[]; until: string | null }
}) {
  const [recipient, setRecipient] = useState<Recipient | null>(null)
  const [occasion, setOccasion] = useState<Occasion | null>(null)
  const [budget, setBudget] = useState<Budget | null>(null)
  const [adding, setAdding] = useState<string | null>(null)
  const [added, setAdded] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const shown = useMemo(
    () =>
      boxes
        .map((b) => ({ b, ...priceAndStock(b) }))
        .filter(({ b, price }) => {
          if (!matchesRecipient(b, recipient)) return false
          if (!matchesOccasion(b, occasion)) return false
          if (budget && price != null && price > BUDGETS[budget].max) return false
          return true
        })
        .sort((x, y) => Number(y.inStock) - Number(x.inStock) || (x.price ?? 0) - (y.price ?? 0)),
    [boxes, recipient, occasion, budget]
  )

  const add = async (variantId: string, id: string) => {
    setAdding(id)
    setError(null)
    try {
      await addToCart({ variantId, quantity: 1, countryCode })
      setAdded(id)
    } catch (e: any) {
      setError(e?.message || "Sorry, we couldn't add that. Please try again.")
    } finally {
      setAdding(null)
    }
  }

  const Chip = ({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) => (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`rounded-full border px-4 py-2 text-sm transition-colors ${
        active ? "bg-obana-pink border-obana-pink text-[#101010]" : "border-grey-20 bg-white/70 text-[#101010] hover:border-obana-pink"
      }`}
    >
      {children}
    </button>
  )

  return (
    <div className="content-container pb-12">
      <nav aria-label="Breadcrumb" className="pt-2 text-sm text-[#636363]">
        <LocalizedClientLink href="/" className="hover:underline">Home</LocalizedClientLink> / Grab &amp; Go – Gift Boxes
      </nav>

      <header className="grid grid-cols-1 small:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] gap-8 pt-6 pb-10 items-end">
        <div>
          <h1 className="font-heading font-bold text-[34px] small:text-[52px] leading-tight text-[#101010]">
            Grab &amp; Go – Gift Boxes
          </h1>
          <p className="mt-2 font-heading text-xl small:text-2xl text-[#8a3a64]">Thoughtfully curated. Ready to gift.</p>
          <p className="mt-4 text-base small:text-lg text-[#636363] max-w-2xl">
            Beautifully prepared gift boxes for every chapter of motherhood. Simply choose your box, add a personal
            message and leave the rest to us.
          </p>
        </div>
        <div className="rounded-[20px] bg-white/70 p-5 text-sm text-[#636363]">
          <p className="font-semibold text-[#101010]">Want to choose every item yourself?</p>
          <p className="mt-1">Build your own box lets you pick the items, the wrapping and the note.</p>
          <LocalizedClientLink href="/build-a-box" className="mt-3 inline-block font-semibold text-obana-pink-text hover:underline underline-offset-4">
            Build your own box →
          </LocalizedClientLink>
        </div>
      </header>

      {/* Filters */}
      <div className="flex flex-col gap-4 rounded-[20px] bg-white/50 p-5" role="group" aria-label="Filter gift boxes">
        <div className="flex flex-wrap items-center gap-2">
          <span className="w-24 text-sm font-semibold text-[#101010]">For</span>
          {RECIPIENTS.map((r) => (
            <Chip key={r.value} active={recipient === r.value} onClick={() => setRecipient(recipient === r.value ? null : r.value)}>{r.label}</Chip>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="w-24 text-sm font-semibold text-[#101010]">Occasion</span>
          {OCCASIONS.map((o) => (
            <Chip key={o.value} active={occasion === o.value} onClick={() => setOccasion(occasion === o.value ? null : o.value)}>{o.label}</Chip>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="w-24 text-sm font-semibold text-[#101010]">Budget</span>
          {(["under-15", "15-30", "30-50", "50-plus"] as Budget[]).map((b) => (
            <Chip key={b} active={budget === b} onClick={() => setBudget(budget === b ? null : b)}>{BUDGETS[b].label}</Chip>
          ))}
        </div>
        {(recipient || occasion || budget) && (
          <button type="button" className="self-start text-sm text-[#636363] underline underline-offset-4" onClick={() => { setRecipient(null); setOccasion(null); setBudget(null) }}>
            Clear filters
          </button>
        )}
      </div>

      <p className="mt-6 text-sm text-[#636363]" aria-live="polite">
        {shown.length} {shown.length === 1 ? "gift box" : "gift boxes"}
      </p>
      {error && <p role="alert" className="mt-2 text-sm text-rose-700">{error}</p>}

      {shown.length === 0 ? (
        <div className="mt-4 rounded-[20px] bg-white/70 p-8">
          <p className="font-heading font-bold text-lg text-[#101010]">No gift boxes match those filters</p>
          <p className="mt-2 text-sm text-[#636363]">
            Try clearing a filter, use the <LocalizedClientLink href="/gift-finder" className="text-obana-pink-text underline">Gift finder</LocalizedClientLink>, or <LocalizedClientLink href="/build-a-box" className="text-obana-pink-text underline">build your own box</LocalizedClientLink>.
          </p>
        </div>
      ) : (
        <ul className="mt-4 flex flex-col gap-8">
          {shown.map(({ b, price, inStock, variantId }) => {
            const suits = suitableFor(b)
            return (
              <li key={b.id} className="grid grid-cols-1 small:grid-cols-2 overflow-hidden rounded-[24px] bg-white/70" data-testid="gng-box">
                <LocalizedClientLink href={`/products/${b.handle}`} className="relative block aspect-[4/3] small:aspect-auto small:min-h-[420px] bg-grey-5">
                  {(b.thumbnail || b.images[0]) && (
                    <Image src={(b.thumbnail || b.images[0])!} alt={b.title ?? ""} fill sizes="(max-width: 1024px) 100vw, 640px" className="object-cover" />
                  )}
                  <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-[#101010]">Grab &amp; Go</span>
                </LocalizedClientLink>
                <div className="flex flex-col gap-4 p-6 small:p-8">
                  <div className="flex items-baseline justify-between gap-4">
                    <h2 className="font-heading font-bold text-2xl small:text-[28px] leading-tight text-[#101010]">{b.title}</h2>
                    {price != null && <span className="text-xl whitespace-nowrap text-[#101010]">£{price.toFixed(2)}</span>}
                  </div>
                  <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 text-sm">
                    {suits.length > 0 && (<><dt className="font-semibold text-[#101010]">Suits</dt><dd className="text-[#636363]">{suits.join(", ")}</dd></>)}
                    <dt className="font-semibold text-[#101010]">Availability</dt>
                    <dd className={inStock ? "text-[#2f6b3a]" : "text-rose-700"}>{inStock ? "In stock" : "Out of stock"}</dd>
                    <dt className="font-semibold text-[#101010]">Personalise</dt>
                    <dd className="text-[#636363]">Add your own gift message</dd>
                    <dt className="font-semibold text-[#101010]">Delivery</dt>
                    <dd className="text-[#636363]">
                      {freeDelivery?.ids.includes(b.id) ? (
                        <><strong className="text-[#101010]">Free UK delivery{freeDelivery.until ? ` until ${freeDelivery.until}` : ""}</strong> when ordered on its own (with other items, standard delivery is charged once). </>
                      ) : null}
                      UK, {STORE_INFO.delivery.standardMethod} ({STORE_INFO.delivery.standardEstimate}). Cost shown at checkout.
                    </dd>
                  </dl>
                  {b.description && (
                    <details className="group rounded-[16px] bg-white p-4">
                      <summary className="cursor-pointer list-none font-semibold text-[#101010] flex justify-between">
                        What&apos;s inside <span aria-hidden="true" className="transition-transform group-open:rotate-180">⌄</span>
                      </summary>
                      <p className="mt-3 whitespace-pre-line text-sm text-[#636363]">{b.description}</p>
                    </details>
                  )}
                  <div className="mt-auto flex flex-col small:flex-row gap-3">
                    <LocalizedClientLink
                      href={`/products/${b.handle}`}
                      className="inline-flex h-12 flex-1 items-center justify-center rounded-full bg-obana-pink px-6 text-sm font-semibold text-[#101010] hover:opacity-90"
                    >
                      Add a message &amp; buy
                    </LocalizedClientLink>
                    <button
                      type="button"
                      disabled={!inStock || !variantId || adding === b.id}
                      onClick={() => variantId && add(variantId, b.id)}
                      className="inline-flex h-12 flex-1 items-center justify-center rounded-full border border-obana-pink px-6 text-sm font-semibold text-obana-pink-text hover:bg-obana-pink hover:text-[#101010] disabled:opacity-50"
                      data-testid="gng-add"
                    >
                      {adding === b.id ? "Adding…" : added === b.id ? "Added to basket ✓" : "Add to basket"}
                    </button>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      <div className="pt-20">
        <ProductFaq items={FAQS} />
      </div>
    </div>
  )
}

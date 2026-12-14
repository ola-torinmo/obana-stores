"use client"

import Image from "next/image"
import { useEffect, useMemo, useRef, useState } from "react"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import {
  Answers,
  BUDGETS,
  Budget,
  Occasion,
  ProductInput,
  Recipient,
  Style,
  recommend,
} from "@lib/gift-finder/recommend"

const QUESTIONS: {
  key: keyof Answers
  legend: string
  options: { value: string; label: string }[]
}[] = [
  {
    key: "recipient",
    legend: "Who are you shopping for?",
    options: [
      { value: "expecting", label: "Someone who's expecting" },
      { value: "new-mum", label: "A new mum" },
      { value: "baby", label: "A new baby" },
      { value: "myself", label: "Myself" },
      { value: "unsure", label: "Not sure yet" },
    ] satisfies { value: Recipient; label: string }[],
  },
  {
    key: "occasion",
    legend: "What's the occasion?",
    options: [
      { value: "pregnancy", label: "Pregnancy" },
      { value: "baby-shower", label: "Baby shower" },
      { value: "new-arrival", label: "New arrival" },
      { value: "postpartum", label: "Recovery after birth" },
      { value: "christmas", label: "Christmas" },
      { value: "just-because", label: "Just because" },
    ] satisfies { value: Occasion; label: string }[],
  },
  {
    key: "budget",
    legend: "What's your budget?",
    options: (Object.keys(BUDGETS) as Budget[]).map((b) => ({ value: b, label: BUDGETS[b].label })),
  },
  {
    key: "style",
    legend: "What kind of gift would you like?",
    options: [
      { value: "ready-made", label: "A Grab & Go gift box (ready-made)" },
      { value: "build", label: "Build my own box" },
      { value: "single", label: "A single thoughtful item" },
      { value: "any", label: "Show me everything" },
    ] satisfies { value: Style; label: string }[],
  },
]

const money = (n: number) => `£${n.toFixed(2)}`

export default function GiftFinderTemplate({
  products,
  freeDelivery,
}: {
  products: ProductInput[]
  freeDelivery?: { ids: string[]; until: string | null }
}) {
  const [answers, setAnswers] = useState<Answers>({
    recipient: null,
    occasion: null,
    budget: null,
    style: null,
  })
  const answered = Object.values(answers).filter(Boolean).length
  const { results, box } = useMemo(() => recommend(products, answers), [products, answers])

  // Phones: results sit below the questions, so offer a jump to them.
  const resultsRef = useRef<HTMLElement>(null)
  const [resultsVisible, setResultsVisible] = useState(false)
  useEffect(() => {
    const el = resultsRef.current
    if (!el || typeof IntersectionObserver === "undefined") return
    const io = new IntersectionObserver(([e]) => setResultsVisible(e.isIntersecting), { threshold: 0.05 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const set = (key: keyof Answers, value: string) =>
    setAnswers((a) => ({ ...a, [key]: value }))

  return (
    <div className="content-container pb-20">
      <header className="max-w-2xl pt-4 pb-10">
        <h1 className="font-heading font-bold text-[32px] small:text-[44px] leading-tight text-[#101010]">
          Find the right gift
        </h1>
        <p className="mt-3 text-base small:text-lg text-[#636363]">
          Four quick questions. Your suggestions update as you answer, and you can change any
          answer at any time. Everything shown is in stock and within your budget.
        </p>
      </header>

      <div className="grid grid-cols-1 large:grid-cols-[minmax(0,420px)_minmax(0,1fr)] gap-10 items-start">
        {/* Questions */}
        <form
          className="flex flex-col gap-y-8 large:sticky large:top-[150px]"
          onSubmit={(e) => e.preventDefault()}
          aria-label="Gift finder questions"
        >
          {QUESTIONS.map((q, qi) => (
            <fieldset key={q.key} className="flex flex-col gap-y-3">
              <legend className="font-heading font-bold text-lg text-[#101010] mb-3">
                <span className="text-obana-pink-text mr-2" aria-hidden="true">{qi + 1}</span>
                {q.legend}
              </legend>
              <div className="flex flex-wrap gap-2">
                {q.options.map((o) => {
                  const id = `gf-${q.key}-${o.value}`
                  const checked = answers[q.key] === o.value
                  return (
                    <label
                      key={o.value}
                      htmlFor={id}
                      className={`cursor-pointer rounded-full border px-4 py-2.5 text-sm transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-obana-pink ${
                        checked
                          ? "bg-obana-pink border-obana-pink text-[#101010]"
                          : "bg-white/70 border-grey-20 text-[#101010] hover:border-obana-pink"
                      }`}
                    >
                      <input
                        id={id}
                        type="radio"
                        name={q.key}
                        value={o.value}
                        checked={checked}
                        onChange={() => set(q.key, o.value)}
                        className="sr-only"
                      />
                      {o.label}
                    </label>
                  )
                })}
              </div>
            </fieldset>
          ))}
          {answered > 0 && (
            <button
              type="button"
              onClick={() => setAnswers({ recipient: null, occasion: null, budget: null, style: null })}
              className="self-start text-sm text-[#636363] underline underline-offset-4 hover:text-obana-pink-text"
            >
              Clear all answers
            </button>
          )}
        </form>

        {/* Results */}
        <section ref={resultsRef} aria-labelledby="gf-results" className="min-w-0 scroll-mt-28">
          <div className="flex items-baseline justify-between gap-4 mb-5">
            <h2 id="gf-results" className="font-heading font-bold text-2xl text-[#101010]">
              {answered === 0 ? "All gifts available now" : "Suggested for you"}
            </h2>
            <p className="text-sm text-[#636363]" aria-live="polite" data-testid="gf-count">
              {results.length} {results.length === 1 ? "suggestion" : "suggestions"}
            </p>
          </div>

          {box && "items" in box && (
            <div className="mb-6 rounded-[20px] bg-white/70 p-5" data-testid="gf-box-suggestion">
              <h3 className="font-heading font-bold text-lg text-[#101010]">
                Prefer to put it together yourself?
              </h3>
              <p className="mt-1 text-sm text-[#636363]">
                A starting point for a custom box: {box.items.map((i) => i.title).join(", ")}
                {box.packagingPrice ? `, plus gift wrapping (${money(box.packagingPrice)})` : ""}.
                About <strong className="text-[#101010]">{money(box.total)}</strong> before delivery. You can swap anything.
              </p>
              <LocalizedClientLink
                href={`/build-a-box?add=${box.items.map((i) => i.handle).join(",")}`}
                className="mt-4 inline-flex h-11 items-center rounded-full bg-obana-pink px-6 text-sm font-semibold text-[#101010] hover:opacity-90"
              >
                Start with these in Build a box
              </LocalizedClientLink>
            </div>
          )}
          {box && "unavailable" in box && (
            <p className="mb-6 rounded-[20px] bg-white/70 p-5 text-sm text-[#636363]">{box.unavailable}</p>
          )}

          {results.length === 0 ? (
            <div className="rounded-[20px] bg-white/70 p-8 text-center" data-testid="gf-empty">
              <p className="font-heading font-bold text-lg text-[#101010]">Nothing matches all of those answers right now</p>
              <p className="mt-2 text-sm text-[#636363]">
                Try a wider budget or &ldquo;Show me everything&rdquo;, or message us and we&apos;ll help you choose.
              </p>
            </div>
          ) : (
            <ul className="grid grid-cols-1 xsmall:grid-cols-2 small:grid-cols-3 gap-5">
              {results.slice(0, 12).map((r) => (
                <li key={r.product.id} className="rounded-[20px] bg-white/70 overflow-hidden flex flex-col">
                  <LocalizedClientLink href={`/products/${r.product.handle}`} className="block relative aspect-[4/3] bg-grey-5">
                    {r.product.thumbnail && (
                      <Image
                        src={r.product.thumbnail}
                        alt={r.product.title ?? ""}
                        fill
                        sizes="(max-width: 512px) 100vw, (max-width: 1024px) 50vw, 320px"
                        className="object-cover"
                      />
                    )}
                    <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-[#101010]">
                      {r.kind === "gift-box" ? "Grab &amp; Go gift box" : "Single item"}
                    </span>
                  </LocalizedClientLink>
                  <div className="p-5 flex flex-col gap-3 flex-1">
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="font-product text-base text-[#101010]">{r.product.title}</h3>
                      <span className="text-base text-[#101010] whitespace-nowrap">{money(r.price)}</span>
                    </div>
                    <ul className="text-sm text-[#636363] flex flex-col gap-1" aria-label="Why we suggest this">
                      {freeDelivery?.ids.includes(r.product.id ?? "") && (
                        <li className="flex gap-2 text-[#101010]">
                          <span aria-hidden="true" className="text-obana-pink-text">✓</span>
                          Free UK delivery{freeDelivery.until ? ` until ${freeDelivery.until}` : ""} when ordered on its own
                        </li>
                      )}
                      {r.reasons.map((why) => (
                        <li key={why} className="flex gap-2">
                          <span aria-hidden="true" className="text-obana-pink-text">✓</span>
                          {why}
                        </li>
                      ))}
                    </ul>
                    <LocalizedClientLink
                      href={`/products/${r.product.handle}`}
                      className="mt-auto inline-flex h-10 items-center justify-center rounded-full border border-obana-pink px-5 text-sm text-obana-pink-text hover:bg-obana-pink hover:text-[#101010]"
                    >
                      View details
                    </LocalizedClientLink>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Phones/tablets: results are below the questions; offer a jump to them */}
      {answered > 0 && !resultsVisible && (
        <div className="fixed inset-x-0 bottom-0 z-40 large:hidden px-4 pb-4 pt-2 bg-gradient-to-t from-obana-cream via-obana-cream/90 to-transparent">
          <button
            type="button"
            onClick={() => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
            className="w-full h-12 rounded-full bg-obana-pink text-sm font-semibold text-[#101010] shadow-md"
            data-testid="gf-see-results"
          >
            See {results.length} {results.length === 1 ? "suggestion" : "suggestions"} ↓
          </button>
        </div>
      )}
    </div>
  )
}

import LocalizedClientLink from "@modules/common/components/localized-client-link"

// Shop by where the customer is, not by product type. Every card leads to a
// working page; "I'm preparing for hospital" is added when its Journal
// article is published (Phase 2).
const JOURNEYS = [
  {
    title: "I'm expecting",
    body: "Comfort and practical essentials for pregnancy.",
    href: "/categories/pregnancy",
    cta: "Pregnancy essentials",
  },
  {
    title: "I'm a new mum",
    body: "Gentle support for the weeks after birth.",
    href: "/categories/postpartum",
    cta: "Postpartum care",
  },
  {
    title: "I'm shopping for my baby",
    body: "Soft, useful things for the newest arrival.",
    href: "/categories/baby",
    cta: "Baby essentials",
  },
  {
    title: "I'm buying a gift",
    body: "Not sure what to choose? Answer four questions.",
    href: "/gift-finder",
    cta: "Use the gift finder",
  },
  {
    title: "I want to support someone special",
    body: "Pick each item, the wrapping and a personal note.",
    href: "/build-a-box",
    cta: "Build a box",
  },
]

export default function CustomerLed() {
  return (
    <section aria-labelledby="journeys-heading" className="content-container py-16 small:py-24">
      <h2
        id="journeys-heading"
        className="font-heading font-bold text-[28px] small:text-[40px] leading-tight text-[#101010] max-w-2xl"
      >
        Wherever you are right now
      </h2>
      <p className="mt-3 text-base small:text-lg text-[#636363] max-w-2xl">
        Every motherhood journey is different. Start from where you are, and we&apos;ll show you what
        might help.
      </p>
      {/* Phones: a swipeable row instead of five stacked cards */}
      <ul className="mt-10 -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 small:mx-0 small:grid small:grid-cols-2 small:gap-4 small:overflow-visible small:px-0 medium:grid-cols-5">
        {JOURNEYS.map((j) => (
          <li key={j.title} className="min-w-[72%] snap-start small:min-w-0">
            <LocalizedClientLink
              href={j.href}
              className="group flex h-full flex-col rounded-[20px] bg-white/70 p-6 transition-colors hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-obana-pink"
            >
              <span className="font-heading font-bold text-xl text-[#101010] leading-snug">{j.title}</span>
              <span className="mt-2 text-sm text-[#636363]">{j.body}</span>
              <span className="mt-auto pt-6 text-sm font-semibold text-obana-pink-text group-hover:underline underline-offset-4">
                {j.cta} →
              </span>
            </LocalizedClientLink>
          </li>
        ))}
      </ul>
    </section>
  )
}

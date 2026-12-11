import Image from "next/image"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

// Uses only the founder details already published on the About page
// (nursing background, Master's in midwifery, worked as a midwife).
// Founder to approve this wording before it goes live.
export default function Founder() {
  return (
    <section aria-labelledby="founder-heading" className="bg-[#F9F5F2]">
      <div className="content-container py-16 small:py-24 grid grid-cols-1 small:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-10 small:gap-16 items-center">
        <div className="relative aspect-[4/5] w-full max-w-[440px] rounded-[24px] overflow-hidden bg-grey-5">
          <Image
            src="/founder.png"
            alt="Jummie, founder of The Obana Company"
            fill
            sizes="(max-width: 1024px) 100vw, 440px"
            className="object-cover object-top"
          />
        </div>
        <div>
          <h2
            id="founder-heading"
            className="font-heading font-bold text-[28px] small:text-[40px] leading-tight text-[#101010]"
          >
            Started by a midwife who saw what mums were missing
          </h2>
          <div className="mt-5 flex flex-col gap-4 text-base small:text-lg text-[#636363] max-w-[60ch]">
            <p>
              Jummie, our founder, has a background in nursing and a Master&apos;s degree in
              midwifery. Working as a midwife, she saw how the right products could ease the move
              into parenthood, and how the wrong ones could add stress to an already overwhelming time.
            </p>
            <p>
              Obana is her answer: a calmer place to find useful things for pregnancy, the weeks
              after birth and a new baby, and to give a gift that says &ldquo;I&apos;m thinking of you&rdquo;.
            </p>
          </div>
          <LocalizedClientLink
            href="/about"
            className="mt-8 inline-flex h-11 items-center rounded-full border border-obana-pink px-6 text-sm font-semibold text-obana-pink-text hover:bg-obana-pink hover:text-[#101010]"
          >
            Read Jummie&apos;s story
          </LocalizedClientLink>
        </div>
      </div>
    </section>
  )
}

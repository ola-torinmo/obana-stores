import Image from "next/image"
import { Metadata } from "next"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ArticleCard from "@modules/journal/components/article-card"
import { listArticles } from "@lib/data/journal"

export const metadata: Metadata = {
  title: "About Obana: Founded by Jummie, a Midwife | The Obana Company",
  description:
    "The Obana Company was founded by Jummie, who has a nursing background and a Master's degree in midwifery. Our story and how we choose what we sell.",
}

export const revalidate = 60

export default function AboutPage() {
  return (
    <div>

      {/* ── Section 1: Obana's story ── */}
      <section className="bg-obana-cream pb-16 small:pb-20">
        <div className="content-container max-w-3xl">
          <h1 className="font-heading text-3xl small:text-[48px] font-bold text-center text-[#101010] mb-6 small:mb-8 leading-tight">
            Obana&apos;s story
          </h1>
          <p className="text-center text-[#636363] text-sm small:text-[18px] leading-relaxed small:leading-[-0.5%]">
            Motherhood is a beautiful, overwhelming, transformative experience. From the moment you
            see those two lines to the day your little one takes their first steps, every milestone
            deserves celebration, support, and the very best products to make the journey easier.
            Obana was born from a simple belief: mothers and babies deserve better. Better products,
            better support, and a better shopping experience that understands the unique challenges of
            parenthood. We&apos;re not just an online store, we&apos;re a trusted partner through
            every stage of motherhood.
          </p>
        </div>
      </section>

      {/* ── Section 2: Meet the founder ── */}
      <section className="bg-[#F9F5F2] py-16 small:py-24">
        <div className="content-container">
          <div className="grid grid-cols-1 small:grid-cols-2 gap-10 small:gap-16 items-center">

            {/* Text */}
            <div className="flex flex-col gap-y-5 order-2 small:order-1">
              <h2 className="font-heading text-2xl small:text-[36px] font-bold text-[#101010] leading-snug">
                Meet Jummie &ndash; Founder &amp; Visionary Behind Obana
              </h2>
              <div className="flex flex-col gap-y-4 text-[#636363] text-sm small:text-[15px] leading-[-0.5%]">
                <p>
                  Jummie&apos;s journey to founding Obana is deeply rooted in her professional
                  expertise and passion for maternal and infant care. With a distinguished background
                  in nursing and a Master&apos;s degree in midwifery, she brings a unique,
                  evidence-based perspective to the world of baby products and motherhood essentials.
                </p>
                <p>
                  As a midwife, Jummie saw firsthand how the right products could ease the transition
                  into parenthood and how the wrong ones could add unnecessary stress to an already
                  overwhelming time. She noticed the gap between what healthcare professionals
                  recommend and what&apos;s readily available to parents in a clear, accessible way.
                </p>
              </div>
            </div>

            {/* Founder image */}
            <div className="relative w-full aspect-[4/5] rounded-3xl overflow-hidden bg-obana-cream order-1 small:order-2">
              <Image
                src="/founder.png"
                alt="Jummie – Founder of Obana"
                fill
                className="object-cover object-top"
                onError={undefined}
              />
            </div>

          </div>
        </div>
      </section>

      {/* ── Section 3: Curated packages ── */}
      <section className="bg-obana-cream py-16 small:py-24">
        <div className="content-container">
          <div className="grid grid-cols-1 small:grid-cols-2 gap-10 small:gap-16 items-center">

            {/* Text */}
            <div className="flex flex-col gap-y-5">
              <h2 className="font-heading text-2xl small:text-[36px] font-bold text-[#101010] leading-snug">
                Grab &amp; Go – Gift Boxes
              </h2>
              <p className="font-heading text-xl text-obana-mauve">Thoughtfully curated. Ready to gift.</p>
              <p className="text-[#636363] text-sm small:text-[15px]">
                Beautifully prepared gift boxes for every chapter of motherhood. Simply choose your
                box, add a personal message and leave the rest to us.
              </p>
              <LocalizedClientLink
                href="/grab-and-go"
                className="inline-flex items-center justify-center self-start mt-2 bg-obana-pink hover:opacity-90 text-white text-sm font-semibold px-7 py-3 rounded-full transition-opacity duration-200"
              >
                Explore Grab &amp; Go
              </LocalizedClientLink>
            </div>

            {/* Build your own: kept visibly separate from Grab & Go */}
            <div className="flex flex-col gap-y-4 rounded-[24px] bg-white/70 p-8">
              <h2 className="font-heading text-2xl small:text-[30px] font-bold text-[#101010] leading-snug">
                Or build your own box
              </h2>
              <p className="text-[#636363] text-sm small:text-[15px]">
                Choose every item, pick the wrapping and add a personal note. Your box is gathered
                together and your note travels with your order.
              </p>
              <LocalizedClientLink
                href="/build-a-box"
                className="inline-flex items-center justify-center self-start mt-2 border border-obana-pink text-obana-pink hover:bg-obana-pink hover:text-white text-sm font-semibold px-7 py-3 rounded-full transition-colors duration-200"
              >
                Build your own box
              </LocalizedClientLink>
            </div>

          </div>
        </div>
      </section>

      <ReadMoreFromJummie />
    </div>
  )
}

/** "Read more from Jummie": her published Journal articles, if any. */
async function ReadMoreFromJummie() {
  const { articles } = await listArticles({ author: "jummie", limit: 3 })
  return (
    <section aria-labelledby="from-jummie" className="content-container py-16 small:py-24">
      <h2 id="from-jummie" className="font-heading font-bold text-[28px] small:text-[36px] leading-tight text-[#101010]">
        Read more from Jummie
      </h2>
      {articles.length ? (
        <ul className="mt-8 grid grid-cols-1 small:grid-cols-3 gap-6">
          {articles.map((a) => <li key={a.id}><ArticleCard article={a} /></li>)}
        </ul>
      ) : (
        <p className="mt-4 text-base text-[#636363] max-w-2xl">
          Jummie&apos;s notes will appear here in <LocalizedClientLink href="/journal/category/a-note-from-jummie" className="text-obana-pink underline underline-offset-4">A Note from Jummie</LocalizedClientLink>.
          Until then, there&apos;s plenty to read in <LocalizedClientLink href="/journal" className="text-obana-pink underline underline-offset-4">The Obana Journal</LocalizedClientLink>.
        </p>
      )}
    </section>
  )
}
import { Metadata } from "next"

import Hero from "@modules/home/components/hero"
import FeaturesStrip from "@modules/home/components/features-strip"
import ShopByCategory from "@modules/home/components/shop-by-category"
import CustomerLed from "@modules/home/components/customer-led"
import FeaturedBoxes from "@modules/home/components/featured-boxes"
import Founder from "@modules/home/components/founder"
import ArticleCard from "@modules/journal/components/article-card"
import NewsletterSignup from "@modules/journal/components/newsletter-signup"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { listArticles } from "@lib/data/journal"

/** "From The Obana Journal": featured articles first, topped up with the latest. */
async function HomeJournal() {
  const [featured, latest] = await Promise.all([
    listArticles({ featured: true, limit: 3 }),
    listArticles({ limit: 6 }),
  ])
  const seen = new Set<string>()
  const articles = [...featured.articles, ...latest.articles]
    .filter((a) => (seen.has(a.id) ? false : (seen.add(a.id), true)))
    .slice(0, 3)
  if (!articles.length) return null
  return (
    <section aria-labelledby="home-journal" className="content-container py-16 small:py-24">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="home-journal" className="font-heading font-bold text-[28px] small:text-[40px] leading-tight text-[#101010]">
            From The Obana Journal
          </h2>
          <p className="mt-3 text-base small:text-lg text-[#636363] max-w-xl">
            Kind, practical reading for every chapter, written to help, not to sell.
          </p>
        </div>
        <LocalizedClientLink href="/journal" className="text-sm font-semibold text-obana-pink hover:underline underline-offset-4">
          Visit the Journal →
        </LocalizedClientLink>
      </div>
      <ul className="mt-10 grid grid-cols-1 small:grid-cols-3 gap-6">
        {articles.map((a) => <li key={a.id}><ArticleCard article={a} /></li>)}
      </ul>
    </section>
  )
}

export const metadata: Metadata = {
  title: "Pregnancy, Postpartum & Baby Essentials and Gifts | The Obana Company",
  description:
    "Founded by a midwife: thoughtful essentials and meaningful gifts for pregnancy, postpartum and new babies. Find a gift, or build your own box. UK delivery.",
}

export default async function Home({
  params,
  searchParams,
}: {
  params: Promise<{ countryCode: string }>
  searchParams: Promise<{ category?: string }>
}) {
  const { countryCode } = await params
  const { category } = await searchParams

  return (
    <>
      {/* Hero + FeaturesStrip together fill exactly one screen height on mobile */}
      <div className="flex flex-col h-[100dvh] small:h-auto">
        <Hero />
        <FeaturesStrip />
      </div>
      <CustomerLed />
      <FeaturedBoxes countryCode={countryCode} />
      <Founder />
      <ShopByCategory countryCode={countryCode} initialCategory={category} />
      {/* Featured articles first (editors control this with "Feature"), then latest */}
      <HomeJournal />
      <div className="content-container pb-20">
        <NewsletterSignup source="home" />
      </div>
      {/* Hidden pending client decisions (not deleted):
          - BrowseSubscriptions: nappy/wipes subscriptions are "coming soon";
            needs approval of price, frequency and cancellation terms.
          - NurseryBanner: nursery and mug promotions; no nursery collection
            or mugs are sold. */}
    </>
  )
}

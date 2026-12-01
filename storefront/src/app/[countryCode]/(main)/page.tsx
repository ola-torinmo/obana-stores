import { Metadata } from "next"

import Hero from "@modules/home/components/hero"
import FeaturesStrip from "@modules/home/components/features-strip"
import ShopByCategory from "@modules/home/components/shop-by-category"
import NurseryBanner from "@modules/home/components/nursery-banner"

export const metadata: Metadata = {
  title: "Gift Boxes for Mums-to-Be & New Mums | The Obana Company",
  description:
    "Thoughtful, beautifully presented gift boxes for expectant mothers, new mums and babies. Shop ready-made gift boxes or build your own, with UK delivery.",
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
      <ShopByCategory countryCode={countryCode} initialCategory={category} />
      {/* BrowseSubscriptions is hidden while subscriptions are "coming soon". */}
      <NurseryBanner />
    </>
  )
}

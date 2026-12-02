import { Metadata } from "next"

import Hero from "@modules/home/components/hero"
import FeaturesStrip from "@modules/home/components/features-strip"
import ShopByCategory from "@modules/home/components/shop-by-category"
import CustomerLed from "@modules/home/components/customer-led"
import FeaturedBoxes from "@modules/home/components/featured-boxes"
import Founder from "@modules/home/components/founder"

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
      {/* Hidden pending client decisions (not deleted):
          - BrowseSubscriptions: nappy/wipes subscriptions are "coming soon";
            needs approval of price, frequency and cancellation terms.
          - NurseryBanner: nursery and mug promotions; no nursery collection
            or mugs are sold. */}
    </>
  )
}

import { Metadata } from "next"
import TrackOrder from "@modules/order/components/track-order"

export const metadata: Metadata = {
  title: "Track your order | The Obana Company",
  description: "Check on your Obana order with your order number and email. No account needed.",
  robots: { index: false },
}

export default async function TrackOrderPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string }>
}) {
  const { order = "" } = await searchParams
  const initial = /^\d{1,9}$/.test(order) ? order : ""

  return (
    <div className="bg-obana-cream py-12 small:py-16">
      <div className="content-container max-w-3xl">
        <h1 className="font-heading text-3xl small:text-[44px] font-bold text-[#101010] leading-tight">
          Track your order
        </h1>
        <p className="mt-3 mb-8 text-base text-[#636363]">
          Enter your order number and the email you ordered with to see where your order is. You don&apos;t need an
          account.
        </p>
        <TrackOrder initialOrder={initial} />
      </div>
    </div>
  )
}

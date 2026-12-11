import { Metadata } from "next"
import { getProductsList } from "@lib/data/products"
import { getRegion } from "@lib/data/regions"
import { isGiftBox } from "@lib/util/product-kind"
import { getFreeDelivery, offerEnds } from "@lib/data/free-delivery"
import GrabAndGoTemplate from "@modules/grab-and-go/templates"
import JournalSection from "@modules/journal/components/journal-section"

export const metadata: Metadata = {
  title: "Grab & Go – Gift Boxes | The Obana Company",
  description:
    "Thoughtfully curated. Ready to gift. Beautifully prepared gift boxes for every chapter of motherhood: choose your box, add a personal message and leave the rest to us.",
}

export const revalidate = 60

export default async function GrabAndGoPage({
  params,
}: {
  params: Promise<{ countryCode: string }>
}) {
  const { countryCode } = await params
  const region = await getRegion(countryCode)
  if (!region) return null

  const {
    response: { products },
  } = await getProductsList({
    pageParam: 1,
    queryParams: {
      limit: 100,
      fields: "*variants.calculated_price,+variants.inventory_quantity,+categories,*images",
    },
    countryCode,
  })

  const fd = await getFreeDelivery()
  const boxes = products.filter(isGiftBox).map((p) => ({
    id: p.id,
    handle: p.handle,
    title: p.title,
    description: p.description,
    thumbnail: p.thumbnail,
    images: (p.images ?? []).map((i) => i.url).filter(Boolean) as string[],
    categories: (p.categories ?? []).map((c) => ({ handle: c.handle })),
    variants: (p.variants ?? []).map((v: any) => ({
      id: v.id,
      manage_inventory: v.manage_inventory,
      allow_backorder: v.allow_backorder,
      inventory_quantity: v.inventory_quantity,
      calculated_price: v.calculated_price ? { calculated_amount: v.calculated_price.calculated_amount } : null,
    })),
  }))

  return (
    <>
      <GrabAndGoTemplate boxes={boxes} countryCode={countryCode} freeDelivery={{ ids: fd.product_ids, until: offerEnds(fd.ends_at) }} />
      <JournalSection
        shopCategory="gift-boxes"
        title="Gifting, made simpler"
        intro="Ideas and gentle guidance from The Obana Journal."
      />
    </>
  )
}

import { Metadata } from "next"
import { getProductsList } from "@lib/data/products"
import { getRegion } from "@lib/data/regions"
import GiftFinderTemplate from "@modules/gift-finder/templates"
import { getFreeDelivery, offerEnds } from "@lib/data/free-delivery"

export const metadata: Metadata = {
  title: "Gift Finder: Find the Right Gift | The Obana Company",
  description:
    "Answer four quick questions and we'll suggest gifts for a mum-to-be, a new mum or a new baby, within your budget and in stock now.",
}

export const revalidate = 60

export default async function GiftFinderPage({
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
      fields: "*variants.calculated_price,+variants.inventory_quantity,+categories",
    },
    countryCode,
  })

  // Only what the finder needs goes to the browser
  const slim = products.map((p) => ({
    id: p.id,
    handle: p.handle,
    title: p.title,
    thumbnail: p.thumbnail,
    categories: (p.categories ?? []).map((c) => ({ handle: c.handle })),
    variants: (p.variants ?? []).map((v: any) => ({
      id: v.id,
      manage_inventory: v.manage_inventory,
      allow_backorder: v.allow_backorder,
      inventory_quantity: v.inventory_quantity,
      calculated_price: v.calculated_price
        ? { calculated_amount: v.calculated_price.calculated_amount }
        : null,
    })),
  }))

  const fd = await getFreeDelivery()
  return <GiftFinderTemplate products={slim} freeDelivery={{ ids: fd.product_ids, until: offerEnds(fd.ends_at) }} />
}

import { Metadata } from "next"
import Image from "next/image"
import { getProductsList } from "@lib/data/products"
import { getRegion } from "@lib/data/regions"
import { isGiftBox, priceAndStock } from "@lib/util/product-kind"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

export const metadata: Metadata = {
  title: "Gift Boxes for Mums-to-Be & New Mums | The Obana Company",
  description:
    "Ready-made gift boxes for pregnancy, new mums and new babies, beautifully presented and delivered across the UK. Or build your own.",
}

export const revalidate = 60

export default async function GiftBoxesPage({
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
  const boxes = products.filter(isGiftBox)

  return (
    <div className="content-container pb-20">
      <header className="max-w-2xl pt-4 pb-10">
        <h1 className="font-heading font-bold text-[32px] small:text-[44px] leading-tight text-[#101010]">
          Gift boxes
        </h1>
        <p className="mt-3 text-base small:text-lg text-[#636363]">
          Ready-made gifts, put together with care and ready to give. Want to choose every item
          yourself? <LocalizedClientLink href="/build-a-box" className="text-obana-pink underline underline-offset-4">Build your own box</LocalizedClientLink>.
        </p>
      </header>

      {boxes.length === 0 ? (
        <div className="rounded-[20px] bg-white/70 p-8 text-center">
          <p className="font-heading font-bold text-lg text-[#101010]">Our ready-made boxes are being restocked</p>
          <p className="mt-2 text-sm text-[#636363]">
            In the meantime you can <LocalizedClientLink href="/build-a-box" className="text-obana-pink underline">build your own box</LocalizedClientLink> or use the <LocalizedClientLink href="/gift-finder" className="text-obana-pink underline">gift finder</LocalizedClientLink>.
          </p>
        </div>
      ) : (
        <ul className="grid grid-cols-1 small:grid-cols-2 large:grid-cols-3 gap-6">
          {boxes.map((p) => {
            const { price, inStock } = priceAndStock(p)
            return (
              <li key={p.id} className="rounded-[20px] bg-white/70 overflow-hidden flex flex-col">
                <LocalizedClientLink href={`/products/${p.handle}`} className="block relative aspect-[4/3] bg-grey-5">
                  {p.thumbnail && (
                    <Image src={p.thumbnail} alt={p.title ?? ""} fill sizes="(max-width: 1024px) 100vw, 420px" className="object-cover" />
                  )}
                </LocalizedClientLink>
                <div className="p-5 flex flex-col gap-2 flex-1">
                  <div className="flex items-baseline justify-between gap-3">
                    <h2 className="font-product text-lg text-[#101010]">{p.title}</h2>
                    {price != null && <span className="whitespace-nowrap text-[#101010]">£{price.toFixed(2)}</span>}
                  </div>
                  {p.description && (
                    <p className="text-sm text-[#636363] line-clamp-3">{p.description}</p>
                  )}
                  <p className="text-sm text-[#636363]">{inStock ? "In stock" : "Out of stock"}</p>
                  <LocalizedClientLink
                    href={`/products/${p.handle}`}
                    className="mt-auto inline-flex h-11 items-center justify-center rounded-full bg-obana-pink px-6 text-sm font-semibold text-white hover:opacity-90"
                  >
                    See what&apos;s inside
                  </LocalizedClientLink>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

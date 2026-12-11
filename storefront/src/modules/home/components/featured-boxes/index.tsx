import Image from "next/image"
import { getProductsList } from "@lib/data/products"
import { isGiftBox, priceAndStock } from "@lib/util/product-kind"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

/** Ready-made gift boxes that are in stock. Hidden entirely if there are none. */
export default async function FeaturedBoxes({ countryCode }: { countryCode: string }) {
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
  const boxes = products
    .filter(isGiftBox)
    .map((p) => ({ p, ...priceAndStock(p) }))
    .filter((b) => b.inStock && b.price != null)
    .slice(0, 3)

  if (!boxes.length) return null

  return (
    <section aria-labelledby="boxes-heading" className="content-container pb-16 small:pb-24">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2
            id="boxes-heading"
            className="font-heading font-bold text-[28px] small:text-[40px] leading-tight text-[#101010]"
          >
            Grab &amp; Go – Gift Boxes
          </h2>
          <p className="mt-3 text-base small:text-lg text-[#636363] max-w-xl">
            Thoughtfully curated. Ready to gift.
          </p>
        </div>
        <LocalizedClientLink href="/grab-and-go" className="text-sm font-semibold text-obana-pink-text hover:underline underline-offset-4">
          See all Grab &amp; Go boxes →
        </LocalizedClientLink>
      </div>
      <ul className="mt-10 grid grid-cols-1 small:grid-cols-2 medium:grid-cols-3 gap-6">
        {boxes.map(({ p, price }) => (
          <li key={p.id}>
            <LocalizedClientLink href={`/products/${p.handle}`} className="group block rounded-[20px] bg-white/70 overflow-hidden">
              <div className="relative aspect-[4/3] bg-grey-5">
                {p.thumbnail && (
                  <Image src={p.thumbnail} alt={p.title ?? ""} fill sizes="(max-width: 1024px) 100vw, 420px" className="object-cover group-hover:scale-[1.02] transition-transform duration-300" />
                )}
              </div>
              <div className="p-5 flex items-baseline justify-between gap-3">
                <span className="font-product text-lg text-[#101010]">{p.title}</span>
                <span className="whitespace-nowrap text-[#101010]">£{price!.toFixed(2)}</span>
              </div>
            </LocalizedClientLink>
          </li>
        ))}
      </ul>
    </section>
  )
}

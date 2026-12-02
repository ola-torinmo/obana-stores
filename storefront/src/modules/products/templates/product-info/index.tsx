import { HttpTypes } from "@medusajs/types"
import { isGiftBox } from "@lib/util/product-kind"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Divider from "@modules/common/components/divider"
import IncludedItems, {
  getIncludedItems,
} from "@modules/products/components/included-items"

type ProductInfoProps = {
  product: HttpTypes.StoreProduct
}

export const ProductTitle = ({ product }: ProductInfoProps) => (
  <div className="flex flex-col gap-2">
    {isGiftBox(product) && (
      <LocalizedClientLink
        href="/grab-and-go"
        className="self-start rounded-full bg-white/80 px-3 py-1 text-xs font-semibold text-[#101010] hover:text-obana-pink"
        data-testid="grab-and-go-badge"
      >
        Grab &amp; Go – Gift Box · ready to gift
      </LocalizedClientLink>
    )}
    <h1
      className="font-heading font-bold text-[26px] small:text-[28px] leading-tight text-[#101010]"
      data-testid="product-title"
    >
      {product.title}
    </h1>
  </div>
)

/** Description + "What's included?" block, shown below the price. */
const ProductInfo = ({ product }: ProductInfoProps) => {
  const includedItems = getIncludedItems(product)

  return (
    <div id="product-info" className="flex flex-col">
      {product.description && (
        <p
          className="text-base leading-6 text-[#636363] whitespace-pre-line"
          data-testid="product-description"
        >
          {product.description}
        </p>
      )}

      {includedItems.length > 0 && (
        <>
          <Divider className="border-grey-20 my-8" />
          <IncludedItems items={includedItems} />
        </>
      )}

      <Divider className="border-grey-20 my-8" />
    </div>
  )
}

export default ProductInfo

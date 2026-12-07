import { HttpTypes } from "@medusajs/types"
import { getFreeDelivery, offerEnds } from "@lib/data/free-delivery"
import ProductActions from "@modules/products/components/product-actions"

export default async function ProductActionsWrapper({
  product,
  region,
  header,
  details,
}: {
  product: HttpTypes.StoreProduct
  region: HttpTypes.StoreRegion
  header?: React.ReactNode
  details?: React.ReactNode
}) {
  const fd = await getFreeDelivery()
  const freeDelivery = fd.product_ids.includes(product.id)
  return (
    <ProductActions
      product={product}
      region={region}
      header={header}
      details={details}
      freeDelivery={freeDelivery ? { until: offerEnds(fd.ends_at) } : null}
    />
  )
}

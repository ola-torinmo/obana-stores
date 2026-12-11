import { HttpTypes } from "@medusajs/types"
import BasketList from "@modules/cart/components/basket-list"

type ItemsTemplateProps = {
  items?: HttpTypes.StoreCartLineItem[]
  currencyCode?: string
}

/** Compact basket contents for the checkout's order summary. */
const ItemsPreviewTemplate = ({ items, currencyCode = "gbp" }: ItemsTemplateProps) => {
  if (!items?.length) return null
  return (
    <div className={items.length > 5 ? "max-h-[420px] overflow-y-auto pr-1" : ""}>
      <BasketList items={items} currencyCode={currencyCode} variant="compact" />
    </div>
  )
}

export default ItemsPreviewTemplate

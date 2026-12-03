import { HttpTypes } from "@medusajs/types"
import repeat from "@lib/util/repeat"
import BasketList from "@modules/cart/components/basket-list"
import SkeletonLineItem from "@modules/skeletons/components/skeleton-line-item"

type ItemsTemplateProps = {
  items?: HttpTypes.StoreCartLineItem[]
  currencyCode?: string
}

const ItemsTemplate = ({ items, currencyCode = "gbp" }: ItemsTemplateProps) => {
  const count = items?.reduce((n, i) => n + i.quantity, 0) ?? 0
  return (
    <div>
      <div className="pb-5 flex items-baseline gap-3">
        <h1 className="font-heading font-bold text-[32px] small:text-[40px] leading-tight text-[#101010]">Your basket</h1>
        {count > 0 && <span className="text-[#636363]">{count} {count === 1 ? "item" : "items"}</span>}
      </div>
      {items ? (
        <BasketList items={items} currencyCode={currencyCode} variant="full" />
      ) : (
        <table className="w-full"><tbody>{repeat(3).map((i) => <SkeletonLineItem key={i} />)}</tbody></table>
      )}
    </div>
  )
}

export default ItemsTemplate

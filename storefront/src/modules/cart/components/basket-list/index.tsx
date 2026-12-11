import { HttpTypes } from "@medusajs/types"
import { groupLineItems } from "@lib/util/gift-box"
import { convertToLocale } from "@lib/util/money"
import BasketLine from "@modules/cart/components/basket-line"

/**
 * Basket contents as cards: each custom gift box is ONE card holding its
 * items, wrapping and note; every other item gets its own card.
 * Used on the basket page ("full") and in the checkout summary ("compact").
 */
export default function BasketList({
  items,
  currencyCode,
  variant = "full",
}: {
  items: HttpTypes.StoreCartLineItem[]
  currencyCode: string
  variant?: "full" | "compact"
}) {
  // Own copies, not the cart's objects: the order summary (a client component)
  // also receives the cart, and React de-duplicates shared objects as path
  // references into it. In the browser those references resolved to the
  // wrong lines (hydration error #418, products shuffled between cards).
  const sorted = items.map((item) => structuredClone(item)).sort((a, b) => ((a.created_at ?? "") > (b.created_at ?? "") ? -1 : 1))
  const { boxes, standalone } = groupLineItems(sorted)
  const card =
    variant === "full"
      ? "rounded-[24px] bg-white px-5 small:px-6 border border-[#EDE4DA] shadow-[0_1px_3px_rgba(61,36,32,0.06)]"
      : ""
  const lineList = variant === "full" ? "divide-y divide-[#F1EAE1]" : "divide-y divide-[#F1EAE1]"

  return (
    <div className={`flex flex-col ${variant === "full" ? "gap-4" : ""}`} data-testid="items-table">
      {boxes.map((box, i) => {
        const total = box.items.reduce((s, it: any) => s + (it.total ?? it.subtotal ?? 0), 0)
        return (
          <section
            key={box.boxId}
            className={variant === "full" ? `${card} py-5` : "rounded-[16px] bg-[#FAF6F1] px-4 py-3 my-2"}
            aria-label={`Custom gift box ${boxes.length > 1 ? i + 1 : ""}`}
            data-testid="gift-box-header"
          >
            <div className="flex items-baseline justify-between gap-3">
              <h3 className={`font-heading font-bold text-[#101010] ${variant === "full" ? "text-xl" : "text-base"}`}>
                Your custom gift box{boxes.length > 1 ? ` ${i + 1}` : ""}
              </h3>
              <span className="text-sm text-[#636363] whitespace-nowrap">
                {box.items.length} {box.items.length === 1 ? "item" : "items"}
                {variant === "full" && total > 0 ? ` · ${convertToLocale({ amount: total, currency_code: currencyCode })}` : ""}
              </span>
            </div>
            {box.message && (
              <p className="mt-2 rounded-[12px] bg-[#FAF6F1] px-3 py-2 text-sm text-[#4f4f4f] whitespace-pre-line break-words">
                <span className="font-semibold">Gift note:</span> {box.message}
              </p>
            )}
            <ul className={`${lineList} mt-1`}>
              {box.items.map((item) => (
                <BasketLine key={item.id} item={item} variant={variant} />
              ))}
            </ul>
          </section>
        )
      })}

      {standalone.length > 0 &&
        (variant === "full" ? (
          standalone.map((item) => (
            <ul key={item.id} className={card}>
              <BasketLine item={item} variant="full" />
            </ul>
          ))
        ) : (
          <ul className={lineList}>
            {standalone.map((item) => (
              <BasketLine key={item.id} item={item} variant="compact" />
            ))}
          </ul>
        ))}
    </div>
  )
}

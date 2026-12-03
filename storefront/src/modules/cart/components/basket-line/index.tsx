"use client"

import { useState } from "react"
import { HttpTypes } from "@medusajs/types"
import { updateLineItem } from "@lib/data/cart"
import { getGiftMessage, isGiftBoxPackaging } from "@lib/util/gift-box"
import ErrorMessage from "@modules/checkout/components/error-message"
import DeleteButton from "@modules/common/components/delete-button"
import LineItemPrice from "@modules/common/components/line-item-price"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Spinner from "@modules/common/icons/spinner"
import Thumbnail from "@modules/products/components/thumbnail"

/**
 * One basket line as a plain list row (not a table row: browsers "repair"
 * table markup during hydration, which was reordering basket rows).
 * "full" = basket page with quantity controls; "compact" = checkout summary.
 */
export default function BasketLine({
  item,
  variant = "full",
}: {
  item: HttpTypes.StoreCartLineItem
  variant?: "full" | "compact"
}) {
  const [updating, setUpdating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const handle = item.variant?.product?.handle
  const message = getGiftMessage(item)
  const packaging = isGiftBoxPackaging(item)
  const maxQuantity = 10

  const changeQuantity = async (quantity: number) => {
    setError(null)
    setUpdating(true)
    await updateLineItem({ lineId: item.id, quantity })
      .catch((err) => setError(err.message))
      .finally(() => setUpdating(false))
  }

  const thumbSize = variant === "full" ? "w-16 small:w-20" : "w-14"

  return (
    <li className="flex gap-4 py-4" data-testid="product-row">
      <LocalizedClientLink href={`/products/${handle}`} className={`flex-shrink-0 ${thumbSize}`} tabIndex={-1} aria-hidden="true">
        <Thumbnail thumbnail={item.variant?.product?.thumbnail} images={item.variant?.product?.images} size="square" />
      </LocalizedClientLink>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <LocalizedClientLink href={`/products/${handle}`} className="font-product text-[15px] text-[#101010] hover:underline" data-testid="product-title">
              {item.product_title}
            </LocalizedClientLink>
            {packaging && <p className="text-sm text-[#636363]">Gift wrapping</p>}
            {message && (
              <p className="mt-1 text-sm text-[#636363] whitespace-pre-line break-words" data-testid="item-gift-message">
                <span className="font-semibold text-[#4f4f4f]">Gift message:</span> {message}
              </p>
            )}
          </div>
          <div className="text-right text-[15px] text-[#101010] whitespace-nowrap">
            {variant === "compact" && item.quantity > 1 && <span className="text-[#636363]">{item.quantity} × </span>}
            <LineItemPrice item={item} style="tight" />
          </div>
        </div>

        {variant === "full" && (
          <div className="mt-3 flex items-center gap-3">
            <div className="flex items-center gap-1.5 rounded-full border border-grey-20 bg-white px-1.5 py-1">
              <button
                type="button"
                onClick={() => changeQuantity(Math.max(1, item.quantity - 1))}
                disabled={updating || item.quantity <= 1}
                aria-label={`Fewer ${item.product_title}`}
                data-testid="product-quantity-minus"
                className="h-7 w-7 rounded-full text-[#4f4f4f] hover:bg-grey-5 disabled:opacity-30"
              >
                −
              </button>
              <span className="w-5 text-center text-sm tabular-nums" aria-live="polite" data-testid="product-select-button">
                {item.quantity}
              </span>
              <button
                type="button"
                onClick={() => changeQuantity(Math.min(maxQuantity, item.quantity + 1))}
                disabled={updating || item.quantity >= maxQuantity}
                aria-label={`More ${item.product_title}`}
                data-testid="product-quantity-plus"
                className="h-7 w-7 rounded-full text-[#4f4f4f] hover:bg-grey-5 disabled:opacity-30"
              >
                +
              </button>
            </div>
            <DeleteButton id={item.id} className="text-sm text-[#636363]">
              Remove
            </DeleteButton>
            {updating && <Spinner />}
          </div>
        )}
        <ErrorMessage error={error} data-testid="product-error-message" />
      </div>
    </li>
  )
}

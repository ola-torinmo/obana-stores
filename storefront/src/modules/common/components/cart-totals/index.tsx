"use client"

import { convertToLocale } from "@lib/util/money"
import { InformationCircleSolid } from "@medusajs/icons"
import { Tooltip } from "@medusajs/ui"
import React from "react"

type CartTotalsProps = {
  totals: {
    total?: number | null
    subtotal?: number | null
    /** Products only. Medusa's `subtotal` also includes shipping. */
    item_subtotal?: number | null
    tax_total?: number | null
    shipping_total?: number | null
    shipping_methods?: unknown[] | null
    discount_total?: number | null
    /** Part of discount_total that came off delivery (e.g. a free-delivery offer) */
    shipping_discount_total?: number | null
    gift_card_total?: number | null
    currency_code: string
  }
}

const CartTotals: React.FC<CartTotalsProps> = ({ totals }) => {
  const {
    currency_code,
    total,
    subtotal,
    item_subtotal,
    tax_total,
    shipping_total,
    shipping_methods,
    discount_total,
    shipping_discount_total,
    gift_card_total,
  } = totals

  // Delivery discounts are already reflected in the Delivery line ("Free"),
  // so only product discounts are listed under "Discount".
  const productDiscount = Math.max(0, (discount_total ?? 0) - (shipping_discount_total ?? 0))

  const itemsSubtotal = item_subtotal ?? subtotal ?? 0
  // Don't show "£0.00" delivery before a delivery method has been chosen.
  const shippingChosen = !!shipping_methods?.length

  return (
    <div>
      <div className="flex flex-col gap-y-2 txt-medium text-ui-fg-subtle ">
        <div className="flex items-center justify-between">
          <span className="flex gap-x-1 items-center">Subtotal</span>
          <span data-testid="cart-subtotal" data-value={itemsSubtotal}>
            {convertToLocale({ amount: itemsSubtotal, currency_code })}
          </span>
        </div>
        {productDiscount > 0 && (
          <div className="flex items-center justify-between">
            <span>Discount</span>
            <span
              className="text-ui-fg-interactive"
              data-testid="cart-discount"
              data-value={productDiscount}
            >
              -{" "}
              {convertToLocale({ amount: productDiscount, currency_code })}
            </span>
          </div>
        )}
        <div className="flex items-center justify-between">
          <span>Delivery</span>
          <span data-testid="cart-shipping" data-value={shipping_total || 0}>
            {shippingChosen
              ? shipping_total
                ? convertToLocale({ amount: shipping_total, currency_code })
                : "Free"
              : "Calculated at checkout"}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="flex gap-x-1 items-center ">Taxes</span>
          <span data-testid="cart-taxes" data-value={tax_total || 0}>
            {convertToLocale({ amount: tax_total ?? 0, currency_code })}
          </span>
        </div>
        {!!gift_card_total && (
          <div className="flex items-center justify-between">
            <span>Gift card</span>
            <span
              className="text-ui-fg-interactive"
              data-testid="cart-gift-card-amount"
              data-value={gift_card_total || 0}
            >
              -{" "}
              {convertToLocale({ amount: gift_card_total ?? 0, currency_code })}
            </span>
          </div>
        )}
      </div>
      <div className="h-px w-full border-b border-gray-200 my-4" />
      <div className="flex items-center justify-between text-ui-fg-base mb-2 txt-medium ">
        <span>{shippingChosen ? "Total" : "Total (before delivery)"}</span>
        <span
          className="txt-xlarge-plus"
          data-testid="cart-total"
          data-value={total || 0}
        >
          {convertToLocale({ amount: total ?? 0, currency_code })}
        </span>
      </div>
      <div className="h-px w-full border-b border-gray-200 mt-4" />
    </div>
  )
}

export default CartTotals

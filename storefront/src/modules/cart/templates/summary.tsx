"use client"

import { HttpTypes } from "@medusajs/types"
import { STORE_INFO } from "@lib/store-info"
import { convertToLocale } from "@lib/util/money"
import CartTotals from "@modules/common/components/cart-totals"
import DiscountCode from "@modules/checkout/components/discount-code"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

type SummaryProps = {
  cart: HttpTypes.StoreCart & {
    promotions: HttpTypes.StorePromotion[]
  }
}

function getCheckoutStep(cart: HttpTypes.StoreCart) {
  if (!cart?.shipping_address?.address_1 || !cart.email) return "address"
  if (cart?.shipping_methods?.length === 0) return "delivery"
  return "payment"
}

const Summary = ({ cart }: SummaryProps) => {
  const href = "/checkout?step=" + getCheckoutStep(cart)

  return (
    <>
      <div className="rounded-[24px] bg-white p-6 small:p-8 border border-[#EDE4DA] shadow-[0_1px_3px_rgba(61,36,32,0.06)] flex flex-col gap-y-5">
        <h2 className="font-heading font-bold text-[24px] leading-tight text-[#101010]">Order summary</h2>
        <CartTotals totals={cart} />
        <LocalizedClientLink
          href={href}
          data-testid="checkout-button"
          className="flex h-12 w-full items-center justify-center rounded-full bg-obana-pink text-base font-semibold text-[#101010] hover:opacity-90"
        >
          Go to checkout
        </LocalizedClientLink>
        <DiscountCode cart={cart} />
      </div>

      <ul className="mt-4 flex flex-col gap-2 px-2 text-sm text-[#636363]">
        <li className="flex gap-2"><span aria-hidden="true" className="text-obana-pink-text">✓</span> No account needed to check out</li>
        <li className="flex gap-2"><span aria-hidden="true" className="text-obana-pink-text">✓</span> Secure payment by Stripe</li>
        <li className="flex gap-2">
          <span aria-hidden="true" className="text-obana-pink-text">✓</span> UK delivery by {STORE_INFO.delivery.standardMethod} ({STORE_INFO.delivery.standardEstimate})
        </li>
      </ul>

      {/* Phones: keep the total and checkout in reach while scrolling the basket */}
      <div className="fixed inset-x-0 bottom-0 z-40 small:hidden border-t border-grey-20 bg-white/95 backdrop-blur px-4 py-3 flex items-center justify-between gap-3" data-testid="basket-sticky-bar">
        <div className="leading-tight">
          <p className="text-xs text-[#636363]">{cart.shipping_methods?.length ? "Total" : "Total before delivery"}</p>
          <p className="text-lg font-semibold text-[#101010]">
            {convertToLocale({ amount: cart.total ?? 0, currency_code: cart.currency_code })}
          </p>
        </div>
        <LocalizedClientLink
          href={href}
          className="flex h-11 items-center rounded-full bg-obana-pink px-6 text-sm font-semibold text-[#101010]"
        >
          Checkout
        </LocalizedClientLink>
      </div>
    </>
  )
}

export default Summary

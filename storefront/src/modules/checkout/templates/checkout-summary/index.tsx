import ItemsPreviewTemplate from "@modules/cart/templates/preview"
import DiscountCode from "@modules/checkout/components/discount-code"
import CartTotals from "@modules/common/components/cart-totals"
import { STORE_INFO } from "@lib/store-info"

/** Order summary as a white card that stays in view on larger screens. */
const CheckoutSummary = ({ cart }: { cart: any }) => {
  return (
    <aside className="small:sticky small:top-8 mt-5 small:mt-0 [&_tr]:!bg-transparent" aria-labelledby="order-summary-heading">
      <div className="rounded-[24px] bg-white p-6 small:p-8 shadow-[0_1px_3px_rgba(61,36,32,0.06)] border border-[#EDE4DA] flex flex-col gap-y-6">
        <h2 id="order-summary-heading" className="font-heading font-bold text-[24px] leading-tight text-[#101010]">
          Your order
        </h2>
        <ItemsPreviewTemplate items={cart?.items} currencyCode={cart?.currency_code} />
        <CartTotals totals={cart} />
        <DiscountCode cart={cart} />
      </div>

      {/* Quiet reassurance under the summary */}
      <ul className="mt-4 flex flex-col gap-2 px-2 text-sm text-[#636363]">
        <li className="flex gap-2"><span aria-hidden="true" className="text-obana-pink-text">✓</span> Secure payment by Stripe</li>
        <li className="flex gap-2">
          <span aria-hidden="true" className="text-obana-pink-text">✓</span> UK delivery by {STORE_INFO.delivery.standardMethod} ({STORE_INFO.delivery.standardEstimate})
        </li>
        <li className="flex gap-2">
          <span aria-hidden="true" className="text-obana-pink-text">✓</span>
          <span>
            Questions? WhatsApp us on{" "}
            <a href={STORE_INFO.contact.whatsappUrl} target="_blank" rel="noreferrer" className="text-obana-pink-text underline underline-offset-4">
              {STORE_INFO.contact.whatsappDisplay}
            </a>
          </span>
        </li>
      </ul>
    </aside>
  )
}

export default CheckoutSummary

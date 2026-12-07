import { listCartShippingMethods } from "@lib/data/fulfillment"
import { listCartPaymentMethods } from "@lib/data/payment"
import { HttpTypes } from "@medusajs/types"
import Addresses from "@modules/checkout/components/addresses"
import Payment from "@modules/checkout/components/payment"
import CheckoutSteps from "@modules/checkout/components/checkout-steps"

const CARD =
  "rounded-[24px] bg-white p-6 small:p-8 shadow-[0_1px_3px_rgba(61,36,32,0.06)] border border-[#EDE4DA]"
import Shipping from "@modules/checkout/components/shipping"

export default async function CheckoutForm({
  cart,
  customer,
}: {
  cart: HttpTypes.StoreCart | null
  customer: HttpTypes.StoreCustomer | null
}) {
  if (!cart) {
    return null
  }

  const [shippingMethods, paymentMethods] = await Promise.all([
    listCartShippingMethods(cart.id),
    listCartPaymentMethods(cart.region?.id ?? ""),
  ])

  if (!shippingMethods || !paymentMethods) {
    return null
  }

  return (
    <div>
      <CheckoutSteps />
      {/* Each step is its own white card on the cream page */}
      <div className="w-full grid grid-cols-1 gap-y-5">
        <section className={CARD}>
          <Addresses cart={cart} customer={customer} />
        </section>

        <section className={CARD}>
          <Shipping cart={cart} availableShippingMethods={shippingMethods} />
        </section>

        <section className={CARD}>
          {/* Payment includes the order total and Place order (no separate review step) */}
          <Payment cart={cart} availablePaymentMethods={paymentMethods} />
        </section>
      </div>
    </div>
  )
}

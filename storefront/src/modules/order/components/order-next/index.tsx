import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { STORE_INFO } from "@lib/store-info"

/**
 * The order number, front and centre, and how to check on the order later:
 * shoppers who order as guests have no other way back to it.
 */
const OrderNext = ({ order }: { order: HttpTypes.StoreOrder }) => {
  return (
    <section
      aria-label="Your order number and what happens next"
      className="rounded-[24px] bg-white p-6 small:p-8 flex flex-col gap-5"
      data-testid="order-next"
    >
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-[#636363]">Your order number</p>
        <p className="font-heading text-4xl font-bold text-[#101010]" data-testid="order-number-big">
          #<span data-testid="order-id">{order.display_id}</span>
        </p>
        <p className="mt-2 text-base text-[#636363]">
          We&apos;ve emailed your confirmation to{" "}
          <span className="font-semibold text-[#101010]" data-testid="order-email">
            {order.email}
          </span>. If it&apos;s not there in a few minutes,
          check your spam or junk folder.
        </p>
      </div>

      <ol className="list-decimal pl-5 flex flex-col gap-1 text-base text-[#101010]">
        <li>We pack your order with care.</li>
        <li>
          We post it by {STORE_INFO.delivery.standardMethod} ({STORE_INFO.delivery.standardEstimate}) and add the
          tracking number to your order.
        </li>
        <li>You can check on it any time with your order number and email.</li>
      </ol>

      <LocalizedClientLink
        href={`/track-order?order=${order.display_id}`}
        className="self-start h-12 rounded-full bg-obana-pink px-8 text-sm font-semibold text-[#101010] hover:opacity-90 flex items-center"
        data-testid="track-order-link"
      >
        Track your order
      </LocalizedClientLink>
    </section>
  )
}

export default OrderNext

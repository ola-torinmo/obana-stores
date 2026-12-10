import { Metadata } from "next"

import OrderOverview from "@modules/account/components/order-overview"
import { notFound } from "next/navigation"
import { listOrders } from "@lib/data/orders"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

export const metadata: Metadata = {
  title: "Orders",
  description: "Overview of your previous orders.",
}

export default async function Orders() {
  const orders = await listOrders().catch(() => null)

  return (
    <div className="w-full" data-testid="orders-page-wrapper">
      <div className="mb-8 flex flex-col gap-y-4">
        <h1 className="text-2xl-semi">Orders</h1>
        <p className="text-base-regular">
          Orders you placed while signed in to this account.
        </p>
        <p className="text-base-regular">
          Ordered without signing in? Your order won&apos;t show here, but you
          can{" "}
          <LocalizedClientLink href="/track-order" className="underline">
            track it with your order number and email
          </LocalizedClientLink>
          .
        </p>
      </div>
      <div>
        <OrderOverview orders={orders || []} />
      </div>
    </div>
  )
}

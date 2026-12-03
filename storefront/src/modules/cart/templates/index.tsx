import ItemsTemplate from "./items"
import Summary from "./summary"
import EmptyCartMessage from "../components/empty-cart-message"
import SignInPrompt from "../components/sign-in-prompt"
import { HttpTypes } from "@medusajs/types"

const CartTemplate = ({
  cart,
  customer,
}: {
  cart: HttpTypes.StoreCart | null
  customer: HttpTypes.StoreCustomer | null
}) => {
  return (
    <div className="pb-28 small:pb-16 bg-obana-cream">
      <div className="content-container" data-testid="cart-container">
        {cart?.items?.length ? (
          <div className="grid grid-cols-1 small:grid-cols-[minmax(0,1fr)_380px] gap-x-8 large:gap-x-14 gap-y-8 items-start pt-6">
            <div className="flex flex-col gap-y-5">
              <ItemsTemplate items={cart?.items} currencyCode={cart.currency_code} />
              {!customer && <SignInPrompt />}
            </div>
            <div className="small:sticky small:top-[168px]">
              {cart.region && <Summary cart={cart as any} />}
            </div>
          </div>
        ) : (
          <div>
            <EmptyCartMessage />
          </div>
        )}
      </div>
    </div>
  )
}

export default CartTemplate

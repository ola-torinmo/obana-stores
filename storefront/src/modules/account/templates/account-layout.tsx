import React from "react"

import { STORE_INFO } from "@lib/store-info"

import AccountNav from "../components/account-nav"
import { HttpTypes } from "@medusajs/types"

interface AccountLayoutProps {
  customer: HttpTypes.StoreCustomer | null
  children: React.ReactNode
}

const AccountLayout: React.FC<AccountLayoutProps> = ({
  customer,
  children,
}) => {
  return (
    <div className="flex-1 small:pb-12 bg-[#F9F5F2] min-h-screen" data-testid="account-page">
      <div className="flex-1 content-container h-full max-w-5xl mx-auto bg-[#F9F5F2] flex flex-col">
        <div className="grid grid-cols-1  small:grid-cols-[240px_1fr] py-12">
          <div>{customer && <AccountNav customer={customer} />}</div>
          <div className="flex-1">{children}</div>
        </div>
        <div className="flex flex-col small:flex-row items-end justify-between small:border-t border-gray-200 py-12 gap-8">
          <div>
            <h3 className="text-xl-semi mb-4">Got questions?</h3>
            <span className="txt-medium">
              Message us on WhatsApp and we&apos;ll be happy to help.
            </span>
          </div>
          <div>
            <a
              href={STORE_INFO.contact.whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-block py-2 text-obana-pink-text underline underline-offset-4"
            >
              WhatsApp {STORE_INFO.contact.whatsappDisplay}
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AccountLayout

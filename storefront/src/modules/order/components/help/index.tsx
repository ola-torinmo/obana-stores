import { Heading } from "@medusajs/ui"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { STORE_INFO } from "@lib/store-info"
import React from "react"

const Help = () => {
  return (
    <div className="mt-6">
      <Heading className="text-base-semi">Need help?</Heading>
      <div className="text-base-regular my-2">
        <ul className="gap-y-2 flex flex-col">
          <li>
            <LocalizedClientLink href="/track-order" className="underline">
              Track your order
            </LocalizedClientLink>
          </li>
          <li>
            <LocalizedClientLink href="/contact" className="underline">
              Contact us
            </LocalizedClientLink>
          </li>
          <li>
            <a href={STORE_INFO.contact.whatsappUrl} target="_blank" rel="noreferrer" className="underline">
              Message us on WhatsApp {STORE_INFO.contact.whatsappDisplay}
            </a>
          </li>
        </ul>
      </div>
    </div>
  )
}

export default Help

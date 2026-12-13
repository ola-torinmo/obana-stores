"use client"

import { useState, useEffect } from "react"
import { createPortal } from "react-dom"
import { usePathname } from "next/navigation"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { GIFT_FINDER_LINK, NAV_LINKS } from "@modules/layout/components/nav-links"

export default function MobileMenu() {
  const [isOpen, setIsOpen] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    setIsOpen(false)
  }, [pathname])

  const linkClass =
    "px-6 py-4 text-[16px] text-[#636363] hover:text-obana-pink-text transition-colors"

  return (
    <>
      {/* Hamburger button — mobile only */}
      <button
        onClick={() => setIsOpen((o) => !o)}
        className="medium:hidden flex flex-col justify-center items-center gap-[5px] w-8 h-8 flex-shrink-0"
        aria-label={isOpen ? "Close menu" : "Open menu"}
        aria-expanded={isOpen}
        aria-controls="mobile-nav-menu"
      >
        <span
          className={`block w-[20px] h-[1.5px] bg-[#636363] origin-center transition-transform duration-300 ${
            isOpen ? "translate-y-[6.5px] rotate-45" : ""
          }`}
        />
        <span
          className={`block w-[20px] h-[1.5px] bg-[#636363] transition-opacity duration-200 ${
            isOpen ? "opacity-0" : ""
          }`}
        />
        <span
          className={`block w-[20px] h-[1.5px] bg-[#636363] origin-center transition-transform duration-300 ${
            isOpen ? "-translate-y-[6.5px] -rotate-45" : ""
          }`}
        />
      </button>

      {isOpen && (
        <>
          {/* Backdrop. In a portal so it always covers the whole page, even if
              the header gets an effect (such as blur) that would confine it */}
          {createPortal(
            <div
              className="fixed inset-0 z-40 medium:hidden"
              onClick={() => setIsOpen(false)}
            />,
            document.body
          )}

          {/* Dropdown panel */}
          <div
            id="mobile-nav-menu"
            className="absolute top-full mt-2 right-0 z-50 w-full xsmall:w-[340px] max-h-[calc(100dvh-104px)] small:max-h-[calc(100dvh-144px)] medium:hidden bg-white rounded-[28px] shadow-lg overflow-y-auto"
          >
            <nav aria-label="Mobile" className="flex flex-col divide-y divide-grey-20 py-2">
              <LocalizedClientLink
                href={GIFT_FINDER_LINK.href}
                className="px-6 py-4 text-[16px] font-semibold text-obana-pink-text"
                onClick={() => setIsOpen(false)}
              >
                {GIFT_FINDER_LINK.label}: find the right gift
              </LocalizedClientLink>
              {NAV_LINKS.map(({ label, href }) =>
                href === "#" ? (
                  <a
                    key={label}
                    href="#"
                    className={linkClass}
                    onClick={() => setIsOpen(false)}
                  >
                    {label}
                  </a>
                ) : (
                  <LocalizedClientLink
                    key={label}
                    href={href}
                    className={linkClass}
                    onClick={() => setIsOpen(false)}
                  >
                    {label}
                  </LocalizedClientLink>
                )
              )}
              <LocalizedClientLink href="/track-order" className={linkClass} onClick={() => setIsOpen(false)}>
                Track your order
              </LocalizedClientLink>
              <LocalizedClientLink href="/contact" className={linkClass} onClick={() => setIsOpen(false)}>
                Contact us
              </LocalizedClientLink>
            </nav>
          </div>
        </>
      )}
    </>
  )
}

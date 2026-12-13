import Image from "next/image"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { STORE_INFO } from "@lib/store-info"

const SOCIAL_LINKS = [
  {
    label: "Instagram (@theobanacompany)",
    href: "https://instagram.com/theobanacompany",
    icon: "/instagram.png",
  },
  {
    label: "WhatsApp",
    href: "https://wa.me/447538955246",
    icon: "/whatsapp.png",
  },
]

const Footer = () => {
  return (
    <footer className="px-4 small:px-8 pb-8">
      <div className="max-w-[1272px] mx-auto flex flex-col items-center">
        <div className="w-full border-t border-grey-20" />

        <div className="flex items-center gap-x-7 mt-16 small:mt-[75px]">
          {SOCIAL_LINKS.map(({ label, href, icon }) => (
            <a
              key={href}
              href={href}
              target="_blank"
              rel="noreferrer"
              aria-label={label}
              className="w-[52px] h-[52px] rounded-full border border-obana-pink flex items-center justify-center hover:bg-white/60 transition-colors duration-200"
            >
              <Image
                src={icon}
                alt=""
                width={24}
                height={24}
                className="w-6 h-6 object-contain"
              />
            </a>
          ))}
        </div>

        <nav
          aria-label="Footer"
          className="mt-12 small:mt-16 grid grid-cols-1 small:grid-cols-3 gap-8 w-full max-w-[880px] text-center small:text-left text-sm text-[#636363]"
        >
          <div className="flex flex-col gap-y-2">
            <h2 className="font-heading font-bold text-[#101010] text-base mb-1">Shop</h2>
            <LocalizedClientLink href="/gift-finder" className="hover:text-obana-pink-text">Gift finder</LocalizedClientLink>
            <LocalizedClientLink href="/grab-and-go" className="hover:text-obana-pink-text">Grab &amp; Go – Gift Boxes</LocalizedClientLink>
            <LocalizedClientLink href="/build-a-box" className="hover:text-obana-pink-text">Build your own box</LocalizedClientLink>
            <LocalizedClientLink href="/categories/pregnancy" className="hover:text-obana-pink-text">Pregnancy</LocalizedClientLink>
            <LocalizedClientLink href="/categories/postpartum" className="hover:text-obana-pink-text">Postpartum</LocalizedClientLink>
            <LocalizedClientLink href="/categories/baby" className="hover:text-obana-pink-text">Baby</LocalizedClientLink>
            <LocalizedClientLink href="/store" className="hover:text-obana-pink-text">All products</LocalizedClientLink>
          </div>
          <div className="flex flex-col gap-y-2">
            <h2 className="font-heading font-bold text-[#101010] text-base mb-1">Help</h2>
            <p>
              Tracked UK delivery ({STORE_INFO.delivery.standardEstimate})
            </p>
            <LocalizedClientLink href="/track-order" className="hover:text-obana-pink-text">Track your order</LocalizedClientLink>
            <LocalizedClientLink href="/account" className="hover:text-obana-pink-text">Your account &amp; orders</LocalizedClientLink>
          </div>
          <div className="flex flex-col gap-y-2">
            <h2 className="font-heading font-bold text-[#101010] text-base mb-1">Contact us</h2>
            <LocalizedClientLink href="/contact" className="hover:text-obana-pink-text">Send us a message</LocalizedClientLink>
            <a href={STORE_INFO.contact.whatsappUrl} target="_blank" rel="noreferrer" className="hover:text-obana-pink-text">
              WhatsApp {STORE_INFO.contact.whatsappDisplay}
            </a>
            <a href={STORE_INFO.contact.instagramUrl} target="_blank" rel="noreferrer" className="hover:text-obana-pink-text">
              Instagram {STORE_INFO.contact.instagramHandle}
            </a>
            <LocalizedClientLink href="/about" className="hover:text-obana-pink-text">About us</LocalizedClientLink>
            <LocalizedClientLink href="/journal" className="hover:text-obana-pink-text">The Obana Journal</LocalizedClientLink>
          </div>
        </nav>

        <p className="mt-12 small:mt-16 flex items-center gap-x-1.5 font-heading text-sm text-[#636363]">
          <Image
            src="/copyright.png"
            alt="©"
            width={14}
            height={14}
            className="w-3.5 h-3.5 object-contain"
          />
          {new Date().getFullYear()} {STORE_INFO.businessName}
        </p>
      </div>
    </footer>
  )
}

export default Footer

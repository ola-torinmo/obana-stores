import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Image from "next/image"

const Hero = () => {
  return (
    // Phones and tablets: photo on top so both faces show, text below it.
    // Desktop: text over the photo, sized so the next section peeks into view.
    <section className="relative w-full overflow-hidden bg-[#1c100c] small:h-[min(64vh,620px)] small:min-h-[500px]">
      <div className="absolute inset-x-0 top-0 h-[min(82vw,420px)] small:h-full">
        <Image
          src="/hero-bg.png"
          alt=""
          fill
          priority
          // Wider than the screen on phones because the sides are cropped
          sizes="(max-width: 1023px) 160vw, 100vw"
          className="object-cover object-[46%_100%] small:object-center"
        />
        {/* Fades the photo into the background behind the text */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent via-60% to-[#1c100c] small:hidden" />
        {/* Enough for white text to stay readable over the photo */}
        <div className="absolute inset-0 hidden small:block bg-gradient-to-b from-black/50 via-black/40 to-black/55" />
      </div>

      {/* Content: below the photo on phones, clear of the floating nav on desktop */}
      <div className="relative z-10 flex flex-col items-center small:justify-center small:h-full text-center px-5 gap-3 pt-[calc(min(82vw,420px)-24px)] pb-8 small:pt-28 small:pb-0">
        <h1 className="font-heading text-[30px] small:text-[48px] font-bold text-white leading-tight tracking-[-1%] max-w-4xl [text-shadow:0_1px_12px_rgba(0,0,0,0.35)]">
          Because mums deserve to be cared for, too.
        </h1>
        <p className="text-white/85 text-sm small:text-[16px] max-w-xs small:max-w-2xl leading-[24px] small:leading-[26px] tracking-[-0.5%]">
          Thoughtful essentials and meaningful gifts for pregnancy, postpartum
          and the beautiful journey beyond.
        </p>
        <div className="mt-2 small:mt-3 flex flex-col small:flex-row items-center gap-3">
          <LocalizedClientLink
            href="/gift-finder"
            className="bg-obana-pink hover:bg-obana-mauve text-[#101010] font-semibold px-7 h-[50px] rounded-full transition-colors duration-200 text-sm flex items-center justify-center tracking-[-0.5%] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            data-testid="hero-find-gift"
          >
            Find your perfect gift
          </LocalizedClientLink>
          <LocalizedClientLink
            href="/build-a-box"
            className="border border-white/80 text-white hover:bg-white/10 font-semibold px-7 h-[50px] rounded-full transition-colors duration-200 text-sm flex items-center justify-center tracking-[-0.5%] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            data-testid="hero-build-your-own-box"
          >
            Build your own box
          </LocalizedClientLink>
        </div>
      </div>
    </section>
  )
}

export default Hero

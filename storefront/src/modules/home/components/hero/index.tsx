import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Image from "next/image"

const Hero = () => {
  return (
    // Sized so the next section peeks into view (it used to fill the whole
    // screen, and a forced 100dvh on phones hid everything below it).
    <section className="relative w-full h-[520px] small:h-[min(64vh,620px)] small:min-h-[500px] overflow-hidden">
      {/* Background image */}
      <Image
        src="/hero-bg.png"
        alt=""
        fill
        priority
        // Wider than a phone screen because the photo is cropped to the hero's height
        sizes="(max-width: 1023px) max(100vw, 640px), 100vw"
        className="object-cover object-center"
      />
      {/* Softer overlay: enough for white text to stay readable, without the near-black screen */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/40 to-black/55" />

      {/* Content — padded top to clear the floating nav */}
      <div className="relative z-10 flex flex-col items-center justify-center h-full text-center px-5 gap-4 small:gap-3 pt-24 small:pt-28">
        <h1 className="font-heading text-[30px] small:text-[48px] font-bold text-white leading-tight tracking-[-1%] max-w-4xl [text-shadow:0_1px_12px_rgba(0,0,0,0.35)]">
          Because mums deserve to be cared for, too.
        </h1>
        <p className="text-white/85 text-sm small:text-[16px] max-w-xs small:max-w-2xl leading-[24px] small:leading-[26px] tracking-[-0.5%]">
          Thoughtful essentials and meaningful gifts for pregnancy, postpartum
          and the beautiful journey beyond.
        </p>
        <div className="mt-3 flex flex-col small:flex-row items-center gap-3">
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

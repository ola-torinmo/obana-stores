import LocalizedClientLink from "@modules/common/components/localized-client-link"

const Hero = () => {
  return (
    <section className="relative w-full flex-1 min-h-0 small:flex-none small:h-screen small:min-h-[600px] overflow-hidden">
      {/* Background image */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/hero-bg.png')" }}
      />
      {/* Dark overlay */}
      <div className="absolute inset-0 bg-[#000000BF]" />

      {/* Content — padded top to clear floating nav */}
      <div className="relative z-10 flex flex-col items-center justify-center h-full text-center px-5 gap-4 small:gap-2 pt-5">
        <h1 className="font-heading text-3xl small:text-[58px] large:text-[58px] font-bold text-white leading-tight tracking-[-1%] max-w-6xl small:max-w-5xl">
          Thoughtful Gifts for Every Stage of Motherhood
        </h1>
        <p className="text-white/85 text-sm small:text-[16px] max-w-xs small:max-w-2xl leading-[24px] small:leading-[26px] tracking-[-0.5%]">
          Celebrate the journey into motherhood with beautifully curated gift
          boxes. Choose a ready-made gift or create something truly personal
          for someone special.
        </p>
        <div className="mt-3 flex flex-col small:flex-row items-center gap-3">
          <LocalizedClientLink
            href="/store"
            className="bg-obana-pink hover:bg-obana-mauve text-white font-semibold px-7 h-[50px] rounded-full transition-colors duration-200 text-sm flex items-center justify-center tracking-[-0.5%] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            data-testid="hero-shop-gift-boxes"
          >
            Shop Gift Boxes
          </LocalizedClientLink>
          <LocalizedClientLink
            href="/build-a-box"
            className="border border-white/80 text-white hover:bg-white/10 font-semibold px-7 h-[50px] rounded-full transition-colors duration-200 text-sm flex items-center justify-center tracking-[-0.5%] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            data-testid="hero-build-your-own-box"
          >
            Build Your Own Box
          </LocalizedClientLink>
        </div>
      </div>
    </section>
  )
}

export default Hero

import { HttpTypes } from "@medusajs/types"
import { notFound } from "next/navigation"
import { NextRequest, NextResponse } from "next/server"

const BACKEND_URL = process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL
const PUBLISHABLE_API_KEY = process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY
const DEFAULT_REGION = process.env.NEXT_PUBLIC_DEFAULT_REGION || "gb"

// Obana sells in the UK only (GBP prices, UK delivery). Visitors are never
// geo-redirected to other regions: IP location is unreliable (VPNs, iCloud
// Private Relay, roaming) and sent English-speaking customers to /de, where
// products have no prices. Add codes here (comma-separated) to open a market.
const SUPPORTED_COUNTRIES = (
  process.env.NEXT_PUBLIC_SUPPORTED_COUNTRIES || DEFAULT_REGION
)
  .split(",")
  .map((c) => c.trim().toLowerCase())
  .filter(Boolean)

// Staging and previews must not be indexed by search engines.
const NOINDEX = process.env.NEXT_PUBLIC_NOINDEX === "true"

const regionMapCache = {
  regionMap: new Map<string, HttpTypes.StoreRegion>(),
  regionMapUpdated: Date.now(),
}

async function getRegionMap() {
  const { regionMap, regionMapUpdated } = regionMapCache

  if (
    !regionMap.keys().next().value ||
    regionMapUpdated < Date.now() - 3600 * 1000
  ) {
    const { regions } = await fetch(`${BACKEND_URL}/store/regions`, {
      headers: {
        "x-publishable-api-key": PUBLISHABLE_API_KEY!,
      },
      next: {
        revalidate: 3600,
        tags: ["regions"],
      },
    }).then((res) => res.json())

    if (!regions?.length) {
      notFound()
    }

    regions.forEach((region: HttpTypes.StoreRegion) => {
      region.countries?.forEach((c) => {
        regionMapCache.regionMap.set(c.iso_2 ?? "", region)
      })
    })

    regionMapCache.regionMapUpdated = Date.now()
  }

  return regionMapCache.regionMap
}

async function getCountryCode(
  request: NextRequest,
  regionMap: Map<string, HttpTypes.StoreRegion | number>
) {
  try {
    const urlCountryCode = request.nextUrl.pathname.split("/")[1]?.toLowerCase()

    if (
      urlCountryCode &&
      SUPPORTED_COUNTRIES.includes(urlCountryCode) &&
      regionMap.has(urlCountryCode)
    ) {
      return urlCountryCode
    }

    const fallback = SUPPORTED_COUNTRIES.find((c) => regionMap.has(c))
    return fallback ?? (regionMap.keys().next().value as string | undefined)
  } catch (error) {
    if (process.env.NODE_ENV === "development") {
      console.error(
        "Middleware.ts: Error getting the country code. Did you set up regions in your Medusa Admin and define a NEXT_PUBLIC_MEDUSA_BACKEND_URL environment variable?"
      )
    }
  }
}

export async function middleware(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const isOnboarding = searchParams.get("onboarding") === "true"
  const cartId = searchParams.get("cart_id")
  const checkoutStep = searchParams.get("step")
  const onboardingCookie = request.cookies.get("_medusa_onboarding")
  const cartIdCookie = request.cookies.get("_medusa_cart_id")

  const regionMap = await getRegionMap()

  const countryCode = regionMap && (await getCountryCode(request, regionMap))

  const firstSegment = request.nextUrl.pathname.split("/")[1]?.toLowerCase() ?? ""
  const urlHasCountryCode = !!countryCode && firstSegment === countryCode

  if (
    urlHasCountryCode &&
    (!isOnboarding || onboardingCookie) &&
    (!cartId || cartIdCookie)
  ) {
    const res = NextResponse.next()
    if (NOINDEX) res.headers.set("X-Robots-Tag", "noindex, nofollow")
    return res
  }

  // An unsupported country in the URL (e.g. an old /de/... link) keeps the
  // rest of its path and moves to the supported country: /de/store -> /gb/store
  const pathWithoutUnsupportedCountry =
    !urlHasCountryCode && regionMap.has(firstSegment)
      ? request.nextUrl.pathname.slice(firstSegment.length + 1) || "/"
      : request.nextUrl.pathname

  const redirectPath =
    pathWithoutUnsupportedCountry === "/" ? "" : pathWithoutUnsupportedCountry

  const queryString = request.nextUrl.search ? request.nextUrl.search : ""

  let redirectUrl = request.nextUrl.href

  let response = NextResponse.redirect(redirectUrl, 307)

  if (!urlHasCountryCode && countryCode) {
    redirectUrl = `${request.nextUrl.origin}/${countryCode}${redirectPath}${queryString}`
    response = NextResponse.redirect(`${redirectUrl}`, 307)
  }

  if (cartId && !checkoutStep) {
    redirectUrl = `${redirectUrl}&step=address`
    response = NextResponse.redirect(`${redirectUrl}`, 307)
    response.cookies.set("_medusa_cart_id", cartId, { maxAge: 60 * 60 * 24 })
  }

  if (isOnboarding) {
    response.cookies.set("_medusa_onboarding", "true", { maxAge: 60 * 60 * 24 })
  }

  if (NOINDEX) response.headers.set("X-Robots-Tag", "noindex, nofollow")
  return response
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|.*\\.png|.*\\.jpg|.*\\.gif|.*\\.svg|.*\\.ttf|.*\\.otf|.*\\.woff2?).*)"],
}
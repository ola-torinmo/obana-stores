import { Metadata } from "next"
import { notFound } from "next/navigation"

import ProductTemplate from "@modules/products/templates"
import { getRegion } from "@lib/data/regions"
import { getProductByHandle } from "@lib/data/products"
import { getPricesForVariant } from "@lib/util/get-product-price"
import { getBaseURL } from "@lib/util/env"
import { STORE_INFO } from "@lib/store-info"

// ISR: serve cached HTML and revalidate in the background at most once a
// minute, instead of re-rendering on every request. Price/inventory changes
// made via the admin still show up within this window; region switches
// revalidate immediately via revalidateTag("products") in cart.ts.
export const revalidate = 60

type Props = {
  params: { countryCode: string; handle: string }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle } = params
  const region = await getRegion(params.countryCode)

  if (!region) {
    notFound()
  }

  const product = await getProductByHandle(handle, region.id)

  if (!product) {
    notFound()
  }

  const title = `${product.title} | The Obana Company`
  const description = summarise(product.description) || product.title

  return {
    title,
    description,
    alternates: {
      canonical: `${getBaseURL()}/${params.countryCode}/products/${handle}`,
    },
    openGraph: {
      title,
      description,
      images: product.thumbnail ? [product.thumbnail] : [],
    },
  }
}

/** First ~155 characters of the description, cut at a word boundary. */
function summarise(text?: string | null, max = 155) {
  if (!text) return ""
  const clean = text.replace(/\s+/g, " ").trim()
  if (clean.length <= max) return clean
  return clean.slice(0, clean.lastIndexOf(" ", max)).replace(/[,.;:]$/, "") + "…"
}

/** schema.org Product data built only from real catalogue data (no reviews). */
function productJsonLd(
  product: NonNullable<Awaited<ReturnType<typeof getProductByHandle>>>,
  url: string
) {
  const variants = (product.variants ?? []) as any[]
  const priced = variants
    .map((v) => ({ v, p: getPricesForVariant(v) }))
    .filter((x) => x.p?.calculated_price_number != null)
    .sort((a, b) => a.p!.calculated_price_number - b.p!.calculated_price_number)
  const cheapest = priced[0]
  const inStock = variants.some(
    (v) => !v.manage_inventory || v.allow_backorder || (v.inventory_quantity ?? 0) > 0
  )

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: summarise(product.description, 500) || undefined,
    image: product.thumbnail ? [product.thumbnail] : undefined,
    url,
    brand: { "@type": "Brand", name: STORE_INFO.businessName },
    ...(cheapest
      ? {
          offers: {
            "@type": "Offer",
            url,
            price: cheapest.p!.calculated_price_number.toFixed(2),
            priceCurrency: String(cheapest.p!.currency_code).toUpperCase(),
            availability: inStock
              ? "https://schema.org/InStock"
              : "https://schema.org/OutOfStock",
          },
        }
      : {}),
  }
}

export default async function ProductPage({ params }: Props) {
  const region = await getRegion(params.countryCode)

  if (!region) {
    notFound()
  }

  const pricedProduct = await getProductByHandle(params.handle, region.id)
  if (!pricedProduct) {
    notFound()
  }

  const url = `${getBaseURL()}/${params.countryCode}/products/${params.handle}`

  return (
    <>
      <script
        type="application/ld+json"
        // JSON.stringify output with "<" escaped so product text can't close the tag
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(productJsonLd(pricedProduct, url)).replace(/</g, "\\u003c"),
        }}
      />
      <ProductTemplate
        product={pricedProduct}
        region={region}
        countryCode={params.countryCode}
      />
    </>
  )
}

import { Metadata } from "next"
import Image from "next/image"
import { notFound } from "next/navigation"
import { getArticle } from "@lib/data/journal"
import { getProductsList } from "@lib/data/products"
import { getBaseURL } from "@lib/util/env"
import { renderMarkdown } from "@lib/journal/markdown"
import { STORE_INFO } from "@lib/store-info"
import { isPackaging, priceAndStock } from "@lib/util/product-kind"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ArticleCard, { formatDate } from "@modules/journal/components/article-card"
import ShareLinks from "@modules/journal/components/share-links"
import NewsletterSignup from "@modules/journal/components/newsletter-signup"

export const revalidate = 60

type Props = { params: Promise<{ countryCode: string; slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { countryCode, slug } = await params
  const data = await getArticle(slug)
  if (!data) return { title: "Article not found | The Obana Journal" }
  const a = data.article
  const url = `${getBaseURL()}/${countryCode}/journal/${a.slug}`
  const title = a.seo_title || a.title
  return {
    // Some SEO titles already end with the Journal's name
    title: title.includes("The Obana Journal") ? title : `${title} | The Obana Journal`,
    description: a.seo_description || a.summary || undefined,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title: a.seo_title || a.title,
      description: a.seo_description || a.summary || undefined,
      url,
      publishedTime: a.published_at,
      images: a.cover_image_url ? [a.cover_image_url] : [],
    },
  }
}

export default async function ArticlePage({ params }: Props) {
  const { countryCode, slug } = await params
  const data = await getArticle(slug)
  if (!data) notFound()
  const { article: a, related } = data
  const url = `${getBaseURL()}/${countryCode}/journal/${a.slug}`

  // Recommended products: only real, in-stock, buyable items the editor chose
  let products: { handle: string; title: string; thumbnail: string | null; price: number | null }[] = []
  if (a.product_handles.length) {
    const {
      response: { products: all },
    } = await getProductsList({
      pageParam: 1,
      queryParams: { limit: 100, fields: "*variants.calculated_price,+variants.inventory_quantity" },
      countryCode,
    })
    products = a.product_handles
      .map((h) => all.find((p) => p.handle === h))
      .filter((p): p is NonNullable<typeof p> => !!p && !isPackaging(p))
      .map((p) => ({ ...priceAndStock(p), handle: p.handle!, title: p.title!, thumbnail: p.thumbnail ?? null }))
      .filter((p) => p.inStock)
      .slice(0, 4)
  }

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: a.title,
      description: a.summary ?? undefined,
      image: a.cover_image_url ? [a.cover_image_url] : undefined,
      datePublished: a.published_at,
      dateModified: a.updated_at,
      ...(a.reviewed?.at ? { lastReviewed: a.reviewed.at } : {}),
      author: a.author ? { "@type": a.author.handle === "obana-team" ? "Organization" : "Person", name: a.author.name } : undefined,
      publisher: { "@type": "Organization", name: STORE_INFO.businessName },
      mainEntityOfPage: url,
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${getBaseURL()}/${countryCode}` },
        { "@type": "ListItem", position: 2, name: "The Obana Journal", item: `${getBaseURL()}/${countryCode}/journal` },
        ...(a.category
          ? [{ "@type": "ListItem", position: 3, name: a.category.name, item: `${getBaseURL()}/${countryCode}/journal/category/${a.category.handle}` }]
          : []),
        { "@type": "ListItem", position: a.category ? 4 : 3, name: a.title, item: url },
      ],
    },
  ]

  return (
    <div className="pb-20">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <article className="content-container">
        <nav aria-label="Breadcrumb" className="pt-2 text-sm text-[#636363]">
          <ol className="flex flex-wrap gap-1">
            <li><LocalizedClientLink href="/" className="hover:underline">Home</LocalizedClientLink> /</li>
            <li><LocalizedClientLink href="/journal" className="hover:underline">The Obana Journal</LocalizedClientLink>{a.category ? " /" : ""}</li>
            {a.category && (
              <li><LocalizedClientLink href={`/journal/category/${a.category.handle}`} className="hover:underline">{a.category.name}</LocalizedClientLink></li>
            )}
          </ol>
        </nav>

        <header className="mx-auto max-w-3xl pt-8 text-center">
          {a.category && <p className="text-sm font-semibold text-obana-pink-text">{a.category.name}</p>}
          <h1 className="mt-3 font-heading font-bold text-[32px] small:text-[48px] leading-tight text-[#101010]">{a.title}</h1>
          {a.summary && <p className="mt-4 text-lg text-[#636363]">{a.summary}</p>}
          <p className="mt-5 text-sm text-[#636363]">
            {a.author && (
              <>By <LocalizedClientLink href={`/journal/author/${a.author.handle}`} className="text-[#101010] underline-offset-4 hover:underline">{a.author.name}</LocalizedClientLink> · </>
            )}
            <time dateTime={a.published_at}>{formatDate(a.published_at)}</time> · {a.reading_minutes} min read
          </p>
          {a.reviewed?.at && (
            <p className="mt-2 text-sm text-[#636363]">
              Health information reviewed{a.reviewed.by ? ` by ${a.reviewed.by}` : ""} on {formatDate(a.reviewed.at)}
              {a.reviewed.next ? ` · Next review ${formatDate(a.reviewed.next)}` : ""}
            </p>
          )}
        </header>

        {a.cover_image_url && (
          <div className="relative mx-auto mt-10 aspect-[16/9] max-w-5xl overflow-hidden rounded-[24px] bg-grey-5">
            <Image src={a.cover_image_url} alt={a.cover_image_alt ?? ""} fill priority sizes="(max-width: 1024px) 100vw, 1024px" className="object-cover" />
          </div>
        )}

        <div
          className="journal-body mx-auto mt-10 max-w-[68ch] text-[17px] leading-[1.75] text-[#2b2b2b]"
          dangerouslySetInnerHTML={{ __html: renderMarkdown(a.body ?? "") }}
        />

        {a.sources.length > 0 && (
          <aside aria-labelledby="sources" className="mx-auto mt-10 max-w-[68ch] rounded-[20px] bg-white/70 p-6">
            <h2 id="sources" className="font-heading font-bold text-lg text-[#101010]">Sources and further reading</h2>
            <ul className="mt-3 flex flex-col gap-2 text-sm">
              {a.sources.map((s) => (
                <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer" className="text-obana-pink-text underline underline-offset-4">{s.title}</a></li>
              ))}
            </ul>
          </aside>
        )}

        <div className="mx-auto mt-10 max-w-[68ch]">
          <ShareLinks url={url} title={a.title} />
        </div>
      </article>

      {products.length > 0 && (
        <section aria-labelledby="might-help" className="content-container mt-16">
          <h2 id="might-help" className="font-heading font-bold text-2xl small:text-[28px] text-[#101010]">Things that might help</h2>
          <p className="mt-2 text-sm text-[#636363]">Chosen to go with this article. Only if they&apos;re right for you.</p>
          <ul className="mt-6 grid grid-cols-2 small:grid-cols-4 gap-5">
            {products.map((p) => (
              <li key={p.handle}>
                <LocalizedClientLink href={`/products/${p.handle}`} className="group block rounded-[20px] bg-white/70 overflow-hidden">
                  <div className="relative aspect-square bg-grey-5">
                    {p.thumbnail && <Image src={p.thumbnail} alt={p.title} fill sizes="(max-width: 1024px) 50vw, 300px" className="object-cover" />}
                  </div>
                  <div className="p-4 flex items-baseline justify-between gap-2">
                    <span className="font-product text-sm text-[#101010]">{p.title}</span>
                    {p.price != null && <span className="text-sm whitespace-nowrap">£{p.price.toFixed(2)}</span>}
                  </div>
                </LocalizedClientLink>
              </li>
            ))}
          </ul>
        </section>
      )}

      {related.length > 0 && (
        <section aria-labelledby="related" className="content-container mt-16">
          <h2 id="related" className="font-heading font-bold text-2xl small:text-[28px] text-[#101010]">You might also like</h2>
          <ul className="mt-6 grid grid-cols-1 small:grid-cols-3 gap-6">
            {related.map((r) => <li key={r.id}><ArticleCard article={r} /></li>)}
          </ul>
        </section>
      )}

      <div className="content-container mt-16">
        <NewsletterSignup source={`article:${a.slug}`} />
      </div>
    </div>
  )
}

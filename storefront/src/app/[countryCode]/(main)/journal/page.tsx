import { Metadata } from "next"
import { listArticles, listJournalCategories } from "@lib/data/journal"
import ArticleCard from "@modules/journal/components/article-card"
import NewsletterSignup from "@modules/journal/components/newsletter-signup"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

export const metadata: Metadata = {
  title: "The Obana Journal: Pregnancy, Postpartum & Thoughtful Gifting",
  description:
    "Kind, practical reading for pregnancy, the weeks after birth, caring for a new baby and choosing thoughtful gifts, from The Obana Company.",
}

export const revalidate = 60

export default async function JournalHome({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>
}) {
  const { q = "", category = "" } = await searchParams
  const query = q.trim().slice(0, 100)
  const filtering = !!query || !!category

  const [categories, featured, list] = await Promise.all([
    listJournalCategories(),
    filtering ? Promise.resolve({ articles: [] }) : listArticles({ featured: true, limit: 1 }),
    listArticles({ q: query, category, limit: 24 }),
  ])
  const hero = featured.articles[0]
  const rest = list.articles.filter((a) => a.id !== hero?.id)
  const activeCat = categories.find((c) => c.handle === category)

  return (
    <div className="content-container pb-20">
      <header className="pt-4 pb-8 max-w-3xl">
        <h1 className="font-heading font-bold text-[34px] small:text-[48px] leading-tight text-[#101010]">The Obana Journal</h1>
        <p className="mt-3 text-base small:text-lg text-[#636363]">
          Kind, practical reading for pregnancy, the weeks after birth, life with a new baby, and finding a gift that feels just right.
        </p>
      </header>

      {/* Search + category filter (works without JavaScript) */}
      <form role="search" action="" method="get" className="flex flex-col small:flex-row gap-3 max-w-2xl">
        <label htmlFor="journal-q" className="sr-only">Search the Journal</label>
        <input
          id="journal-q"
          name="q"
          type="search"
          defaultValue={query}
          placeholder="Search the Journal, e.g. hospital bag"
          className="h-12 small:flex-1 rounded-full border border-grey-20 bg-white px-5 text-base focus:outline-none focus:ring-2 focus:ring-obana-pink"
        />
        {category && <input type="hidden" name="category" value={category} />}
        <button type="submit" className="h-12 rounded-full bg-obana-pink px-7 text-sm font-semibold text-[#101010] hover:opacity-90">Search</button>
      </form>

      <nav aria-label="Journal categories" className="mt-6 flex flex-wrap gap-2">
        <LocalizedClientLink
          href="/journal"
          className={`rounded-full border px-4 py-2 text-sm ${!category ? "bg-obana-pink border-obana-pink text-[#101010]" : "border-grey-20 bg-white/70 text-[#101010] hover:border-obana-pink"}`}
        >
          All
        </LocalizedClientLink>
        {categories.map((c) => (
          <LocalizedClientLink
            key={c.id}
            href={`/journal?category=${c.handle}${query ? `&q=${encodeURIComponent(query)}` : ""}`}
            aria-current={category === c.handle ? "page" : undefined}
            className={`rounded-full border px-4 py-2 text-sm ${category === c.handle ? "bg-obana-pink border-obana-pink text-[#101010]" : "border-grey-20 bg-white/70 text-[#101010] hover:border-obana-pink"}`}
          >
            {c.name}
            {c.article_count > 0 && <span className="ml-1 opacity-70">({c.article_count})</span>}
          </LocalizedClientLink>
        ))}
      </nav>

      {hero && (
        <section aria-label="Featured article" className="mt-10">
          <ArticleCard article={hero} large />
        </section>
      )}

      <section aria-labelledby="latest" className="mt-12">
        <h2 id="latest" className="font-heading font-bold text-2xl small:text-[28px] text-[#101010]">
          {filtering
            ? `${list.count} ${list.count === 1 ? "article" : "articles"}${query ? ` for “${query}”` : ""}${activeCat ? ` in ${activeCat.name}` : ""}`
            : "Latest articles"}
        </h2>
        {rest.length === 0 && !hero ? (
          <div className="mt-6 rounded-[20px] bg-white/70 p-8">
            <p className="font-heading font-bold text-lg text-[#101010]">No articles found</p>
            <p className="mt-2 text-sm text-[#636363]">
              Try a different word, or <LocalizedClientLink href="/journal" className="text-obana-pink-text underline">see all articles</LocalizedClientLink>.
            </p>
          </div>
        ) : (
          <ul className="mt-6 grid grid-cols-1 small:grid-cols-2 medium:grid-cols-3 gap-6">
            {rest.map((a) => (
              <li key={a.id}><ArticleCard article={a} /></li>
            ))}
          </ul>
        )}
      </section>

      <div className="mt-16">
        <NewsletterSignup source="journal-home" />
      </div>
    </div>
  )
}

import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { listArticles } from "@lib/data/journal"
import ArticleCard from "../article-card"

/**
 * "From The Obana Journal" strip for shop pages. Shows nothing at all when
 * there are no relevant published articles, so pages never show an empty box.
 */
export default async function JournalSection({
  title = "From The Obana Journal",
  intro,
  shopCategory,
  product,
  author,
  category,
  limit = 3,
  fallbackToLatest = false,
}: {
  title?: string
  intro?: string
  shopCategory?: string
  product?: string
  author?: string
  category?: string
  limit?: number
  fallbackToLatest?: boolean
}) {
  let { articles } = await listArticles({ shop_category: shopCategory, product, author, category, limit })
  if (!articles.length && fallbackToLatest) articles = (await listArticles({ limit })).articles
  if (!articles.length) return null

  return (
    <section aria-labelledby="journal-strip" className="content-container py-16 small:py-20">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="journal-strip" className="font-heading font-bold text-[28px] small:text-[36px] leading-tight text-[#101010]">
            {title}
          </h2>
          {intro && <p className="mt-2 text-base text-[#636363] max-w-xl">{intro}</p>}
        </div>
        <LocalizedClientLink href="/journal" className="text-sm font-semibold text-obana-pink-text hover:underline underline-offset-4">
          Visit the Journal →
        </LocalizedClientLink>
      </div>
      <ul className="mt-8 grid grid-cols-1 small:grid-cols-3 gap-6">
        {articles.map((a) => (
          <li key={a.id}><ArticleCard article={a} /></li>
        ))}
      </ul>
    </section>
  )
}

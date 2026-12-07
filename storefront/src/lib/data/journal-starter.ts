import { sdk } from "@lib/config"
import type { HttpTypes } from "@medusajs/types"
import { cache } from "react"
import type { JournalArticle, JournalCategory } from "./journal"
import content from "./journal-starter.json"

/**
 * Starter Journal articles, shown only until the backend's Journal is set up
 * (see journal.ts). Same text as backend/src/scripts/journal-content.ts, and
 * only articles that need no health or founder approval. Once the backend
 * Journal is live, these three pieces (this file, the JSON and the checks in
 * journal.ts) can be deleted.
 *
 * To remove articles without a code change: Admin > Settings > Regions > the UK
 * region > Metadata, key "hide_journal_articles", value "all" or a
 * comma-separated list of article slugs. Takes effect within a few minutes.
 */
type StarterArticle = JournalArticle & { body: string; shop_category_handles: string[] }

const getVisibleArticles = cache(async () => {
  const all = content.articles as StarterArticle[]
  const country = (process.env.NEXT_PUBLIC_DEFAULT_REGION || "gb").toLowerCase()
  const setting = await sdk.client
    .fetch<{ regions: HttpTypes.StoreRegion[] }>("/store/regions", {
      next: { revalidate: 60, tags: ["journal"] },
    })
    .then(({ regions }) => {
      const region = regions.find((r) => r.countries?.some((c) => c.iso_2 === country))
      return String(region?.metadata?.hide_journal_articles ?? "")
    })
    .catch(() => "")
  const hidden = setting.toLowerCase().split(",").map((s) => s.trim())
  return hidden.includes("all") ? [] : all.filter((a) => !hidden.includes(a.slug))
})

const toPublic = ({ body, shop_category_handles, ...article }: StarterArticle): JournalArticle => article

export async function listStarterArticles(query: {
  q?: string
  category?: string
  shop_category?: string
  product?: string
  author?: string
  featured?: boolean
  exclude?: string
  limit?: number
  offset?: number
}) {
  const terms = (query.q ?? "").trim().toLowerCase().split(/\s+/).filter(Boolean)
  const list = (await getVisibleArticles()).filter((a) => {
    const text = `${a.title} ${a.summary ?? ""} ${a.tags.join(" ")} ${a.body}`.toLowerCase()
    return (
      (!query.category || a.category?.handle === query.category) &&
      (!query.shop_category || a.shop_category_handles.includes(query.shop_category)) &&
      (!query.product || a.product_handles.includes(query.product)) &&
      (!query.author || a.author?.handle === query.author) &&
      (!query.featured || a.featured) &&
      (!query.exclude || a.slug !== query.exclude) &&
      terms.every((t) => text.includes(t))
    )
  })
  const offset = query.offset ?? 0
  return {
    articles: list.slice(offset, offset + (query.limit ?? 12)).map(toPublic),
    count: list.length,
  }
}

export async function getStarterArticle(slug: string) {
  const articles = await getVisibleArticles()
  const found = articles.find((a) => a.slug === slug)
  if (!found) return null
  const related = articles
    .filter((a) => a.slug !== slug)
    .sort(
      (a, b) =>
        Number(b.category?.handle === found.category?.handle) -
        Number(a.category?.handle === found.category?.handle)
    )
    .slice(0, 3)
    .map(toPublic)
  return { article: { ...toPublic(found), body: found.body }, related }
}

export async function listStarterCategories(): Promise<JournalCategory[]> {
  const articles = await getVisibleArticles()
  return content.categories
    .map((c) => ({
      ...c,
      article_count: articles.filter((a) => a.category?.handle === c.handle).length,
    }))
    .filter((c) => c.article_count > 0)
}

export async function getStarterAuthor(handle: string) {
  const author = (await getVisibleArticles()).find((a) => a.author?.handle === handle)?.author
  if (!author) return null
  return { author, articles: (await listStarterArticles({ author: handle, limit: 50 })).articles }
}

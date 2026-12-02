import type { MetadataRoute } from "next"
import { getBaseURL } from "@lib/util/env"
import { listArticles, listJournalCategories, JournalArticle } from "@lib/data/journal"
import { getProductsList } from "@lib/data/products"
import { listCategories } from "@lib/data/categories"
import { isPackaging } from "@lib/util/product-kind"

export const revalidate = 3600

// Only published, live journal articles are returned by the store API, so
// drafts and scheduled posts never appear here.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const country = (process.env.NEXT_PUBLIC_DEFAULT_REGION || "gb").toLowerCase()
  const base = `${getBaseURL()}/${country}`
  const now = new Date()

  const staticPages = ["", "/grab-and-go", "/build-a-box", "/gift-finder", "/journal", "/about", "/store"].map((p) => ({
    url: `${base}${p}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: p === "" ? 1 : 0.8,
  }))

  const [productsRes, shopCats, journalCats] = await Promise.all([
    getProductsList({ pageParam: 1, queryParams: { limit: 100, fields: "handle,updated_at" }, countryCode: country }).catch(() => null),
    listCategories().catch(() => []),
    listJournalCategories(),
  ])

  const articles: JournalArticle[] = []
  for (let offset = 0; offset < 1000; offset += 50) {
    const { articles: page } = await listArticles({ limit: 50, offset })
    articles.push(...page)
    if (page.length < 50) break
  }

  return [
    ...staticPages,
    ...(productsRes?.response.products ?? [])
      .filter((p) => p.handle && !isPackaging(p))
      .map((p) => ({ url: `${base}/products/${p.handle}`, lastModified: p.updated_at ? new Date(p.updated_at) : now, priority: 0.7 })),
    ...(shopCats ?? [])
      .filter((c: any) => c.handle && !c.parent_category_id)
      .map((c: any) => ({ url: `${base}/categories/${c.handle}`, lastModified: now, priority: 0.7 })),
    ...articles.map((a) => ({ url: `${base}/journal/${a.slug}`, lastModified: new Date(a.updated_at || a.published_at), priority: 0.6 })),
    ...journalCats
      .filter((c) => c.article_count > 0)
      .map((c) => ({ url: `${base}/journal/category/${c.handle}`, lastModified: now, priority: 0.5 })),
  ]
}

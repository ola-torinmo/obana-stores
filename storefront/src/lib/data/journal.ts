import { sdk } from "@lib/config"
import { cache } from "react"
import {
  getStarterArticle,
  getStarterAuthor,
  listStarterArticles,
  listStarterCategories,
} from "./journal-starter"

export type JournalArticle = {
  id: string
  title: string
  slug: string
  summary: string | null
  cover_image_url: string | null
  cover_image_alt: string | null
  published_at: string
  updated_at: string
  featured: boolean
  seo_title: string | null
  seo_description: string | null
  tags: string[]
  product_handles: string[]
  sources: { title: string; url: string }[]
  reading_minutes: number
  reviewed: { by: string | null; at: string | null; next: string | null } | null
  category: { id: string; name: string; handle: string } | null
  author: { name: string; handle: string; role: string | null; avatar_url: string | null; bio: string | null } | null
  body?: string
}
export type JournalCategory = { id: string; name: string; handle: string; description: string | null; article_count: number }

// Articles change rarely; cache for a minute so scheduled posts appear promptly.
const opts: { next: { revalidate: number; tags: string[] } } = { next: { revalidate: 60, tags: ["journal"] } }

// Null until the backend's Journal is set up: an older backend has no Journal
// API, and a newly set up one has no categories yet. The starter articles are
// shown until then.
const getBackendCategories = cache(async () =>
  sdk.client
    .fetch<{ categories: JournalCategory[] }>("/store/journal/categories", opts)
    .then((r) => (r.categories.length ? r.categories : null))
    .catch(() => null)
)

export async function listArticles(query: {
  q?: string
  category?: string
  shop_category?: string
  product?: string
  author?: string
  featured?: boolean
  exclude?: string
  limit?: number
  offset?: number
} = {}) {
  if (!(await getBackendCategories())) return listStarterArticles(query)

  const params: Record<string, string> = {}
  for (const [k, v] of Object.entries(query)) if (v !== undefined && v !== "") params[k] = String(v)
  return sdk.client
    .fetch<{ articles: JournalArticle[]; count: number }>("/store/journal/articles", { query: params, ...opts })
    .catch(() => ({ articles: [] as JournalArticle[], count: 0 }))
}

export async function getArticle(slug: string) {
  if (!(await getBackendCategories())) return getStarterArticle(slug)

  return sdk.client
    .fetch<{ article: JournalArticle; related: JournalArticle[] }>(`/store/journal/articles/${encodeURIComponent(slug)}`, opts)
    .catch(() => null)
}

export async function listJournalCategories() {
  return (await getBackendCategories()) ?? listStarterCategories()
}

export async function getAuthor(handle: string) {
  if (!(await getBackendCategories())) return getStarterAuthor(handle)

  return sdk.client
    .fetch<{ author: NonNullable<JournalArticle["author"]>; articles: JournalArticle[] }>(
      `/store/journal/authors/${encodeURIComponent(handle)}`,
      opts
    )
    .catch(() => null)
}

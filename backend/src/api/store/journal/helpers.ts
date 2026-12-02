import type JournalModuleService from "../../../modules/journal/service"

/** Published and not scheduled for the future. */
export async function listLiveArticles(journal: JournalModuleService) {
  return journal.listJournalArticles(
    { status: "published", published_at: { $lte: new Date() } } as any,
    { relations: ["category", "author"], order: { published_at: "DESC" }, take: 500 }
  )
}

const words = (md: string) => (md.replace(/[#*_>`\[\]()!-]/g, " ").match(/\S+/g) ?? []).length

/** Public shape: no review workflow internals or demo flags. */
export function toPublic(a: any, { withBody = false } = {}) {
  const approvedHealth = a.review_type === "health" && a.review_status === "approved"
  return {
    id: a.id,
    title: a.title,
    slug: a.slug,
    summary: a.summary,
    cover_image_url: a.cover_image_url,
    cover_image_alt: a.cover_image_alt,
    published_at: a.published_at,
    updated_at: a.updated_at,
    featured: a.featured,
    seo_title: a.seo_title,
    seo_description: a.seo_description,
    tags: a.tags ?? [],
    product_handles: a.product_handles ?? [],
    sources: a.sources ?? [],
    reading_minutes: Math.max(1, Math.round(words(a.body ?? "") / 220)),
    reviewed: approvedHealth
      ? { by: a.reviewed_by ?? null, at: a.reviewed_at ?? null, next: a.next_review_at ?? null }
      : null,
    category: a.category
      ? { id: a.category.id, name: a.category.name, handle: a.category.handle }
      : null,
    author: a.author
      ? { name: a.author.name, handle: a.author.handle, role: a.author.role, avatar_url: a.author.avatar_url, bio: a.author.bio }
      : null,
    ...(withBody ? { body: a.body } : {}),
  }
}

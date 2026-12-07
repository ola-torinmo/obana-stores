import { ExecArgs } from "@medusajs/framework/types"
import { JOURNAL_MODULE } from "../modules/journal"
import type JournalModuleService from "../modules/journal/service"
import { ARTICLES, AUTHORS, CATEGORIES } from "./journal-content"

/**
 * Seeds The Obana Journal: 8 categories, 2 authors, 10 example articles.
 * Safe to re-run: matches by handle/slug and updates instead of duplicating.
 *
 *   npx medusa exec ./src/scripts/seed-journal.ts
 *
 * Note: re-running resets example articles' status/review fields to the
 * values in journal-content.ts. Don't re-run after real editing has started.
 */
export default async function seedJournal({ container }: ExecArgs) {
  await loadJournalContent(container, { overwrite: true })
}

/** With overwrite off, existing categories, authors and articles are not changed. */
export async function loadJournalContent(
  container: ExecArgs["container"],
  { overwrite }: { overwrite: boolean }
) {
  const logger = container.resolve("logger")
  const journal: JournalModuleService = container.resolve(JOURNAL_MODULE)

  const catIds: Record<string, string> = {}
  for (const c of CATEGORIES) {
    const [existing] = await journal.listJournalCategories({ handle: c.handle }, { take: 1 })
    const saved = !existing
      ? await journal.createJournalCategories(c as any)
      : overwrite
        ? await journal.updateJournalCategories({ id: existing.id, ...c } as any)
        : existing
    catIds[c.handle] = saved.id
  }
  logger.info(`Journal: ${CATEGORIES.length} categories ready`)

  const authorIds: Record<string, string> = {}
  for (const a of AUTHORS) {
    const [existing] = await journal.listJournalAuthors({ handle: a.handle }, { take: 1 })
    const saved = !existing
      ? await journal.createJournalAuthors(a)
      : overwrite
        ? await journal.updateJournalAuthors({ id: existing.id, ...a })
        : existing
    authorIds[a.handle] = saved.id
  }
  logger.info(`Journal: ${AUTHORS.length} authors ready`)

  // Stagger publish dates so "latest" ordering is meaningful
  const now = Date.now()
  let n = 0
  for (const a of ARTICLES) {
    const data = {
      title: a.title,
      slug: a.slug,
      summary: a.summary,
      body: a.body,
      cover_image_url: a.cover,
      cover_image_alt: a.cover_alt,
      status: a.status,
      published_at: a.status === "published" ? new Date(now - (n++ * 2 + 1) * 86400000) : null,
      featured: !!a.featured,
      seo_title: a.seo_title,
      seo_description: a.seo_description,
      tags: a.tags,
      product_handles: a.products,
      sources: a.sources ?? [],
      review_type: a.review_type,
      review_status: a.review_type === "none" ? "not_required" : "pending",
      is_demo: true,
      category_id: catIds[a.category],
      author_id: authorIds[a.author],
    } as any
    const [existing] = await journal.listJournalArticles({ slug: a.slug }, { take: 1 })
    if (existing && !overwrite) {
      logger.info(`Journal: kept existing ${a.slug}`)
      continue
    }
    if (existing) await journal.updateJournalArticles({ id: existing.id, ...data })
    else await journal.createJournalArticles(data)
    const words = a.body.split(/\s+/).length
    logger.info(`Journal: ${a.status.padEnd(9)} ${a.review_type.padEnd(7)} ~${words}w  ${a.slug}`)
  }
  logger.info(`Journal: ${ARTICLES.length} example articles ready`)
}

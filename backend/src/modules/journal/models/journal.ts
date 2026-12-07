import { model } from "@medusajs/framework/utils"

/**
 * The Obana Journal.
 *
 * Publishing rules (enforced in the API, not only the admin UI):
 * - Public routes only return status "published" with published_at <= now,
 *   so a future published_at is a scheduled post.
 * - Articles with review_type "health" or "founder" cannot be published until
 *   review_status is "approved" (qualified reviewer / Jummie respectively).
 * - is_demo marks example content created during the build.
 */
export const JournalCategory = model.define("journal_category", {
  id: model.id({ prefix: "jcat" }).primaryKey(),
  name: model.text(),
  handle: model.text().unique(),
  description: model.text().nullable(),
  // Shop category handles this journal category relates to (e.g. ["pregnancy"])
  shop_category_handles: model.json().nullable(),
  rank: model.number().default(0),
  articles: model.hasMany(() => JournalArticle, { mappedBy: "category" }),
})

export const JournalAuthor = model.define("journal_author", {
  id: model.id({ prefix: "jaut" }).primaryKey(),
  name: model.text(),
  handle: model.text().unique(),
  role: model.text().nullable(),
  bio: model.text().nullable(),
  avatar_url: model.text().nullable(),
  articles: model.hasMany(() => JournalArticle, { mappedBy: "author" }),
})

export const JournalArticle = model.define("journal_article", {
  id: model.id({ prefix: "jart" }).primaryKey(),
  title: model.text(),
  slug: model.text().unique(),
  summary: model.text().nullable(),
  body: model.text().default(""), // Markdown
  cover_image_url: model.text().nullable(),
  cover_image_alt: model.text().nullable(),

  status: model.enum(["draft", "published"]).default("draft"),
  published_at: model.dateTime().nullable(),
  featured: model.boolean().default(false),

  seo_title: model.text().nullable(),
  seo_description: model.text().nullable(),

  tags: model.json().nullable(), // string[]
  product_handles: model.json().nullable(), // string[] of shop product handles
  sources: model.json().nullable(), // { title: string; url: string }[]

  review_type: model.enum(["none", "health", "founder"]).default("none"),
  review_status: model.enum(["not_required", "pending", "approved"]).default("not_required"),
  reviewed_by: model.text().nullable(),
  reviewed_at: model.dateTime().nullable(),
  next_review_at: model.dateTime().nullable(),

  is_demo: model.boolean().default(false),

  category: model.belongsTo(() => JournalCategory, { mappedBy: "articles" }).nullable(),
  author: model.belongsTo(() => JournalAuthor, { mappedBy: "articles" }).nullable(),
})

export const JournalSubscriber = model.define("journal_subscriber", {
  id: model.id({ prefix: "jsub" }).primaryKey(),
  email: model.text().unique(),
  consented_at: model.dateTime(),
  source: model.text().nullable(),
  unsubscribed_at: model.dateTime().nullable(),
})

import { MedusaError } from "@medusajs/framework/utils"

/**
 * Small explicit validators for the Journal API (no extra dependencies).
 * Every admin/store write goes through these, so the database never receives
 * unexpected fields, oversized text or unsafe URLs.
 */

const bad = (msg: string) => new MedusaError(MedusaError.Types.INVALID_DATA, msg)

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const HANDLE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,}$/

export function str(v: unknown, field: string, { max = 500, required = false } = {}): string | null | undefined {
  if (v === undefined) {
    if (required) throw bad(`${field} is required`)
    return undefined
  }
  if (v === null || v === "") {
    if (required) throw bad(`${field} is required`)
    return null
  }
  if (typeof v !== "string") throw bad(`${field} must be text`)
  const t = v.trim()
  if (required && !t) throw bad(`${field} is required`)
  if (t.length > max) throw bad(`${field} must be at most ${max} characters`)
  return t
}

/** http(s) URLs or site-relative paths only: no javascript:, data: etc. */
export function url(v: unknown, field: string): string | null | undefined {
  const s = str(v, field, { max: 2000 })
  if (!s) return s
  if (s.startsWith("/") && !s.startsWith("//")) return s
  try {
    const u = new URL(s)
    if (u.protocol === "https:" || u.protocol === "http:") return s
  } catch {}
  throw bad(`${field} must be an http(s) URL`)
}

export function slug(v: unknown, field = "slug", required = false) {
  const s = str(v, field, { max: 120, required })
  if (s && !SLUG.test(s)) throw bad(`${field} may only contain lowercase letters, numbers and hyphens`)
  return s
}

export function bool(v: unknown, field: string): boolean | undefined {
  if (v === undefined) return undefined
  if (typeof v !== "boolean") throw bad(`${field} must be true or false`)
  return v
}

export function date(v: unknown, field: string): Date | null | undefined {
  if (v === undefined) return undefined
  if (v === null || v === "") return null
  const d = new Date(String(v))
  if (isNaN(d.getTime())) throw bad(`${field} must be a valid date`)
  return d
}

export function oneOf<T extends string>(v: unknown, field: string, allowed: readonly T[]): T | undefined {
  if (v === undefined) return undefined
  if (!allowed.includes(v as T)) throw bad(`${field} must be one of: ${allowed.join(", ")}`)
  return v as T
}

export function handles(v: unknown, field: string, max = 20): string[] | null | undefined {
  if (v === undefined) return undefined
  if (v === null) return null
  if (!Array.isArray(v) || v.length > max) throw bad(`${field} must be a list of at most ${max}`)
  return v.map((h, i) => {
    if (typeof h !== "string" || !HANDLE.test(h.trim()) || h.length > 120) throw bad(`${field}[${i}] is not a valid handle`)
    return h.trim()
  })
}

export function tags(v: unknown): string[] | null | undefined {
  if (v === undefined) return undefined
  if (v === null) return null
  if (!Array.isArray(v) || v.length > 20) throw bad("tags must be a list of at most 20")
  return v.map((t, i) => {
    const s = str(t, `tags[${i}]`, { max: 40, required: true })!
    return s
  })
}

export function sources(v: unknown): { title: string; url: string }[] | null | undefined {
  if (v === undefined) return undefined
  if (v === null) return null
  if (!Array.isArray(v) || v.length > 20) throw bad("sources must be a list of at most 20")
  return v.map((s, i) => ({
    title: str(s?.title, `sources[${i}].title`, { max: 200, required: true })!,
    url: url(s?.url, `sources[${i}].url`)!,
  }))
}

export function email(v: unknown) {
  const s = str(v, "email", { max: 320, required: true })!.toLowerCase()
  if (!EMAIL.test(s)) throw bad("Please enter a valid email address")
  return s
}

export const ARTICLE_STATUSES = ["draft", "published"] as const
export const REVIEW_TYPES = ["none", "health", "founder"] as const
export const REVIEW_STATUSES = ["not_required", "pending", "approved"] as const

/** Parses an admin create/update body into model fields. */
export function articleInput(body: any, { creating }: { creating: boolean }) {
  if (!body || typeof body !== "object") throw bad("Invalid request body")
  const out: Record<string, unknown> = {
    title: str(body.title, "title", { max: 200, required: creating }),
    slug: slug(body.slug, "slug", creating),
    summary: str(body.summary, "summary", { max: 600 }),
    body: str(body.body, "body", { max: 60000 }),
    cover_image_url: url(body.cover_image_url, "cover_image_url"),
    cover_image_alt: str(body.cover_image_alt, "cover_image_alt", { max: 300 }),
    status: oneOf(body.status, "status", ARTICLE_STATUSES),
    published_at: date(body.published_at, "published_at"),
    featured: bool(body.featured, "featured"),
    seo_title: str(body.seo_title, "seo_title", { max: 70 }),
    seo_description: str(body.seo_description, "seo_description", { max: 170 }),
    tags: tags(body.tags),
    product_handles: handles(body.product_handles, "product_handles"),
    sources: sources(body.sources),
    review_type: oneOf(body.review_type, "review_type", REVIEW_TYPES),
    review_status: oneOf(body.review_status, "review_status", REVIEW_STATUSES),
    reviewed_by: str(body.reviewed_by, "reviewed_by", { max: 200 }),
    reviewed_at: date(body.reviewed_at, "reviewed_at"),
    next_review_at: date(body.next_review_at, "next_review_at"),
    is_demo: bool(body.is_demo, "is_demo"),
    category_id: str(body.category_id, "category_id", { max: 100 }),
    author_id: str(body.author_id, "author_id", { max: 100 }),
  }
  for (const k of Object.keys(out)) if (out[k] === undefined) delete out[k]
  return out
}

/** Health and founder content can't go live until approved. */
export function assertPublishable(a: {
  status?: string
  review_type?: string
  review_status?: string
}) {
  if (a.status !== "published") return
  if (a.review_type && a.review_type !== "none" && a.review_status !== "approved") {
    throw bad(
      a.review_type === "health"
        ? "This article contains health information and needs approval from a qualified reviewer before it can be published."
        : "This article is written in Jummie's voice and needs her approval before it can be published."
    )
  }
}

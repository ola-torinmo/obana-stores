// Same-origin calls from the Medusa admin; the admin session cookie authenticates them.
export async function api<T = any>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`/admin${path}`, {
    credentials: "include",
    ...init,
    headers: { "Content-Type": "application/json", ...(init.headers ?? {}) },
  })
  const json = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(json?.message || `Request failed (${res.status})`)
  return json as T
}

/** Upload one image through Medusa's file module. Returns its public URL. */
export async function uploadImage(file: File): Promise<string> {
  const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"]
  if (!allowed.includes(file.type)) throw new Error("Please choose a JPG, PNG, WebP or GIF image.")
  if (file.size > 5 * 1024 * 1024) throw new Error("Images must be 5 MB or smaller.")
  const form = new FormData()
  form.append("files", file)
  const res = await fetch("/admin/uploads", { method: "POST", credentials: "include", body: form })
  const json = await res.json().catch(() => ({}))
  if (!res.ok || !json?.files?.[0]?.url) throw new Error(json?.message || "Upload failed")
  return json.files[0].url as string
}

export type Article = {
  id: string
  title: string
  slug: string
  summary: string | null
  body: string
  cover_image_url: string | null
  cover_image_alt: string | null
  status: "draft" | "published"
  published_at: string | null
  featured: boolean
  seo_title: string | null
  seo_description: string | null
  tags: string[] | null
  product_handles: string[] | null
  sources: { title: string; url: string }[] | null
  review_type: "none" | "health" | "founder"
  review_status: "not_required" | "pending" | "approved"
  reviewed_by: string | null
  reviewed_at: string | null
  next_review_at: string | null
  is_demo: boolean
  category_id: string | null
  author_id: string | null
  category?: { id: string; name: string } | null
  author?: { id: string; name: string } | null
  updated_at: string
}
export type Category = { id: string; name: string; handle: string; description: string | null; shop_category_handles: string[] | null; rank: number }
export type Author = { id: string; name: string; handle: string; role: string | null; bio: string | null; avatar_url: string | null }

export const slugify = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 100)

/** Public status as customers experience it. */
export function liveState(a: Pick<Article, "status" | "published_at">): "Draft" | "Scheduled" | "Published" {
  if (a.status !== "published") return "Draft"
  if (a.published_at && new Date(a.published_at).getTime() > Date.now()) return "Scheduled"
  return "Published"
}

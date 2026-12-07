import { ArrowUpTray } from "@medusajs/icons"
import {
  Badge,
  Button,
  Container,
  Heading,
  Input,
  Label,
  Switch,
  Text,
  Textarea,
  toast,
  usePrompt,
} from "@medusajs/ui"
import { useEffect, useMemo, useRef, useState } from "react"
import { api, Article, Author, Category, liveState, slugify, uploadImage } from "../../../lib/journal-api"
import { readingMinutes, renderMarkdown } from "../../../lib/markdown"

type Form = {
  title: string
  slug: string
  summary: string
  body: string
  cover_image_url: string
  cover_image_alt: string
  status: "draft" | "published"
  published_at: string // datetime-local value
  featured: boolean
  seo_title: string
  seo_description: string
  tags: string
  product_handles: string[]
  sources: { title: string; url: string }[]
  review_type: "none" | "health" | "founder"
  review_status: "not_required" | "pending" | "approved"
  reviewed_by: string
  reviewed_at: string
  next_review_at: string
  category_id: string
  author_id: string
  is_demo: boolean
}

const EMPTY: Form = {
  title: "", slug: "", summary: "", body: "", cover_image_url: "", cover_image_alt: "",
  status: "draft", published_at: "", featured: false, seo_title: "", seo_description: "",
  tags: "", product_handles: [], sources: [], review_type: "none", review_status: "not_required",
  reviewed_by: "", reviewed_at: "", next_review_at: "", category_id: "", author_id: "", is_demo: false,
}

const toLocal = (iso: string | null) => {
  if (!iso) return ""
  const d = new Date(iso)
  const pad = (n: number) => String(n).padStart(2, "0")
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}
const toDate = (iso: string | null) => (iso ? toLocal(iso).slice(0, 10) : "")
const fromForm = (f: Form) => ({
  title: f.title,
  slug: f.slug,
  summary: f.summary || null,
  body: f.body,
  cover_image_url: f.cover_image_url || null,
  cover_image_alt: f.cover_image_alt || null,
  status: f.status,
  published_at: f.published_at ? new Date(f.published_at).toISOString() : null,
  featured: f.featured,
  seo_title: f.seo_title || null,
  seo_description: f.seo_description || null,
  tags: f.tags.split(",").map((t) => t.trim()).filter(Boolean),
  product_handles: f.product_handles,
  sources: f.sources.filter((s) => s.title && s.url),
  review_type: f.review_type,
  review_status: f.review_type === "none" ? "not_required" : f.review_status === "not_required" ? "pending" : f.review_status,
  reviewed_by: f.reviewed_by || null,
  reviewed_at: f.reviewed_at ? new Date(f.reviewed_at).toISOString() : null,
  next_review_at: f.next_review_at ? new Date(f.next_review_at).toISOString() : null,
  category_id: f.category_id || null,
  author_id: f.author_id || null,
  is_demo: f.is_demo,
})

const field = "h-8 w-full rounded-md border border-ui-border-base bg-ui-bg-field px-2 text-sm"

const ArticleEditor = () => {
  const id = window.location.pathname.split("/").filter(Boolean).pop() ?? "new"
  const isNew = id === "new"
  const [form, setForm] = useState<Form>(EMPTY)
  const [loaded, setLoaded] = useState<Article | null>(null)
  const [categories, setCategories] = useState<Category[]>([])
  const [authors, setAuthors] = useState<Author[]>([])
  const [products, setProducts] = useState<{ handle: string; title: string }[]>([])
  const [productQ, setProductQ] = useState("")
  const [tab, setTab] = useState<"write" | "preview">("write")
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [slugTouched, setSlugTouched] = useState(!isNew)
  const bodyRef = useRef<HTMLTextAreaElement>(null)
  const prompt = usePrompt()

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => ({ ...f, [k]: v }))

  useEffect(() => {
    api<{ categories: Category[] }>("/journal/categories").then((r) => setCategories(r.categories)).catch(() => {})
    api<{ authors: Author[] }>("/journal/authors").then((r) => setAuthors(r.authors)).catch(() => {})
    api<{ products: { handle: string; title: string }[] }>("/products?limit=200&fields=handle,title")
      .then((r) => setProducts(r.products)).catch(() => {})
    if (!isNew) {
      api<{ article: Article }>(`/journal/articles/${id}`)
        .then(({ article: a }) => {
          setLoaded(a)
          setForm({
            title: a.title, slug: a.slug, summary: a.summary ?? "", body: a.body ?? "",
            cover_image_url: a.cover_image_url ?? "", cover_image_alt: a.cover_image_alt ?? "",
            status: a.status, published_at: toLocal(a.published_at), featured: a.featured,
            seo_title: a.seo_title ?? "", seo_description: a.seo_description ?? "",
            tags: (a.tags ?? []).join(", "), product_handles: a.product_handles ?? [], sources: a.sources ?? [],
            review_type: a.review_type, review_status: a.review_status, reviewed_by: a.reviewed_by ?? "",
            reviewed_at: toDate(a.reviewed_at), next_review_at: toDate(a.next_review_at),
            category_id: a.category_id ?? "", author_id: a.author_id ?? "", is_demo: a.is_demo,
          })
        })
        .catch((e) => toast.error(e.message))
    }
  }, [id, isNew])

  const needsApproval = form.review_type !== "none" && form.review_status !== "approved"
  const scheduled = form.status === "published" && form.published_at && new Date(form.published_at) > new Date()

  // Insert Markdown around the selection in the body
  const wrap = (before: string, after = "", placeholder = "") => {
    const el = bodyRef.current
    if (!el) return
    const { selectionStart: s, selectionEnd: e, value } = el
    const sel = value.slice(s, e) || placeholder
    const next = value.slice(0, s) + before + sel + after + value.slice(e)
    set("body", next)
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(s + before.length, s + before.length + sel.length) })
  }
  const linePrefix = (prefix: string) => {
    const el = bodyRef.current
    if (!el) return
    const { selectionStart: s, value } = el
    const lineStart = value.lastIndexOf("\n", s - 1) + 1
    set("body", value.slice(0, lineStart) + prefix + value.slice(lineStart))
    requestAnimationFrame(() => el.focus())
  }
  const addLink = () => {
    const url = window.prompt("Link address (https://… or /gb/…)")
    if (url) wrap("[", `](${url.trim()})`, "link text")
  }
  const onUpload = async (file: File | undefined, target: "cover" | "body") => {
    if (!file) return
    setUploading(true)
    try {
      const url = await uploadImage(file)
      if (target === "cover") set("cover_image_url", url)
      else wrap(`\n\n![${file.name.replace(/\.[^.]+$/, "")}](${url})\n\n`)
      toast.success("Image uploaded")
    } catch (e: any) { toast.error(e.message) } finally { setUploading(false) }
  }

  const save = async (statusOverride?: "draft" | "published") => {
    const next = { ...form, ...(statusOverride ? { status: statusOverride } : {}) }
    if (!next.title.trim()) return toast.error("Please add a title")
    if (!next.slug.trim()) return toast.error("Please add a URL slug")
    if (next.status === "published" && next.review_type !== "none" && next.review_status !== "approved") {
      return toast.error(next.review_type === "health"
        ? "Health content needs a qualified reviewer's approval before publishing. Record the approval below first."
        : "This article needs Jummie's approval before publishing.")
    }
    setSaving(true)
    try {
      const payload = fromForm(next)
      const res = isNew
        ? await api<{ article: Article }>("/journal/articles", { method: "POST", body: JSON.stringify(payload) })
        : await api<{ article: Article }>(`/journal/articles/${id}`, { method: "POST", body: JSON.stringify(payload) })
      toast.success(next.status === "published" ? (scheduled ? "Scheduled" : "Published") : "Saved as draft")
      if (isNew) window.location.href = `/app/journal/${res.article.id}`
      else { setForm(next); setLoaded(res.article) }
    } catch (e: any) { toast.error(e.message) } finally { setSaving(false) }
  }

  const remove = async () => {
    if (!(await prompt({ title: "Delete this article?", description: "This can't be undone.", confirmText: "Delete", cancelText: "Cancel" }))) return
    try { await api(`/journal/articles/${id}`, { method: "DELETE" }); window.location.href = "/app/journal" } catch (e: any) { toast.error(e.message) }
  }

  const filteredProducts = useMemo(() => {
    const q = productQ.toLowerCase()
    return products.filter((p) => !q || p.title.toLowerCase().includes(q) || p.handle.includes(q))
  }, [products, productQ])

  const state = loaded ? liveState(loaded) : "Draft"

  return (
    <div className="flex flex-col gap-y-4">
      <Container className="flex flex-wrap items-center justify-between gap-3 px-6 py-4">
        <div className="flex flex-col gap-1">
          <a href="/app/journal" className="text-ui-fg-subtle text-sm hover:underline">← All articles</a>
          <Heading level="h1">{isNew ? "New article" : form.title || "Untitled"}</Heading>
          <div className="flex flex-wrap gap-2">
            {!isNew && <Badge size="2xsmall" color={state === "Published" ? "green" : state === "Scheduled" ? "orange" : "grey"}>{state}</Badge>}
            {form.is_demo && <Badge size="2xsmall" color="purple">Example content created during the rebuild</Badge>}
            {needsApproval && <Badge size="2xsmall" color="orange">{form.review_type === "health" ? "Needs health review" : "Needs Jummie's approval"}</Badge>}
          </div>
        </div>
        <div className="flex gap-2">
          {!isNew && <Button variant="danger" size="small" onClick={remove}>Delete</Button>}
          {!isNew && loaded?.status === "published" && <Button variant="secondary" size="small" disabled={saving} onClick={() => save("draft")}>Unpublish</Button>}
          <Button variant="secondary" size="small" disabled={saving} onClick={() => save(form.status === "published" ? "published" : "draft")}>Save</Button>
          <Button size="small" disabled={saving || needsApproval} onClick={() => save("published")} title={needsApproval ? "Approval needed first" : undefined}>
            {scheduled ? "Schedule" : "Publish"}
          </Button>
        </div>
      </Container>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
        {/* Main */}
        <Container className="flex flex-col gap-4 px-6 py-4">
          <div>
            <Label htmlFor="title">Title</Label>
            <Input id="title" value={form.title} onChange={(e) => {
              const v = e.target.value
              setForm((f) => ({ ...f, title: v, slug: slugTouched ? f.slug : slugify(v) }))
            }} />
          </div>
          <div>
            <Label htmlFor="slug">URL</Label>
            <div className="flex items-center gap-2">
              <Text size="small" className="text-ui-fg-subtle whitespace-nowrap">/journal/</Text>
              <Input id="slug" value={form.slug} onChange={(e) => { setSlugTouched(true); set("slug", slugify(e.target.value)) }} />
            </div>
          </div>
          <div>
            <Label htmlFor="summary">Summary <span className="text-ui-fg-muted">(shown on cards, up to 600 characters)</span></Label>
            <Textarea id="summary" rows={3} maxLength={600} value={form.summary} onChange={(e) => set("summary", e.target.value)} />
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Label>Article</Label>
              <div className="flex gap-1">
                <Button size="small" variant={tab === "write" ? "primary" : "transparent"} onClick={() => setTab("write")}>Write</Button>
                <Button size="small" variant={tab === "preview" ? "primary" : "transparent"} onClick={() => setTab("preview")}>Preview</Button>
              </div>
            </div>
            {tab === "write" ? (
              <>
                <div className="flex flex-wrap gap-1" role="toolbar" aria-label="Formatting">
                  <Button size="small" variant="secondary" onClick={() => linePrefix("## ")}>Heading</Button>
                  <Button size="small" variant="secondary" onClick={() => linePrefix("### ")}>Subheading</Button>
                  <Button size="small" variant="secondary" onClick={() => wrap("**", "**", "bold text")}><b>B</b></Button>
                  <Button size="small" variant="secondary" onClick={() => wrap("*", "*", "italic text")}><i>I</i></Button>
                  <Button size="small" variant="secondary" onClick={() => linePrefix("- ")}>• List</Button>
                  <Button size="small" variant="secondary" onClick={() => linePrefix("1. ")}>1. List</Button>
                  <Button size="small" variant="secondary" onClick={() => linePrefix("> ")}>Quote</Button>
                  <Button size="small" variant="secondary" onClick={addLink}>Link</Button>
                  <label className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-ui-border-base px-2 text-sm">
                    <ArrowUpTray /> {uploading ? "Uploading…" : "Image"}
                    <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="sr-only" onChange={(e) => onUpload(e.target.files?.[0], "body")} />
                  </label>
                </div>
                <Textarea ref={bodyRef} rows={24} className="font-mono text-sm" value={form.body} onChange={(e) => set("body", e.target.value)} />
                <Text size="xsmall" className="text-ui-fg-muted">
                  {(form.body.match(/\S+/g) ?? []).length} words · about {readingMinutes(form.body)} min read
                </Text>
              </>
            ) : (
              <article
                className="journal-preview rounded-md border border-ui-border-base p-6 [&_h2]:mt-6 [&_h2]:text-xl [&_h2]:font-semibold [&_h3]:mt-4 [&_h3]:font-semibold [&_p]:my-3 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_blockquote]:border-l-4 [&_blockquote]:pl-4 [&_blockquote]:text-ui-fg-subtle [&_img]:rounded-md [&_a]:underline"
                dangerouslySetInnerHTML={{ __html: `<h1 style="font-size:1.6rem;font-weight:600">${form.title.replace(/[&<>"']/g, "")}</h1>` + renderMarkdown(form.body) }}
              />
            )}
          </div>
        </Container>

        {/* Sidebar */}
        <div className="flex flex-col gap-4">
          <Container className="flex flex-col gap-3 px-6 py-4">
            <Heading level="h3">Publishing</Heading>
            <div>
              <Label htmlFor="pub">Publish date and time</Label>
              <input id="pub" type="datetime-local" className={field} value={form.published_at} onChange={(e) => set("published_at", e.target.value)} />
              <Text size="xsmall" className="text-ui-fg-muted">Pick a future time to schedule. Leave empty to publish now.</Text>
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="feat">Feature on the Journal and homepage</Label>
              <Switch id="feat" checked={form.featured} onCheckedChange={(v) => set("featured", v)} />
            </div>
            <div>
              <Label htmlFor="cat">Category</Label>
              <select id="cat" className={field} value={form.category_id} onChange={(e) => set("category_id", e.target.value)}>
                <option value="">None</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <Label htmlFor="aut">Author</Label>
              <select id="aut" className={field} value={form.author_id} onChange={(e) => set("author_id", e.target.value)}>
                <option value="">None</option>
                {authors.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
              </select>
            </div>
            <div>
              <Label htmlFor="tags">Tags (comma separated)</Label>
              <Input id="tags" value={form.tags} onChange={(e) => set("tags", e.target.value)} />
            </div>
          </Container>

          <Container className="flex flex-col gap-3 px-6 py-4">
            <Heading level="h3">Cover image</Heading>
            {form.cover_image_url && <img src={form.cover_image_url} alt="" className="aspect-[16/9] w-full rounded-md object-cover" />}
            <label className="inline-flex w-fit cursor-pointer items-center gap-1 rounded-md border border-ui-border-base px-3 py-1 text-sm">
              <ArrowUpTray /> {uploading ? "Uploading…" : "Upload image"}
              <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="sr-only" onChange={(e) => onUpload(e.target.files?.[0], "cover")} />
            </label>
            <div>
              <Label htmlFor="curl">or image address</Label>
              <Input id="curl" value={form.cover_image_url} onChange={(e) => set("cover_image_url", e.target.value)} />
            </div>
            <div>
              <Label htmlFor="calt">Alternative text (describe the image)</Label>
              <Input id="calt" value={form.cover_image_alt} onChange={(e) => set("cover_image_alt", e.target.value)} />
            </div>
          </Container>

          <Container className="flex flex-col gap-3 px-6 py-4">
            <Heading level="h3">Recommended products</Heading>
            <Input type="search" placeholder="Search products" value={productQ} onChange={(e) => setProductQ(e.target.value)} />
            <div className="max-h-56 overflow-y-auto flex flex-col gap-1">
              {filteredProducts.map((p) => (
                <label key={p.handle} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={form.product_handles.includes(p.handle)} onChange={(e) =>
                    set("product_handles", e.target.checked ? [...form.product_handles, p.handle] : form.product_handles.filter((h) => h !== p.handle))} />
                  {p.title}
                </label>
              ))}
            </div>
          </Container>

          <Container className="flex flex-col gap-3 px-6 py-4">
            <Heading level="h3">Search engines</Heading>
            <div>
              <Label htmlFor="st">SEO title <span className="text-ui-fg-muted">({form.seo_title.length}/70)</span></Label>
              <Input id="st" maxLength={70} value={form.seo_title} onChange={(e) => set("seo_title", e.target.value)} />
            </div>
            <div>
              <Label htmlFor="sd">SEO description <span className="text-ui-fg-muted">({form.seo_description.length}/170)</span></Label>
              <Textarea id="sd" rows={3} maxLength={170} value={form.seo_description} onChange={(e) => set("seo_description", e.target.value)} />
            </div>
          </Container>

          <Container className="flex flex-col gap-3 px-6 py-4">
            <Heading level="h3">Review and approval</Heading>
            <div>
              <Label htmlFor="rt">This article needs</Label>
              <select id="rt" className={field} value={form.review_type} onChange={(e) => {
                const v = e.target.value as Form["review_type"]
                setForm((f) => ({ ...f, review_type: v, review_status: v === "none" ? "not_required" : "pending" }))
              }}>
                <option value="none">No special review</option>
                <option value="health">Health review by a qualified professional</option>
                <option value="founder">Jummie's approval (written in her voice)</option>
              </select>
            </div>
            {form.review_type !== "none" && (
              <>
                <div>
                  <Label htmlFor="rs">Approval</Label>
                  <select id="rs" className={field} value={form.review_status} onChange={(e) => set("review_status", e.target.value as Form["review_status"])}>
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                  </select>
                </div>
                <div><Label htmlFor="rb">Approved by (name and role)</Label><Input id="rb" value={form.reviewed_by} onChange={(e) => set("reviewed_by", e.target.value)} /></div>
                <div className="grid grid-cols-2 gap-2">
                  <div><Label htmlFor="ra">Reviewed on</Label><input id="ra" type="date" className={field} value={form.reviewed_at} onChange={(e) => set("reviewed_at", e.target.value)} /></div>
                  <div><Label htmlFor="rn">Next review</Label><input id="rn" type="date" className={field} value={form.next_review_at} onChange={(e) => set("next_review_at", e.target.value)} /></div>
                </div>
              </>
            )}
            <div className="flex flex-col gap-2">
              <Label>Sources</Label>
              {form.sources.map((s, i) => (
                <div key={i} className="flex flex-col gap-1 rounded-md border border-ui-border-base p-2">
                  <Input placeholder="Title (e.g. NHS: Postnatal depression)" value={s.title} onChange={(e) => set("sources", form.sources.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))} />
                  <Input placeholder="https://www.nhs.uk/…" value={s.url} onChange={(e) => set("sources", form.sources.map((x, j) => (j === i ? { ...x, url: e.target.value } : x)))} />
                  <Button size="small" variant="transparent" onClick={() => set("sources", form.sources.filter((_, j) => j !== i))}>Remove</Button>
                </div>
              ))}
              <Button size="small" variant="secondary" onClick={() => set("sources", [...form.sources, { title: "", url: "" }])}>Add source</Button>
            </div>
            {form.is_demo && (
              <div className="flex items-center justify-between">
                <Label htmlFor="demo">Mark as example content</Label>
                <Switch id="demo" checked={form.is_demo} onCheckedChange={(v) => set("is_demo", v)} />
              </div>
            )}
          </Container>
        </div>
      </div>
    </div>
  )
}

export default ArticleEditor

import { defineRouteConfig } from "@medusajs/admin-sdk"
import { BookOpen, Plus } from "@medusajs/icons"
import {
  Badge,
  Button,
  Container,
  Heading,
  Input,
  Label,
  Table,
  Tabs,
  Text,
  Textarea,
  toast,
  usePrompt,
} from "@medusajs/ui"
import { useCallback, useEffect, useState } from "react"
import { api, Article, Author, Category, liveState, slugify } from "../../lib/journal-api"

const STATE_COLOR = { Draft: "grey", Scheduled: "orange", Published: "green" } as const

function ReviewBadge({ a }: { a: Article }) {
  if (a.review_type === "none") return null
  const who = a.review_type === "health" ? "Health review" : "Jummie's approval"
  return (
    <Badge size="2xsmall" color={a.review_status === "approved" ? "green" : "orange"}>
      {who}: {a.review_status === "approved" ? "approved" : "pending"}
    </Badge>
  )
}

function ArticlesTab() {
  const [articles, setArticles] = useState<Article[]>([])
  const [q, setQ] = useState("")
  const [status, setStatus] = useState("")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const params = new URLSearchParams({ limit: "200" })
      if (q) params.set("q", q)
      if (status) params.set("status", status)
      const { articles } = await api<{ articles: Article[] }>(`/journal/articles?${params}`)
      setArticles(articles)
    } catch (e: any) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [q, status])

  useEffect(() => {
    const t = setTimeout(load, 250)
    return () => clearTimeout(t)
  }, [load])

  return (
    <div className="flex flex-col gap-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <div className="w-72">
          <Label size="xsmall" htmlFor="jq">Search</Label>
          <Input id="jq" type="search" placeholder="Title, summary or URL" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div>
          <Label size="xsmall" htmlFor="js">Status</Label>
          <select id="js" value={status} onChange={(e) => setStatus(e.target.value)} className="h-8 rounded-md border border-ui-border-base bg-ui-bg-field px-2 text-sm">
            <option value="">All</option>
            <option value="draft">Draft</option>
            <option value="published">Published or scheduled</option>
          </select>
        </div>
      </div>

      {error && <Text className="text-ui-fg-error">{error}</Text>}
      {loading ? (
        <Text className="text-ui-fg-subtle">Loading articles…</Text>
      ) : articles.length === 0 ? (
        <div className="py-10 text-center">
          <Text className="text-ui-fg-subtle">No articles match. Create your first one with “New article”.</Text>
        </div>
      ) : (
        <Table>
          <Table.Header>
            <Table.Row>
              <Table.HeaderCell>Title</Table.HeaderCell>
              <Table.HeaderCell>Category</Table.HeaderCell>
              <Table.HeaderCell>Status</Table.HeaderCell>
              <Table.HeaderCell>Publish date</Table.HeaderCell>
              <Table.HeaderCell>Updated</Table.HeaderCell>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {articles.map((a) => {
              const state = liveState(a)
              return (
                <Table.Row key={a.id} className="cursor-pointer" onClick={() => (window.location.href = `/app/journal/${a.id}`)}>
                  <Table.Cell>
                    <div className="flex flex-col gap-1 py-2">
                      <a href={`/app/journal/${a.id}`} className="txt-compact-small-plus text-ui-fg-base hover:underline">{a.title}</a>
                      <div className="flex flex-wrap gap-1">
                        {a.featured && <Badge size="2xsmall" color="blue">Featured</Badge>}
                        {a.is_demo && <Badge size="2xsmall" color="purple">Example content</Badge>}
                        <ReviewBadge a={a} />
                      </div>
                    </div>
                  </Table.Cell>
                  <Table.Cell>{a.category?.name ?? "—"}</Table.Cell>
                  <Table.Cell><Badge size="2xsmall" color={STATE_COLOR[state]}>{state}</Badge></Table.Cell>
                  <Table.Cell>{a.published_at ? new Date(a.published_at).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" }) : "—"}</Table.Cell>
                  <Table.Cell>{new Date(a.updated_at).toLocaleDateString("en-GB")}</Table.Cell>
                </Table.Row>
              )
            })}
          </Table.Body>
        </Table>
      )}
    </div>
  )
}

function CategoriesTab() {
  const [items, setItems] = useState<Category[]>([])
  const [form, setForm] = useState({ name: "", handle: "", description: "", shop: "" })
  const prompt = usePrompt()
  const load = () => api<{ categories: Category[] }>("/journal/categories").then((r) => setItems(r.categories)).catch((e) => toast.error(e.message))
  useEffect(() => { load() }, [])

  const create = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await api("/journal/categories", {
        method: "POST",
        body: JSON.stringify({
          name: form.name,
          handle: form.handle || slugify(form.name),
          description: form.description || null,
          shop_category_handles: form.shop.split(",").map((s) => s.trim()).filter(Boolean),
          rank: items.length,
        }),
      })
      setForm({ name: "", handle: "", description: "", shop: "" })
      toast.success("Category created")
      load()
    } catch (err: any) { toast.error(err.message) }
  }
  const remove = async (c: Category) => {
    if (!(await prompt({ title: `Delete “${c.name}”?`, description: "Only empty categories can be deleted.", confirmText: "Delete", cancelText: "Cancel" }))) return
    try { await api(`/journal/categories/${c.id}`, { method: "DELETE" }); toast.success("Category deleted"); load() } catch (err: any) { toast.error(err.message) }
  }

  return (
    <div className="flex flex-col gap-6">
      <Table>
        <Table.Header><Table.Row><Table.HeaderCell>Name</Table.HeaderCell><Table.HeaderCell>URL</Table.HeaderCell><Table.HeaderCell>Shown on shop pages</Table.HeaderCell><Table.HeaderCell /></Table.Row></Table.Header>
        <Table.Body>
          {items.map((c) => (
            <Table.Row key={c.id}>
              <Table.Cell>{c.name}</Table.Cell>
              <Table.Cell>/journal/category/{c.handle}</Table.Cell>
              <Table.Cell>{(c.shop_category_handles ?? []).join(", ") || "—"}</Table.Cell>
              <Table.Cell><Button size="small" variant="transparent" onClick={() => remove(c)}>Delete</Button></Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
      <form onSubmit={create} className="grid grid-cols-1 gap-3 md:grid-cols-4 items-end">
        <div><Label size="xsmall" htmlFor="cn">Name</Label><Input id="cn" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
        <div><Label size="xsmall" htmlFor="ch">URL handle (optional)</Label><Input id="ch" value={form.handle} placeholder={slugify(form.name)} onChange={(e) => setForm({ ...form, handle: e.target.value })} /></div>
        <div><Label size="xsmall" htmlFor="cs">Shop categories (e.g. pregnancy)</Label><Input id="cs" value={form.shop} onChange={(e) => setForm({ ...form, shop: e.target.value })} /></div>
        <Button type="submit" variant="secondary"><Plus /> Add category</Button>
        <div className="md:col-span-4"><Label size="xsmall" htmlFor="cd">Description</Label><Textarea id="cd" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
      </form>
    </div>
  )
}

function AuthorsTab() {
  const [items, setItems] = useState<Author[]>([])
  const [form, setForm] = useState({ name: "", role: "", bio: "" })
  const prompt = usePrompt()
  const load = () => api<{ authors: Author[] }>("/journal/authors").then((r) => setItems(r.authors)).catch((e) => toast.error(e.message))
  useEffect(() => { load() }, [])
  const create = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await api("/journal/authors", { method: "POST", body: JSON.stringify({ name: form.name, handle: slugify(form.name), role: form.role || null, bio: form.bio || null }) })
      setForm({ name: "", role: "", bio: "" }); toast.success("Author added"); load()
    } catch (err: any) { toast.error(err.message) }
  }
  const remove = async (a: Author) => {
    if (!(await prompt({ title: `Remove ${a.name}?`, description: "Authors with articles can't be removed.", confirmText: "Remove", cancelText: "Cancel" }))) return
    try { await api(`/journal/authors/${a.id}`, { method: "DELETE" }); toast.success("Author removed"); load() } catch (err: any) { toast.error(err.message) }
  }
  return (
    <div className="flex flex-col gap-6">
      <Table>
        <Table.Header><Table.Row><Table.HeaderCell>Name</Table.HeaderCell><Table.HeaderCell>Role</Table.HeaderCell><Table.HeaderCell>Bio</Table.HeaderCell><Table.HeaderCell /></Table.Row></Table.Header>
        <Table.Body>
          {items.map((a) => (
            <Table.Row key={a.id}>
              <Table.Cell>{a.name}</Table.Cell><Table.Cell>{a.role ?? "—"}</Table.Cell>
              <Table.Cell className="max-w-md truncate">{a.bio ?? "—"}</Table.Cell>
              <Table.Cell><Button size="small" variant="transparent" onClick={() => remove(a)}>Remove</Button></Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
      <form onSubmit={create} className="grid grid-cols-1 gap-3 md:grid-cols-3 items-end">
        <div><Label size="xsmall" htmlFor="an">Name</Label><Input id="an" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
        <div><Label size="xsmall" htmlFor="ar">Role</Label><Input id="ar" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} /></div>
        <Button type="submit" variant="secondary"><Plus /> Add author</Button>
        <div className="md:col-span-3"><Label size="xsmall" htmlFor="ab">Bio (only verified facts)</Label><Textarea id="ab" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} /></div>
      </form>
    </div>
  )
}

function SubscribersTab() {
  const [data, setData] = useState<{ subscribers: { id: string; email: string; consented_at: string; source: string | null }[]; count: number } | null>(null)
  useEffect(() => { api("/journal/subscribers?limit=500").then(setData).catch((e) => toast.error(e.message)) }, [])
  if (!data) return <Text className="text-ui-fg-subtle">Loading…</Text>
  return (
    <div className="flex flex-col gap-3">
      <Text className="text-ui-fg-subtle">{data.count} subscriber(s). Each signed up with explicit consent, recorded with the date and time.</Text>
      <Table>
        <Table.Header><Table.Row><Table.HeaderCell>Email</Table.HeaderCell><Table.HeaderCell>Consent given</Table.HeaderCell><Table.HeaderCell>Signed up from</Table.HeaderCell></Table.Row></Table.Header>
        <Table.Body>
          {data.subscribers.map((s) => (
            <Table.Row key={s.id}><Table.Cell>{s.email}</Table.Cell><Table.Cell>{new Date(s.consented_at).toLocaleString("en-GB")}</Table.Cell><Table.Cell>{s.source ?? "—"}</Table.Cell></Table.Row>
          ))}
        </Table.Body>
      </Table>
    </div>
  )
}

const JournalPage = () => (
  <Container className="divide-y p-0">
    <div className="flex items-center justify-between px-6 py-4">
      <div>
        <Heading level="h2">The Obana Journal</Heading>
        <Text className="text-ui-fg-subtle" size="small">Articles, categories, authors and newsletter sign-ups.</Text>
      </div>
      <Button size="small" onClick={() => (window.location.href = "/app/journal/new")}><Plus /> New article</Button>
    </div>
    <div className="px-6 py-4">
      <Tabs defaultValue="articles">
        <Tabs.List>
          <Tabs.Trigger value="articles">Articles</Tabs.Trigger>
          <Tabs.Trigger value="categories">Categories</Tabs.Trigger>
          <Tabs.Trigger value="authors">Authors</Tabs.Trigger>
          <Tabs.Trigger value="subscribers">Newsletter</Tabs.Trigger>
        </Tabs.List>
        <div className="pt-6">
          <Tabs.Content value="articles"><ArticlesTab /></Tabs.Content>
          <Tabs.Content value="categories"><CategoriesTab /></Tabs.Content>
          <Tabs.Content value="authors"><AuthorsTab /></Tabs.Content>
          <Tabs.Content value="subscribers"><SubscribersTab /></Tabs.Content>
        </div>
      </Tabs>
    </div>
  </Container>
)

export const config = defineRouteConfig({ label: "Journal", icon: BookOpen })

export default JournalPage

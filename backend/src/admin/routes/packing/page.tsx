import { defineRouteConfig } from "@medusajs/admin-sdk"
import { ArchiveBox } from "@medusajs/icons"
import { Badge, Button, Container, Heading, Input, Label, Select, Tabs, Text, toast } from "@medusajs/ui"
import { useCallback, useEffect, useState } from "react"
import { api } from "../../lib/journal-api"

// Packing page: built for a phone. Tap Packed when an order is boxed, then Posted
// (with the courier and tracking number) when it goes out. The customer's Track
// your order page updates straight away, and Posted emails them once.

type Item = { title: string; variant: string | null; quantity: number; thumbnail: string | null }
type Order = {
  id: string
  display_id: number
  created_at: string
  email: string
  total: number
  currency_code: string
  delivery: string | null
  name: string
  phone: string | null
  address: string
  items: Item[]
  stage: "to_pack" | "packed" | "posted"
  dispatch: { packed_at?: string; posted_at?: string; carrier?: string; tracking_number?: string; tracking_url?: string }
}

const money = (n: number, c: string) =>
  new Intl.NumberFormat("en-GB", { style: "currency", currency: (c || "gbp").toUpperCase() }).format(n)
const when = (iso?: string) =>
  iso
    ? new Date(iso).toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })
    : ""

function PostForm({ order, carriers, onDone, onCancel }: { order: Order; carriers: string[]; onDone: () => void; onCancel: () => void }) {
  const remembered = localStorage.getItem("obana-carrier")
  const [carrier, setCarrier] = useState(remembered && carriers.includes(remembered) ? remembered : carriers[0] || "")
  const [number, setNumber] = useState("")
  const [link, setLink] = useState("")
  const [busy, setBusy] = useState(false)
  const noTracking = carrier === "Hand delivered"

  const save = async () => {
    setBusy(true)
    try {
      const r = await api<{ emailed: boolean }>(`/dispatch/${order.id}`, {
        method: "POST",
        body: JSON.stringify({
          action: "posted",
          carrier,
          tracking_number: noTracking ? "" : number,
          tracking_url: noTracking ? "" : link,
        }),
      })
      localStorage.setItem("obana-carrier", carrier)
      toast.success(`Order #${order.display_id} marked posted`, {
        description: r.emailed ? "The customer has been emailed." : "No email sent (already sent, or email isn't set up).",
      })
      onDone()
    } catch (e: any) {
      toast.error(e.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mt-4 flex flex-col gap-y-3 rounded-lg border border-ui-border-base p-4">
      <div className="flex flex-col gap-y-1">
        <Label>Who is delivering it?</Label>
        <Select value={carrier} onValueChange={setCarrier}>
          <Select.Trigger><Select.Value /></Select.Trigger>
          <Select.Content>
            {carriers.map((c) => <Select.Item key={c} value={c}>{c}</Select.Item>)}
          </Select.Content>
        </Select>
      </div>
      {!noTracking && (
        <>
          <div className="flex flex-col gap-y-1">
            <Label>Tracking number (if there is one)</Label>
            <Input value={number} onChange={(e) => setNumber(e.target.value)} placeholder="e.g. TT123456785GB" autoCapitalize="characters" />
          </div>
          <div className="flex flex-col gap-y-1">
            <Label>Or paste the tracking link</Label>
            <Input value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://" inputMode="url" />
          </div>
        </>
      )}
      <div className="flex gap-x-2">
        <Button className="flex-1" size="large" onClick={save} isLoading={busy}>Mark posted and email customer</Button>
        <Button variant="secondary" size="large" onClick={onCancel}>Cancel</Button>
      </div>
    </div>
  )
}

function OrderCard({ order, carriers, reload }: { order: Order; carriers: string[]; reload: () => void }) {
  const [posting, setPosting] = useState(false)
  const [busy, setBusy] = useState(false)
  const count = order.items.reduce((n, i) => n + i.quantity, 0)

  const act = async (action: "packed" | "undo") => {
    setBusy(true)
    try {
      await api(`/dispatch/${order.id}`, { method: "POST", body: JSON.stringify({ action }) })
      toast.success(action === "packed" ? `Order #${order.display_id} packed` : `Order #${order.display_id} moved back`)
      reload()
    } catch (e: any) {
      toast.error(e.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Container className="p-4">
      <div className="flex items-start justify-between gap-x-3">
        <div>
          <Heading level="h2">#{order.display_id} · {order.name || order.email}</Heading>
          <Text size="small" className="text-ui-fg-subtle">
            {when(order.created_at)} · {money(order.total, order.currency_code)} · {count} item{count === 1 ? "" : "s"}
          </Text>
        </div>
        {order.stage === "posted" && <Badge color="green" size="small">Posted</Badge>}
        {order.stage === "packed" && <Badge color="orange" size="small">Packed</Badge>}
      </div>

      <ul className="mt-3 flex flex-col gap-y-2">
        {order.items.map((i, k) => (
          <li key={k} className="flex items-center gap-x-3">
            {i.thumbnail ? <img src={i.thumbnail} alt="" className="h-12 w-12 rounded object-cover" /> : <div className="h-12 w-12 rounded bg-ui-bg-subtle" />}
            <Text className="flex-1"><b>{i.quantity} ×</b> {i.title}{i.variant ? ` (${i.variant})` : ""}</Text>
          </li>
        ))}
      </ul>

      <Text size="small" className="mt-3 text-ui-fg-subtle">
        To: {order.address}{order.delivery ? ` · ${order.delivery}` : ""}{order.phone ? ` · ${order.phone}` : ""}
      </Text>

      {order.stage === "posted" && (
        <Text size="small" className="mt-2">
          Posted {when(order.dispatch.posted_at)} with {order.dispatch.carrier}
          {order.dispatch.tracking_number ? ` · ${order.dispatch.tracking_number}` : ""}
        </Text>
      )}

      {posting ? (
        <PostForm order={order} carriers={carriers} onCancel={() => setPosting(false)} onDone={() => { setPosting(false); reload() }} />
      ) : (
        <div className="mt-4 flex gap-x-2">
          {order.stage === "to_pack" && (
            <Button className="flex-1" size="large" onClick={() => act("packed")} isLoading={busy}>Packed</Button>
          )}
          {order.stage !== "posted" && (
            <Button className="flex-1" size="large" variant={order.stage === "packed" ? "primary" : "secondary"} onClick={() => setPosting(true)}>
              Posted
            </Button>
          )}
          {order.stage !== "to_pack" && (
            <Button variant="transparent" size="large" onClick={() => act("undo")} isLoading={busy}>Undo</Button>
          )}
        </div>
      )}
    </Container>
  )
}

const PackingPage = () => {
  const [orders, setOrders] = useState<Order[]>([])
  const [carriers, setCarriers] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setError(null)
    try {
      const r = await api<{ orders: Order[]; carriers: string[] }>("/dispatch")
      setOrders(r.orders)
      setCarriers(r.carriers)
    } catch (e: any) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
    const t = setInterval(load, 60_000) // new orders appear without refreshing
    return () => clearInterval(t)
  }, [load])

  const group = (s: Order["stage"]) => orders.filter((o) => o.stage === s)
  const list = (s: Order["stage"], empty: string) =>
    group(s).length ? (
      <div className="flex flex-col gap-y-3">
        {group(s).map((o) => <OrderCard key={o.id} order={o} carriers={carriers} reload={load} />)}
      </div>
    ) : (
      <Text className="py-8 text-center text-ui-fg-subtle">{empty}</Text>
    )

  return (
    <div className="flex flex-col gap-y-3">
      <div className="flex items-center justify-between">
        <Heading level="h1">Packing</Heading>
        <Button variant="secondary" size="small" onClick={load}>Refresh</Button>
      </div>
      {error && <Text className="text-ui-fg-error">{error}</Text>}
      {loading ? (
        <Text className="text-ui-fg-subtle">Loading orders…</Text>
      ) : (
        <Tabs defaultValue="to_pack">
          <Tabs.List>
            <Tabs.Trigger value="to_pack">To pack ({group("to_pack").length})</Tabs.Trigger>
            <Tabs.Trigger value="packed">To post ({group("packed").length})</Tabs.Trigger>
            <Tabs.Trigger value="posted">Posted</Tabs.Trigger>
          </Tabs.List>
          <div className="mt-3">
            <Tabs.Content value="to_pack">{list("to_pack", "Nothing to pack. New orders show up here.")}</Tabs.Content>
            <Tabs.Content value="packed">{list("packed", "Nothing waiting to be posted.")}</Tabs.Content>
            <Tabs.Content value="posted">{list("posted", "Nothing posted in the last 14 days.")}</Tabs.Content>
          </div>
        </Tabs>
      )}
    </div>
  )
}

export const config = defineRouteConfig({ label: "Packing", icon: ArchiveBox })

export default PackingPage

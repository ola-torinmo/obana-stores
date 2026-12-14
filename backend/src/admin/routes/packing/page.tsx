import { defineRouteConfig } from "@medusajs/admin-sdk"
import { ArchiveBox } from "@medusajs/icons"
import { Badge, Button, Container, Heading, Input, Label, Select, Tabs, Text, toast, usePrompt } from "@medusajs/ui"
import { useCallback, useEffect, useState } from "react"
import { api } from "../../lib/journal-api"
import { ResendShippedForm } from "../../lib/resend-shipped"
import { BookedLabel, BookLabelForm, Booking, P2GInfo, P2GSettingsPanel } from "../../lib/parcel2go-ui"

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
  before_packing_page: boolean
  dispatch: { packed_at?: string; posted_at?: string; carrier?: string; tracking_number?: string; tracking_url?: string; already_sent?: boolean; p2g?: Booking | null }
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
  const [lookup, setLookup] = useState<string | null>(null)
  const noTracking = carrier === "Hand delivered"

  // A Parcel2Go label: fill in its courier and tracking number. The number arrives about a minute
  // after booking, so keep asking every 10 seconds (for up to 5 minutes) until it's there
  useEffect(() => {
    if (!order.dispatch.p2g) return
    let stopped = false
    let timer: ReturnType<typeof setTimeout> | undefined
    let tries = 0
    let carrierSet = false
    const ask = () => {
      tries++
      api<{ tracking_number: string | null; carrier: string }>(`/parcel2go/${order.id}/tracking`)
        .then((r) => {
          if (stopped) return
          if (!carrierSet && carriers.includes(r.carrier)) { setCarrier(r.carrier); carrierSet = true }
          if (r.tracking_number) { setNumber((n) => n || r.tracking_number!); setLookup(null); return }
          if (tries < 30) {
            setLookup("Waiting for Parcel2Go to send the tracking number (usually about a minute). It will appear here by itself, or type it from the label.")
            timer = setTimeout(ask, 10_000)
          } else {
            setLookup("Parcel2Go hasn't sent the tracking number yet. Type it from the label, or close this and try again later.")
          }
        })
        .catch(() => { if (!stopped) setLookup(null) })
    }
    setLookup("Getting the tracking number from Parcel2Go…")
    ask()
    return () => { stopped = true; if (timer) clearTimeout(timer) }
  }, [order.id])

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
      {lookup && <Text size="small" className="text-ui-fg-subtle">{lookup}</Text>}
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

function OrderCard({ order, carriers, reload, onPacked, justPacked, p2g }: { order: Order; carriers: string[]; reload: () => void; onPacked?: (id: string) => void; justPacked?: boolean; p2g?: P2GInfo | null }) {
  const [posting, setPosting] = useState(false)
  const [booking, setBooking] = useState(false)
  const [resending, setResending] = useState(false)
  const [busy, setBusy] = useState(false)
  const prompt = usePrompt()
  const count = order.items.reduce((n, i) => n + i.quantity, 0)

  const alreadySent = async () => {
    const ok = await prompt({
      title: `Mark order #${order.display_id} as already sent?`,
      description: "Use this for an order you posted without the Packing page. It moves to Posted and the customer is not emailed.",
      confirmText: "Mark as already sent",
      cancelText: "Cancel",
    })
    if (ok) act("already_sent")
  }

  // With Parcel2Go on, Packed needs a booked label: booking it is what marks the order packed
  const needsLabel = !!p2g?.enabled && !order.dispatch.p2g
  const bookLabel = () => (p2g?.ready ? setBooking(true) : toast.error("Add your sender address in Parcel2Go settings (top of this page) first."))

  const act = async (action: "packed" | "undo" | "already_sent") => {
    setBusy(true)
    try {
      const r = await api<{ emailed?: boolean }>(`/dispatch/${order.id}`, { method: "POST", body: JSON.stringify({ action }) })
      toast.success(
        action === "packed"
          ? `Order #${order.display_id} packed`
          : action === "already_sent"
          ? `Order #${order.display_id} marked as already sent`
          : `Order #${order.display_id} moved back`,
        action === "already_sent"
          ? { description: "The customer was not emailed." }
          : action === "packed" && r?.emailed
          ? { description: "The customer has been emailed that it's packed." }
          : undefined
      )
      if (action === "packed") onPacked?.(order.id)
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
          <Heading level="h2">
            <a href={`/app/orders/${order.id}`} className="hover:underline" title={`Open order #${order.display_id}`}>
              #{order.display_id} · {order.name || order.email}
            </a>
          </Heading>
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

      <a href={`/app/orders/${order.id}`} className="mt-2 inline-block text-xs text-ui-fg-interactive underline">
        Open order #{order.display_id}
      </a>

      <Text size="small" className="mt-3 text-ui-fg-subtle">
        To: {order.address}{order.delivery ? ` · ${order.delivery}` : ""}{order.phone ? ` · ${order.phone}` : ""}
      </Text>

      {order.stage === "posted" && (
        <Text size="small" className="mt-2">
          {order.dispatch.already_sent
            ? "Marked as already sent (no tracking recorded, customer not emailed)"
            : <>Posted {when(order.dispatch.posted_at)} with {order.dispatch.carrier}{order.dispatch.tracking_number ? ` · ${order.dispatch.tracking_number}` : ""}</>}
        </Text>
      )}
      {order.stage === "posted" && order.email && (resending ? (
        <ResendShippedForm
          orderId={order.id}
          displayId={order.display_id}
          carriers={carriers}
          tracking={{ carrier: order.dispatch.carrier ?? null, tracking_number: order.dispatch.tracking_number ?? null, tracking_url: order.dispatch.tracking_url ?? null }}
          onCancel={() => setResending(false)}
          onSent={() => { setResending(false); reload() }}
        />
      ) : (
        <button type="button" onClick={() => setResending(true)} className="mt-2 text-xs text-ui-fg-subtle underline">
          {order.dispatch.already_sent ? 'Add tracking and send the "on its way" email' : 'Resend the "on its way" email'}
        </button>
      ))}

      {justPacked && order.stage === "packed" && !posting && (
        <Text size="small" className="mt-3 rounded-md bg-ui-tag-green-bg px-3 py-2 text-ui-tag-green-text">
          Packed ✓ It's now under To post. Post it now, or carry on packing.
        </Text>
      )}

      {order.dispatch.p2g && order.stage !== "posted" && p2g && (
        <BookedLabel orderId={order.id} booking={order.dispatch.p2g} label={p2g.label} />
      )}

      {booking && p2g ? (
        <BookLabelForm order={order} info={p2g} onCancel={() => setBooking(false)}
          onBooked={() => { setBooking(false); onPacked?.(order.id); reload() }} />
      ) : posting ? (
        <PostForm order={order} carriers={carriers} onCancel={() => setPosting(false)} onDone={() => { setPosting(false); reload() }} />
      ) : (
        <div className="mt-4 flex gap-x-2">
          {order.stage === "to_pack" && (needsLabel ? (
            <Button className="flex-1" size="large" onClick={bookLabel}>Book a label{p2g?.sandbox ? " (test)" : ""}</Button>
          ) : (
            <Button className="flex-1" size="large" onClick={() => act("packed")} isLoading={busy}>Packed</Button>
          ))}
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
      {!posting && !booking && p2g?.enabled && order.stage === "packed" && !order.dispatch.p2g && (
        <Button className="mt-2 w-full" variant="secondary" onClick={bookLabel}>
          Book a label{p2g.sandbox ? " (test)" : ""}
        </Button>
      )}
      {!posting && !booking && order.stage !== "posted" && (
        <button type="button" onClick={alreadySent} className="mt-3 text-xs text-ui-fg-subtle underline">
          Already sent this another way? Mark as sent without emailing
        </button>
      )}
    </Container>
  )
}

const PackingPage = () => {
  const [orders, setOrders] = useState<Order[]>([])
  const [carriers, setCarriers] = useState<string[]>([])
  const [p2g, setP2g] = useState<P2GInfo | null>(null)
  const [p2gSettings, setP2gSettings] = useState(false)
  const [olderUnsent, setOlderUnsent] = useState(0)
  const [startedAt, setStartedAt] = useState("")
  const [marking, setMarking] = useState(false)
  const prompt = usePrompt()
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState("to_pack")
  // Orders packed from the To pack tab stay there (with Posted… and Undo) until you switch tabs
  const [kept, setKept] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setError(null)
    try {
      const r = await api<{ orders: Order[]; carriers: string[]; older_unsent: number; packing_started_at: string; parcel2go?: P2GInfo }>("/dispatch")
      setOrders(r.orders)
      setCarriers(r.carriers)
      setP2g(r.parcel2go ?? null)
      setOlderUnsent(r.older_unsent)
      setStartedAt(r.packing_started_at)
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

  const startedDay = startedAt ? new Date(startedAt).toLocaleDateString("en-GB", { day: "numeric", month: "long" }) : ""

  const markOlder = async () => {
    try {
      const { count } = await api<{ count: number }>("/dispatch/already-sent", { method: "POST", body: JSON.stringify({}) })
      if (!count) return load()
      const ok = await prompt({
        title: `Mark ${count} older order${count === 1 ? "" : "s"} as already sent?`,
        description:
          count === 1
            ? `It was placed before ${startedDay}, before the Packing page existed. It moves to Posted with no tracking number, and the customer is not emailed. You can undo it on the order.`
            : `These were placed before ${startedDay}, before the Packing page existed. They move to Posted with no tracking number, and no customer is emailed. You can still undo any of them one by one.`,
        confirmText: `Mark ${count} as sent`,
        cancelText: "Cancel",
      })
      if (!ok) return
      setMarking(true)
      const r = await api<{ marked: number }>("/dispatch/already-sent", { method: "POST", body: JSON.stringify({ confirm: true }) })
      toast.success(`${r.marked} older order${r.marked === 1 ? "" : "s"} marked as already sent`, { description: "No customers were emailed." })
      load()
    } catch (e: any) {
      toast.error(e.message)
    } finally {
      setMarking(false)
    }
  }

  const group = (s: Order["stage"]) => orders.filter((o) => o.stage === s)
  const shown = (s: Order["stage"]) =>
    s === "to_pack" ? orders.filter((o) => o.stage === "to_pack" || (o.stage === "packed" && kept.includes(o.id))) : group(s)
  const list = (s: Order["stage"], empty: string) =>
    shown(s).length ? (
      <div className="flex flex-col gap-y-3">
        {shown(s).map((o) => (
          <OrderCard key={o.id} order={o} carriers={carriers} reload={load} p2g={p2g}
            justPacked={s === "to_pack" && o.stage === "packed"}
            onPacked={(id) => setKept((k) => (k.includes(id) ? k : [...k, id]))} />
        ))}
      </div>
    ) : (
      <Text className="py-8 text-center text-ui-fg-subtle">{empty}</Text>
    )

  return (
    <div className="flex flex-col gap-y-3">
      <div className="flex items-center justify-between">
        <Heading level="h1">Packing</Heading>
        <div className="flex gap-x-2">
          {p2g?.enabled && (
            <Button variant="secondary" size="small" onClick={() => setP2gSettings((v) => !v)}>Parcel2Go settings</Button>
          )}
          <Button variant="secondary" size="small" onClick={load}>Refresh</Button>
        </div>
      </div>
      {p2gSettings && <P2GSettingsPanel onClose={() => setP2gSettings(false)} onSaved={() => { setP2gSettings(false); load() }} />}
      {p2g?.enabled && !p2g.ready && !p2gSettings && (
        <Container className="flex items-center justify-between gap-x-3 p-4">
          <Text size="small">To book labels with Parcel2Go, add the address parcels are sent from.</Text>
          <Button size="small" variant="secondary" onClick={() => setP2gSettings(true)}>Add sender address</Button>
        </Container>
      )}
      {error && <Text className="text-ui-fg-error">{error}</Text>}
      {olderUnsent > 0 && (
        <Container className="flex flex-col gap-y-3 border border-ui-tag-orange-border bg-ui-tag-orange-bg p-4">
          <div>
            <Text weight="plus">
              {olderUnsent} older order{olderUnsent === 1 ? " is" : "s are"} still listed as not sent
            </Text>
            <Text size="small" className="text-ui-fg-subtle">
              {olderUnsent === 1 ? "It was" : "They were"} placed before {startedDay}, before this page existed. If {olderUnsent === 1 ? "it's" : "they've"} already been posted, mark {olderUnsent === 1 ? "it" : "them"} as sent so {olderUnsent === 1 ? "it leaves" : "they leave"} this list. Customers are not emailed.
            </Text>
          </div>
          <div>
            <Button variant="secondary" onClick={markOlder} isLoading={marking}>Mark older orders as already sent</Button>
          </div>
        </Container>
      )}
      {loading ? (
        <Text className="text-ui-fg-subtle">Loading orders…</Text>
      ) : (
        <Tabs value={tab} onValueChange={(v) => { setTab(v); setKept([]) }}>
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

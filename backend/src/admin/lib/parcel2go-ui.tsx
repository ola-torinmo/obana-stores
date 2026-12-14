import { Badge, Button, Container, Heading, Input, Label, Select, Text, toast, usePrompt } from "@medusajs/ui"
import { useEffect, useState } from "react"
import { api } from "./journal-api"

export type P2GInfo = { enabled: boolean; sandbox: boolean; ready: boolean; label: "A4" | "Label4X6"; presets: Preset[] }
export type Preset = { name: string; weight: number; length: number; width: number; height: number }
export type Booking = {
  order_id: string; service: string; service_name: string; courier: string; price: number; drop_off: boolean
  collection_date?: string | null; booked_at: string; sandbox: boolean; tracking_number?: string | null
}
type Quote = {
  service: string; name: string; courier: string; price: number; drop_off: boolean; delivery_type: string
  collection_date: string | null; estimated_delivery: string | null
}

const gbp = (n: number) => `£${n.toFixed(2)}`
const day = (iso?: string | null) => (iso ? new Date(iso).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }) : "")
export const labelUrl = (orderId: string, size: string) => `/admin/parcel2go/${orderId}/label?size=${size}`

/** Book a label: parcel size, then the prices, then book and pay from the Parcel2Go balance */
export function BookLabelForm({ order, info, onBooked, onCancel }: {
  order: { id: string; display_id: number; total: number }
  info: P2GInfo
  onBooked: (b: Booking) => void
  onCancel: () => void
}) {
  const remembered = localStorage.getItem("obana-box")
  const first = info.presets.find((p) => p.name === remembered) ?? info.presets[0]
  const [preset, setPreset] = useState(first?.name ?? "custom")
  const [parcel, setParcel] = useState({ weight: first?.weight ?? 1, length: first?.length ?? 30, width: first?.width ?? 20, height: first?.height ?? 10 })
  const [quotes, setQuotes] = useState<Quote[] | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [showAll, setShowAll] = useState(false)
  const prompt = usePrompt()

  const choose = (name: string) => {
    setPreset(name)
    setQuotes(null)
    const p = info.presets.find((x) => x.name === name)
    if (p) setParcel({ weight: p.weight, length: p.length, width: p.width, height: p.height })
  }
  const field = (k: keyof typeof parcel, label: string) => (
    <div className="flex flex-col gap-y-1">
      <Label size="small">{label}</Label>
      <Input type="number" inputMode="decimal" min={0} step="0.1" value={parcel[k]}
        onChange={(e) => { setParcel((p) => ({ ...p, [k]: Number(e.target.value) })); setPreset("custom"); setQuotes(null) }} />
    </div>
  )

  const getPrices = async () => {
    setBusy("quotes")
    try {
      const r = await api<{ quotes: Quote[] }>(`/parcel2go/${order.id}/quotes`, { method: "POST", body: JSON.stringify({ parcel }) })
      setQuotes(r.quotes)
      setShowAll(false)
      if (preset !== "custom") localStorage.setItem("obana-box", preset)
      if (!r.quotes.length) toast.error("No couriers can take this parcel. Check the size and weight.")
    } catch (e: any) {
      toast.error(e.message)
    } finally {
      setBusy(null)
    }
  }

  const book = async (q: Quote) => {
    const ok = await prompt({
      title: `Book ${q.courier} for ${gbp(q.price)}?`,
      description: `${q.name}. ${q.drop_off ? "You drop it at a shop or locker" : "The courier collects it"}${q.collection_date ? ` from ${day(q.collection_date)}` : ""}. ${gbp(q.price)} is paid from the Parcel2Go balance${info.sandbox ? " (test money: this is the sandbox)" : ""}, then the label opens to print.`,
      confirmText: `Book and pay ${gbp(q.price)}`,
      cancelText: "Cancel",
    })
    if (!ok) return
    setBusy(q.service)
    try {
      const r = await api<{ booking: Booking; emailed: boolean }>(`/parcel2go/${order.id}/book`, {
        method: "POST",
        body: JSON.stringify({ service: q.service, service_name: q.name, courier: q.courier, drop_off: q.drop_off, collection_date: q.collection_date, price: q.price, parcel }),
      })
      toast.success(`Label booked: ${q.courier}, ${gbp(r.booking.price)}`, {
        description: `Print it from the card.${r.emailed ? " The customer has been emailed that it's packed." : ""}`,
      })
      onBooked(r.booking)
    } catch (e: any) {
      toast.error(e.message)
    } finally {
      setBusy(null)
    }
  }

  const list = quotes ? (showAll ? quotes : quotes.slice(0, 6)) : []
  return (
    <div className="mt-4 flex flex-col gap-y-3 rounded-lg border border-ui-border-base p-4">
      <div className="flex items-center justify-between">
        <Text weight="plus">Book a label</Text>
        {info.sandbox && <Badge size="2xsmall" color="orange">Test mode</Badge>}
      </div>
      <div className="flex flex-col gap-y-1">
        <Label size="small">Box</Label>
        <Select value={preset} onValueChange={choose}>
          <Select.Trigger><Select.Value /></Select.Trigger>
          <Select.Content>
            {info.presets.map((p) => (
              <Select.Item key={p.name} value={p.name}>{p.name} ({p.length}×{p.width}×{p.height} cm, {p.weight} kg)</Select.Item>
            ))}
            <Select.Item value="custom">Other size</Select.Item>
          </Select.Content>
        </Select>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {field("weight", "Weight (kg)")}
        {field("length", "Length (cm)")}
        {field("width", "Width (cm)")}
        {field("height", "Height (cm)")}
      </div>
      {!quotes && (
        <div className="flex gap-x-2">
          <Button className="flex-1" onClick={getPrices} isLoading={busy === "quotes"}>Get prices</Button>
          <Button variant="secondary" onClick={onCancel}>Cancel</Button>
        </div>
      )}
      {quotes && (
        <>
          <ul className="flex flex-col divide-y rounded-md border border-ui-border-base">
            {list.map((q) => (
              <li key={q.service} className="flex items-center justify-between gap-x-3 p-3">
                <div className="min-w-0">
                  <Text size="small" weight="plus">{q.courier} · {gbp(q.price)}</Text>
                  <Text size="small" className="text-ui-fg-subtle">
                    {q.name}. {q.drop_off ? "Drop off" : "Collected"}{q.estimated_delivery ? `, arrives about ${day(q.estimated_delivery)}` : ""}
                  </Text>
                </div>
                <Button size="small" variant="secondary" onClick={() => book(q)} isLoading={busy === q.service} disabled={!!busy && busy !== q.service}>
                  Book
                </Button>
              </li>
            ))}
          </ul>
          <div className="flex items-center justify-between">
            {quotes.length > 6 ? (
              <button type="button" className="text-xs text-ui-fg-subtle underline" onClick={() => setShowAll((s) => !s)}>
                {showAll ? "Show the cheapest only" : `Show all ${quotes.length} options`}
              </button>
            ) : <span />}
            <div className="flex gap-x-2">
              <Button size="small" variant="secondary" onClick={() => setQuotes(null)}>Change size</Button>
              <Button size="small" variant="transparent" onClick={onCancel}>Cancel</Button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

/** A booked label on an order card: what was booked, and Print label */
export function BookedLabel({ orderId, booking, label }: { orderId: string; booking: Booking; label: "A4" | "Label4X6" }) {
  return (
    <div className="mt-3 flex flex-col gap-y-2 rounded-md bg-ui-bg-subtle px-3 py-2">
      <div className="flex items-center gap-x-2">
        <Text size="small" weight="plus">Label booked: {booking.courier} · {gbp(booking.price)}</Text>
        {booking.sandbox && <Badge size="2xsmall" color="orange">Test label</Badge>}
      </div>
      <Text size="small" className="text-ui-fg-subtle">
        {booking.service_name}. {booking.drop_off ? "Drop it off" : "The courier collects it"}{booking.collection_date ? ` from ${day(booking.collection_date)}` : ""}.
        {booking.sandbox ? " Test label: don't post a parcel with it." : ""}
      </Text>
      <div className="flex flex-wrap gap-2">
        <Button size="small" asChild>
          <a href={labelUrl(orderId, label)} target="_blank" rel="noreferrer">Print label</a>
        </Button>
        <a href={labelUrl(orderId, label === "A4" ? "Label4X6" : "A4")} target="_blank" rel="noreferrer" className="self-center text-xs text-ui-fg-subtle underline">
          {label === "A4" ? "4×6 label instead" : "A4 instead"}
        </a>
      </div>
    </div>
  )
}

type Settings = {
  sender: { name: string; company?: string; email: string; phone: string; line1: string; line2?: string; town: string; county?: string; postcode: string }
  presets: Preset[]
  label: "A4" | "Label4X6"
  contents: string
}

/** Parcel2Go settings: where parcels are sent from, box sizes and label size */
export function P2GSettingsPanel({ onSaved, onClose }: { onSaved: () => void; onClose: () => void }) {
  const [s, setS] = useState<Settings | null>(null)
  const [sandbox, setSandbox] = useState(true)
  const [saving, setSaving] = useState(false)
  useEffect(() => {
    api<{ settings: Settings; sandbox: boolean }>("/parcel2go/settings").then((r) => { setS(r.settings); setSandbox(r.sandbox) }).catch((e) => toast.error(e.message))
  }, [])
  if (!s) return <Container><Text size="small" className="text-ui-fg-subtle">Loading…</Text></Container>

  const sender = (k: keyof Settings["sender"], label: string, opts: { type?: string; optional?: boolean } = {}) => (
    <div className="flex flex-col gap-y-1">
      <Label size="small">{label}{opts.optional ? " (optional)" : ""}</Label>
      <Input type={opts.type ?? "text"} value={(s.sender as any)[k] ?? ""} onChange={(e) => setS({ ...s, sender: { ...s.sender, [k]: e.target.value } })} />
    </div>
  )
  const setPreset = (i: number, k: keyof Preset, v: string) =>
    setS({ ...s, presets: s.presets.map((p, j) => (j === i ? { ...p, [k]: k === "name" ? v : Number(v) } : p)) })

  const save = async () => {
    setSaving(true)
    try {
      const r = await api<{ missing: string[] }>("/parcel2go/settings", { method: "POST", body: JSON.stringify({ settings: s }) })
      toast.success("Parcel2Go settings saved", r.missing.length ? { description: `Still needed to book labels: ${r.missing.join(", ")}` } : undefined)
      onSaved()
    } catch (e: any) {
      toast.error(e.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Container className="flex flex-col gap-y-4 p-4">
      <div className="flex items-center justify-between">
        <Heading level="h2">Parcel2Go settings</Heading>
        {sandbox && <Badge size="2xsmall" color="orange">Test mode</Badge>}
      </div>
      <div className="flex flex-col gap-y-2">
        <Text size="small" weight="plus">Sent from</Text>
        <Text size="small" className="text-ui-fg-subtle">Printed on every label as the sender, and where couriers collect from.</Text>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {sender("name", "Contact name")}
          {sender("company", "Business name", { optional: true })}
          {sender("email", "Email", { type: "email" })}
          {sender("phone", "Phone", { type: "tel" })}
          {sender("line1", "Address line 1")}
          {sender("line2", "Address line 2", { optional: true })}
          {sender("town", "Town")}
          {sender("county", "County", { optional: true })}
          {sender("postcode", "Postcode")}
        </div>
      </div>
      <div className="flex flex-col gap-y-2">
        <Text size="small" weight="plus">Box sizes</Text>
        {s.presets.map((p, i) => (
          <div key={i} className="grid grid-cols-[1.6fr_repeat(4,1fr)_auto] items-end gap-2">
            <div className="flex flex-col gap-y-1"><Label size="small">Name</Label><Input value={p.name} onChange={(e) => setPreset(i, "name", e.target.value)} /></div>
            <div className="flex flex-col gap-y-1"><Label size="small">kg</Label><Input type="number" inputMode="decimal" value={p.weight} onChange={(e) => setPreset(i, "weight", e.target.value)} /></div>
            <div className="flex flex-col gap-y-1"><Label size="small">L cm</Label><Input type="number" inputMode="decimal" value={p.length} onChange={(e) => setPreset(i, "length", e.target.value)} /></div>
            <div className="flex flex-col gap-y-1"><Label size="small">W cm</Label><Input type="number" inputMode="decimal" value={p.width} onChange={(e) => setPreset(i, "width", e.target.value)} /></div>
            <div className="flex flex-col gap-y-1"><Label size="small">H cm</Label><Input type="number" inputMode="decimal" value={p.height} onChange={(e) => setPreset(i, "height", e.target.value)} /></div>
            <Button size="small" variant="transparent" onClick={() => setS({ ...s, presets: s.presets.filter((_, j) => j !== i) })} disabled={s.presets.length <= 1}>Remove</Button>
          </div>
        ))}
        <div>
          <Button size="small" variant="secondary" onClick={() => setS({ ...s, presets: [...s.presets, { name: "New box", weight: 1, length: 30, width: 20, height: 10 }] })}>Add a box size</Button>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <div className="flex flex-col gap-y-1">
          <Label size="small">Label size</Label>
          <Select value={s.label} onValueChange={(v) => setS({ ...s, label: v as Settings["label"] })}>
            <Select.Trigger><Select.Value /></Select.Trigger>
            <Select.Content>
              <Select.Item value="A4">A4 paper</Select.Item>
              <Select.Item value="Label4X6">4×6 label printer</Select.Item>
            </Select.Content>
          </Select>
        </div>
        <div className="flex flex-col gap-y-1">
          <Label size="small">What's in the parcels</Label>
          <Input value={s.contents} onChange={(e) => setS({ ...s, contents: e.target.value })} placeholder="Gifts" />
        </div>
      </div>
      <div className="flex gap-x-2">
        <Button onClick={save} isLoading={saving}>Save settings</Button>
        <Button variant="secondary" onClick={onClose}>Close</Button>
      </div>
    </Container>
  )
}

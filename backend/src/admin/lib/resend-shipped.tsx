import { Button, Input, Label, Select, Text, toast } from "@medusajs/ui"
import { useState } from "react"
import { api } from "./journal-api"

export type Tracking = { carrier: string | null; tracking_number: string | null; tracking_url: string | null }
type Sent = { to: string; history: any[]; tracking: Tracking }

/**
 * Resend "on its way": shows the courier and tracking number already saved, so they can be
 * checked or corrected before it goes. A corrected number is saved on the order too.
 */
export function ResendShippedForm({ orderId, displayId, to, carriers, tracking, onSent, onCancel, posted = true }: {
  orderId: string
  /** Not posted yet: sending marks it Posted (with this tracking) and emails the customer */
  posted?: boolean
  displayId: number
  /** Another address to send to; leave out for the customer's own */
  to?: string
  carriers: string[]
  tracking: Tracking
  onSent: (r: Sent) => void
  onCancel: () => void
}) {
  const remembered = typeof localStorage !== "undefined" ? localStorage.getItem("obana-carrier") : null
  const [carrier, setCarrier] = useState(
    tracking.carrier && carriers.includes(tracking.carrier) ? tracking.carrier : remembered && carriers.includes(remembered) ? remembered : carriers[0] || ""
  )
  const [number, setNumber] = useState(tracking.tracking_number ?? "")
  const [link, setLink] = useState(tracking.tracking_url ?? "")
  const [busy, setBusy] = useState(false)
  const noTracking = carrier === "Hand delivered"
  const changed =
    carrier !== (tracking.carrier ?? "") ||
    (noTracking ? "" : number.replace(/\s+/g, "")) !== (tracking.tracking_number ?? "") ||
    (noTracking ? "" : link.trim()) !== (tracking.tracking_url ?? "")

  const send = async () => {
    setBusy(true)
    try {
      if (!posted) {
        const p = await api<{ emailed: boolean; dispatch: any }>(`/dispatch/${orderId}`, {
          method: "POST",
          body: JSON.stringify({ action: "posted", carrier, tracking_number: noTracking ? "" : number, tracking_url: noTracking ? "" : link }),
        })
        localStorage.setItem("obana-carrier", carrier)
        toast.success(`Order #${displayId} marked posted`, {
          description: p.emailed ? `The customer has been emailed${p.dispatch?.tracking_number ? `, with tracking ${p.dispatch.tracking_number}` : ""}.` : "No email sent (already sent, or email isn't set up).",
        })
        onSent({ to: "", history: [], tracking: { carrier: p.dispatch?.carrier ?? null, tracking_number: p.dispatch?.tracking_number ?? null, tracking_url: p.dispatch?.tracking_url ?? null } })
        return
      }
      const r = await api<Sent>(`/dispatch/${orderId}/resend`, {
        method: "POST",
        body: JSON.stringify({
          email: "shipped",
          to: to || undefined,
          carrier,
          tracking_number: noTracking ? "" : number,
          tracking_url: noTracking ? "" : link,
        }),
      })
      const n = r.tracking.tracking_number
      toast.success(`"On its way" email sent`, {
        description: `To ${r.to}${n ? `, with tracking ${n}` : ""}${changed ? ". The new tracking is saved on the order." : ""}`,
      })
      onSent(r)
    } catch (e: any) {
      toast.error(e.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mt-3 flex flex-col gap-y-3 rounded-lg border border-ui-border-base p-4">
      <Text size="small" className="text-ui-fg-subtle">
        {posted
          ? <>Check the tracking before order #{displayId}'s "on its way" email goes{to ? ` to ${to}` : ""}. Change it here if it was wrong.</>
          : <>Order #{displayId} isn't marked posted yet. Add the tracking: sending marks it Posted and emails the customer.</>}
      </Text>
      <div className="flex flex-col gap-y-1">
        <Label size="small">Who is delivering it?</Label>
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
            <Label size="small">Tracking number</Label>
            <Input value={number} onChange={(e) => setNumber(e.target.value)} placeholder="e.g. TT123456785GB" autoCapitalize="characters" />
          </div>
          <div className="flex flex-col gap-y-1">
            <Label size="small">Or paste the tracking link</Label>
            <Input value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://" inputMode="url" />
          </div>
        </>
      )}
      <div className="flex gap-x-2">
        <Button className="flex-1" onClick={send} isLoading={busy}>{!posted ? "Mark posted and email customer" : changed ? "Save and send" : "Send it"}</Button>
        <Button variant="secondary" onClick={onCancel}>Cancel</Button>
      </div>
    </div>
  )
}

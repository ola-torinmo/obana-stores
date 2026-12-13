import { defineWidgetConfig } from "@medusajs/admin-sdk"
import { Button, Container, Heading, Input, Label, Text, toast, usePrompt } from "@medusajs/ui"
import { useCallback, useEffect, useState } from "react"
import { api } from "../lib/journal-api"

type Kind = "receipt" | "shipped"
type Info = {
  email: string | null
  sending: boolean
  can: Record<Kind, boolean>
  posted: boolean
  already_sent: boolean
  history: { email: Kind; to: string; at: string }[]
}

const NAME: Record<Kind, string> = { receipt: "Receipt", shipped: "On its way" }
const WHAT: Record<Kind, string> = {
  receipt: "What they bought, the total and the delivery address.",
  shipped: "The courier and tracking number from the Packing page.",
}
const when = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })

/** "Customer emails" box on each order page: resend the receipt or the "on its way" email. */
const OrderEmailsWidget = ({ data: order }: { data: { id: string; display_id: number; email?: string | null } }) => {
  const [info, setInfo] = useState<Info | null>(null)
  const [busy, setBusy] = useState<Kind | null>(null)
  const [other, setOther] = useState(false)
  const [to, setTo] = useState("")
  const prompt = usePrompt()

  const load = useCallback(() => {
    api<Info>(`/dispatch/${order.id}/resend`).then(setInfo).catch((e) => toast.error(e.message))
  }, [order.id])
  useEffect(load, [load])

  const resend = async (kind: Kind) => {
    const address = other && to.trim() ? to.trim() : info?.email
    if (!address) return toast.error("Type an email address to send it to.")
    const ok = await prompt({
      title: `Resend the ${NAME[kind].toLowerCase()} email?`,
      description: `Order #${order.display_id}'s ${NAME[kind].toLowerCase()} email will be sent again to ${address}.${
        kind === "shipped" && info?.already_sent ? " This order was marked as sent without tracking, so the email won't have a tracking number." : ""
      }`,
      confirmText: "Send it",
      cancelText: "Cancel",
    })
    if (!ok) return
    setBusy(kind)
    try {
      const r = await api<{ to: string; history: Info["history"] }>(`/dispatch/${order.id}/resend`, {
        method: "POST",
        body: JSON.stringify({ email: kind, to: other ? to.trim() : undefined }),
      })
      toast.success(`${NAME[kind]} email sent`, { description: `To ${r.to}` })
      setInfo((i) => (i ? { ...i, history: r.history } : i))
    } catch (e: any) {
      toast.error(e.message)
    } finally {
      setBusy(null)
    }
  }

  return (
    <Container className="divide-y p-0">
      <div className="px-6 py-4">
        <Heading level="h2">Customer emails</Heading>
        <Text size="small" className="text-ui-fg-subtle">
          Send an email again if the customer can't find it{info?.email ? ` (${info.email})` : ""}.
        </Text>
      </div>

      {!info ? (
        <Text size="small" className="px-6 py-4 text-ui-fg-subtle">Loading…</Text>
      ) : (
        <>
          {!info.sending && (
            <Text size="small" className="px-6 py-3 text-ui-fg-error">Email sending isn't set up, so nothing can be sent.</Text>
          )}
          {(["receipt", "shipped"] as Kind[]).map((k) => (
            <div key={k} className="flex items-center justify-between gap-x-3 px-6 py-3">
              <div>
                <Text size="small" weight="plus">{NAME[k]}</Text>
                <Text size="small" className="text-ui-fg-subtle">
                  {k === "shipped" && !info.posted ? "Not posted yet. Mark it Posted on the Packing page first." : WHAT[k]}
                </Text>
              </div>
              <Button size="small" variant="secondary" disabled={!info.sending || (k === "shipped" && !info.posted) || (!info.email && !(other && to.trim()))}
                isLoading={busy === k} onClick={() => resend(k)}>
                Resend
              </Button>
            </div>
          ))}

          <div className="px-6 py-3">
            {other ? (
              <div className="flex flex-col gap-y-2">
                <Label size="small" htmlFor="resend-to">Send to this address instead</Label>
                <Input id="resend-to" type="email" size="small" placeholder="name@example.com" value={to} onChange={(e) => setTo(e.target.value)} />
                <button type="button" className="self-start text-xs text-ui-fg-subtle underline" onClick={() => { setOther(false); setTo("") }}>
                  Use the customer's address
                </button>
              </div>
            ) : (
              <button type="button" className="text-xs text-ui-fg-subtle underline" onClick={() => setOther(true)}>
                Send to a different address
              </button>
            )}
          </div>

          {info.history.length > 0 && (
            <div className="px-6 py-3">
              <Text size="small" weight="plus" className="mb-1">Resent</Text>
              <ul className="flex flex-col gap-y-1">
                {info.history.slice(0, 5).map((h, i) => (
                  <li key={i}>
                    <Text size="small" className="text-ui-fg-subtle">{NAME[h.email]} to {h.to}, {when(h.at)}</Text>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
    </Container>
  )
}

export const config = defineWidgetConfig({ zone: "order.details.side.after" })

export default OrderEmailsWidget

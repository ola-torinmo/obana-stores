import { defineWidgetConfig } from "@medusajs/admin-sdk"
import { Badge, Button, Container, Heading, Label, Switch, Text, toast } from "@medusajs/ui"
import { useEffect, useState } from "react"
import { api } from "../lib/journal-api"

type State = { product_ids: string[]; ends_at: string | null; active: boolean }

const toDateInput = (iso: string | null) => (iso ? new Date(iso).toISOString().slice(0, 10) : "")

/** "Free UK delivery" switch on each product page in the admin. */
const FreeDeliveryWidget = ({ data: product }: { data: { id: string; title: string } }) => {
  const [state, setState] = useState<State | null>(null)
  const [endDate, setEndDate] = useState("")
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    api<State>("/free-delivery")
      .then((s) => { setState(s); setEndDate(toDateInput(s.ends_at)) })
      .catch((e) => toast.error(e.message))
  }, [])

  const on = !!state?.product_ids.includes(product.id)

  const save = async (body: Record<string, unknown>, msg: string) => {
    setBusy(true)
    try {
      const s = await api<State>("/free-delivery", { method: "POST", body: JSON.stringify(body) })
      setState(s)
      setEndDate(toDateInput(s.ends_at))
      toast.success(msg)
    } catch (e: any) {
      toast.error(e.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Container className="flex flex-col gap-3 px-6 py-4">
      <div className="flex items-center justify-between">
        <Heading level="h2">Free UK delivery</Heading>
        {state && on && <Badge size="2xsmall" color={state.active ? "green" : "orange"}>{state.active ? "Live" : "Not live"}</Badge>}
      </div>
      {!state ? (
        <Text size="small" className="text-ui-fg-subtle">Loading…</Text>
      ) : (
        <>
          <div className="flex items-center justify-between gap-3">
            <Label htmlFor="fd-switch">Offer free delivery on this product</Label>
            <Switch
              id="fd-switch"
              checked={on}
              disabled={busy}
              onCheckedChange={(v) => save({ product_id: product.id, enabled: v }, v ? "Free delivery switched on" : "Free delivery switched off")}
            />
          </div>
          <div>
            <Label htmlFor="fd-end" size="small">Offer ends (end of this day, applies to all free-delivery products)</Label>
            <div className="flex gap-2">
              <input
                id="fd-end"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="h-8 flex-1 rounded-md border border-ui-border-base bg-ui-bg-field px-2 text-sm"
              />
              <Button
                size="small"
                variant="secondary"
                disabled={busy}
                onClick={() => save({ ends_at: endDate ? `${endDate}T23:59:59` : null }, endDate ? "End date saved" : "End date removed")}
              >
                Save
              </Button>
            </div>
          </div>
          <Text size="xsmall" className="text-ui-fg-subtle">
            Delivery is free when every item in the basket has free delivery. If the basket also has other
            products, standard delivery is charged once. {state.product_ids.length} product(s) currently have free delivery.
          </Text>
        </>
      )}
    </Container>
  )
}

export const config = defineWidgetConfig({ zone: "product.details.side.after" })

export default FreeDeliveryWidget

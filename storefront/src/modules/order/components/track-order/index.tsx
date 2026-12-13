"use client"

import { useActionState, useEffect, useId, useRef, useState } from "react"
import { trackOrder, TrackState, TrackedOrder } from "@lib/data/order-status"
import { STORE_INFO } from "@lib/store-info"

const day = (d: string) =>
  new Date(d).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "long" })

const money = (n: number, c: string) => {
  try {
    return new Intl.NumberFormat("en-GB", { style: "currency", currency: c.toUpperCase() }).format(n)
  } catch {
    return `${n.toFixed(2)} ${c}`
  }
}

const field =
  "h-12 w-full rounded-full border border-grey-20 bg-white px-5 text-base focus:outline-none focus:ring-2 focus:ring-obana-pink"

/** Order look-up by order number and email: works for guests too. */
export default function TrackOrder({ initialOrder = "" }: { initialOrder?: string }) {
  const [state, action, pending] = useActionState<TrackState, FormData>(trackOrder, null)
  // Controlled, so a "not found" message never wipes what the shopper typed.
  const [number, setNumber] = useState(initialOrder)
  const [email, setEmail] = useState("")
  const id = useId()
  const result = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (state?.order) result.current?.focus()
  }, [state])

  return (
    <div className="flex flex-col gap-10">
      <form action={action} className="rounded-[24px] bg-white/70 p-6 small:p-8 flex flex-col gap-4" noValidate>
        <div className="grid grid-cols-1 small:grid-cols-2 gap-4">
          <div className="flex flex-col gap-2">
            <label htmlFor={`${id}-n`} className="text-sm font-semibold text-[#101010]">Order number</label>
            <input
              id={`${id}-n`}
              name="order_number"
              inputMode="numeric"
              autoComplete="off"
              placeholder="e.g. 42"
              value={number}
              onChange={(e) => setNumber(e.target.value)}
              required
              className={field}
              data-testid="track-order-number"
            />
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor={`${id}-e`} className="text-sm font-semibold text-[#101010]">Email you ordered with</label>
            <input
              id={`${id}-e`}
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className={field}
              data-testid="track-order-email"
            />
          </div>
        </div>
        <p className="text-sm text-[#636363]">
          Your order number is in your confirmation email, and on the page you saw after paying.
        </p>
        <button
          type="submit"
          disabled={pending}
          className="h-12 self-start rounded-full bg-obana-pink px-8 text-sm font-semibold text-[#101010] hover:opacity-90 disabled:opacity-60"
          data-testid="track-order-submit"
        >
          {pending ? "Checking…" : "Track order"}
        </button>
        {state?.error && (
          <p role="alert" className="text-sm text-rose-700" data-testid="track-order-error">
            {state.error}
          </p>
        )}
      </form>

      {state?.order && (
        <div ref={result} tabIndex={-1} className="focus:outline-none" data-testid="track-order-result">
          <OrderProgress order={state.order} />
        </div>
      )}
    </div>
  )
}

function OrderProgress({ order }: { order: TrackedOrder }) {
  const posted = order.tracking.length > 0 || !!order.shipped_at
  const steps = [
    { label: "Order received and paid", at: order.created_at, done: true, note: "We've got your order." },
    { label: "Packed", at: order.already_sent ? null : order.packed_at, done: !!order.packed_at || posted, note: "Your order is packed and ready to go." },
    {
      label: "Posted",
      at: order.already_sent ? null : order.shipped_at,
      done: posted,
      note: order.already_sent
        ? "This order was sent before we started recording tracking numbers. If it hasn't arrived, message us and we'll help."
        : `On its way${order.carrier && !/^(other|hand delivered)$/i.test(order.carrier) ? ` with ${order.carrier}` : ""}. Tracked deliveries usually arrive in ${STORE_INFO.delivery.standardEstimate}.`,
    },
    { label: "Delivered", at: order.delivered_at, done: !!order.delivered_at, note: null },
  ]
  const current = steps.filter((s) => s.done).length - 1

  return (
    <section aria-labelledby="track-h" className="rounded-[24px] bg-white p-6 small:p-8 flex flex-col gap-6">
      <div>
        <h2 id="track-h" className="font-heading font-bold text-2xl text-[#101010]">
          Order #{order.display_id}
        </h2>
        <p className="mt-1 text-sm text-[#636363]">
          Placed {day(order.created_at)} · {money(order.total, order.currency_code)}
          {order.city ? ` · Delivering to ${order.city}` : ""}
        </p>
      </div>

      {order.canceled ? (
        <p className="rounded-2xl bg-rose-50 p-4 text-base text-rose-800">
          This order was cancelled. If you weren&apos;t expecting that, message us on{" "}
          <a href={STORE_INFO.contact.whatsappUrl} className="underline" target="_blank" rel="noreferrer">
            WhatsApp
          </a>
          .
        </p>
      ) : (
        <ol className="flex flex-col">
          {steps.map((s, i) => (
            <li key={s.label} className="flex gap-4" aria-current={i === current ? "step" : undefined}>
              <div className="flex flex-col items-center">
                <span
                  className={`mt-0.5 flex h-6 w-6 flex-none items-center justify-center rounded-full text-xs font-bold ${
                    s.done ? "bg-obana-pink text-[#101010]" : "border-2 border-grey-20 bg-white text-transparent"
                  }`}
                  aria-hidden="true"
                >
                  ✓
                </span>
                {i < steps.length - 1 && (
                  <span className={`w-0.5 flex-1 min-h-[28px] ${steps[i + 1].done ? "bg-obana-pink" : "bg-grey-20"}`} />
                )}
              </div>
              <div className="pb-6">
                <p className={`text-base font-semibold ${s.done ? "text-[#101010]" : "text-[#9CA3AF]"}`}>
                  {s.label}
                  <span className="sr-only">{s.done ? " (done)" : " (not yet)"}</span>
                </p>
                {s.done && s.at && <p className="text-sm text-[#636363]">{day(s.at)}</p>}
                {i === current && s.note && <p className="text-sm text-[#636363]">{s.note}</p>}
                {s.label === "Posted" && order.tracking.length > 0 && (
                  <div className="mt-2 flex flex-col gap-1">
                    {order.tracking.map((t) => {
                      const text = `${t.carrier && !/^other$/i.test(t.carrier) ? `Track with ${t.carrier}` : "Track your parcel"}${t.number ? `: ${t.number}` : ""}`
                      return t.url ? (
                        <a key={t.number || t.url} href={t.url} target="_blank" rel="noreferrer" className="text-sm font-semibold text-obana-pink-text underline">
                          {text}
                        </a>
                      ) : (
                        <p key={t.number} className="text-sm font-semibold text-[#101010]">
                          {t.carrier ? `${t.carrier} tracking number` : "Tracking number"}: {t.number}
                        </p>
                      )
                    })}
                  </div>
                )}
              </div>
            </li>
          ))}
        </ol>
      )}

      <div>
        <h3 className="font-heading font-bold text-lg text-[#101010] mb-3">In this order</h3>
        <ul className="flex flex-col gap-3">
          {order.items.map((it, i) => (
            <li key={i} className="flex items-center gap-4">
              {it.thumbnail ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={it.thumbnail} alt="" className="h-14 w-14 flex-none rounded-xl object-cover bg-obana-cream" />
              ) : (
                <span className="h-14 w-14 flex-none rounded-xl bg-obana-cream" />
              )}
              <span className="text-sm text-[#101010]">
                {it.title}
                {it.variant ? <span className="text-[#636363]"> · {it.variant}</span> : null}
                <span className="text-[#636363]"> × {it.quantity}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>

      <p className="text-sm text-[#636363]">
        Questions? Message us on{" "}
        <a href={STORE_INFO.contact.whatsappUrl} target="_blank" rel="noreferrer" className="text-obana-pink-text underline">
          WhatsApp {STORE_INFO.contact.whatsappDisplay}
        </a>
        .
      </p>
    </section>
  )
}

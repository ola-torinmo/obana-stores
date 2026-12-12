"use client"

import { useActionState, useEffect, useRef, useState } from "react"
import { sendContactMessage, ContactState } from "@lib/data/contact"

const TOPICS = [
  "Question about an order",
  "Returns or a problem with an item",
  "Product question",
  "Gift boxes and custom orders",
  "Something else",
]

const field =
  "w-full rounded-2xl border border-grey-20 bg-white px-5 py-3 text-base focus:outline-none focus:ring-2 focus:ring-obana-pink"
const label = "text-sm font-semibold text-[#101010]"

export default function ContactForm() {
  const [state, action, pending] = useActionState<ContactState, FormData>(sendContactMessage, null)
  const [startedAt, setStartedAt] = useState("")
  const [topic, setTopic] = useState(TOPICS[0])
  // Controlled, so an error never wipes what the customer typed
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [orderNumber, setOrderNumber] = useState("")
  const [message, setMessage] = useState("")
  const status = useRef<HTMLDivElement>(null)

  // Set once the page is in the browser: real people take a few seconds to write.
  useEffect(() => setStartedAt(String(Date.now())), [])
  useEffect(() => {
    if (state) status.current?.focus()
  }, [state])

  if (state?.sent) {
    return (
      <div ref={status} tabIndex={-1} role="status" className="rounded-[24px] bg-white p-6 small:p-8 outline-none">
        <h2 className="font-heading font-bold text-2xl text-[#101010]">Thanks, your message is on its way</h2>
        <p className="mt-2 text-base text-[#636363]">
          We&apos;ll reply by email, usually within one working day. Check your spam folder if you don&apos;t see it.
        </p>
      </div>
    )
  }

  return (
    <form action={action} className="rounded-[24px] bg-white p-6 small:p-8 flex flex-col gap-5" noValidate={false}>
      <input type="hidden" name="started_at" value={startedAt} />
      {/* Hidden from people; bots that fill every box give themselves away */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Leave this empty
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="grid grid-cols-1 small:grid-cols-2 gap-5">
        <label className="flex flex-col gap-2">
          <span className={label}>Your name</span>
          <input name="name" value={name} onChange={(e) => setName(e.target.value)} required autoComplete="name" maxLength={100} className={field} />
        </label>
        <label className="flex flex-col gap-2">
          <span className={label}>Your email</span>
          <input name="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" maxLength={200} className={field} />
        </label>
      </div>

      <div className="grid grid-cols-1 small:grid-cols-2 gap-5">
        <label className="flex flex-col gap-2">
          <span className={label}>What&apos;s it about?</span>
          <select name="topic" value={topic} onChange={(e) => setTopic(e.target.value)} className={field}>
            {TOPICS.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-2">
          <span className={label}>
            Order number <span className="font-normal text-[#636363]">(if you have one)</span>
          </span>
          <input name="order_number" value={orderNumber} onChange={(e) => setOrderNumber(e.target.value)} inputMode="numeric" maxLength={20} placeholder="e.g. 1042" className={field} />
        </label>
      </div>

      <label className="flex flex-col gap-2">
        <span className={label}>Your message</span>
        <textarea name="message" value={message} onChange={(e) => setMessage(e.target.value)} required minLength={5} maxLength={4000} rows={6} className={field} />
      </label>

      <div ref={status} tabIndex={-1} role="alert" className="outline-none">
        {state?.error && <p className="rounded-2xl bg-rose-50 p-4 text-base text-rose-800">{state.error}</p>}
      </div>

      <button
        type="submit"
        disabled={pending}
        className="h-12 self-start rounded-full bg-[#101010] px-8 text-base font-semibold text-white disabled:opacity-60"
      >
        {pending ? "Sending…" : "Send message"}
      </button>
    </form>
  )
}

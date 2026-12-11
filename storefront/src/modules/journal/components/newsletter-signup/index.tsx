"use client"

import { useActionState, useId, useState } from "react"
import { subscribeToJournal, SubscribeState } from "@lib/data/journal-actions"

/** Newsletter sign-up with explicit, unticked consent (UK PECR / GDPR). */
export default function NewsletterSignup({ source = "journal", compact = false }: { source?: string; compact?: boolean }) {
  const [state, action, pending] = useActionState<SubscribeState, FormData>(subscribeToJournal, null)
  // Controlled, so a validation message never wipes what the customer typed
  // (React 19 resets uncontrolled form fields after every action).
  const [email, setEmail] = useState("")
  const [consent, setConsent] = useState(false)
  const id = useId()

  return (
    <section aria-labelledby={`${id}-h`} className={`rounded-[24px] bg-white/70 ${compact ? "p-6" : "p-8 small:p-10"}`}>
      <h2 id={`${id}-h`} className="font-heading font-bold text-2xl small:text-[28px] text-[#101010] leading-tight">
        Gentle notes, now and then
      </h2>
      <p className="mt-2 text-base text-[#636363] max-w-xl">
        New Journal articles and the occasional update from Obana. No pressure, and you can unsubscribe at any time.
      </p>
      {state?.ok ? (
        <p role="status" className="mt-6 text-base text-[#101010]" data-testid="newsletter-success">{state.message}</p>
      ) : (
        <form action={action} className="mt-6 flex flex-col gap-3 max-w-xl" noValidate>
          <input type="hidden" name="source" value={source} />
          <label htmlFor={`${id}-email`} className="text-sm font-semibold text-[#101010]">Email address</label>
          <div className="flex flex-col small:flex-row gap-3">
            <input
              id={`${id}-email`}
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="h-12 small:flex-1 rounded-full border border-grey-20 bg-white px-5 text-base focus:outline-none focus:ring-2 focus:ring-obana-pink"
            />
            <button
              type="submit"
              disabled={pending}
              className="h-12 rounded-full bg-obana-pink px-7 text-sm font-semibold text-[#101010] hover:opacity-90 disabled:opacity-60"
            >
              {pending ? "Subscribing…" : "Subscribe"}
            </button>
          </div>
          <label className="flex items-start gap-3 text-sm text-[#636363]">
            <input
              type="checkbox"
              name="consent"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-1 h-4 w-4 accent-obana-pink"
            />
            <span>Yes, I&apos;d like to receive emails from The Obana Company. We&apos;ll only use your email for this.</span>
          </label>
          {state && !state.ok && (
            <p role="alert" className="text-sm text-rose-700">{state.message}</p>
          )}
        </form>
      )}
    </section>
  )
}

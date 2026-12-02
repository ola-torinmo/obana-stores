"use server"

import { sdk } from "@lib/config"

export type SubscribeState = { ok: boolean; message: string } | null

export async function subscribeToJournal(_prev: SubscribeState, formData: FormData): Promise<SubscribeState> {
  const email = String(formData.get("email") ?? "").trim()
  const consent = formData.get("consent") === "on"
  const source = String(formData.get("source") ?? "journal").slice(0, 60)
  if (!email) return { ok: false, message: "Please enter your email address." }
  if (!consent) return { ok: false, message: "Please tick the box to agree to receive our emails." }
  try {
    await sdk.client.fetch("/store/journal/subscribe", {
      method: "POST",
      body: { email, consent: true, source },
    })
    return { ok: true, message: "Thank you, you're subscribed. You can unsubscribe at any time." }
  } catch (e: any) {
    return { ok: false, message: e?.message || "Sorry, something went wrong. Please try again." }
  }
}

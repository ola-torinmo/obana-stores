"use server"

import { sdk } from "@lib/config"

export type ContactState = { sent?: boolean; error?: string } | null

/** Sends a Contact us message to the shop's inbox through the backend. */
export async function sendContactMessage(_prev: ContactState, formData: FormData): Promise<ContactState> {
  const get = (k: string) => String(formData.get(k) ?? "").trim()
  const body = {
    name: get("name"),
    email: get("email"),
    topic: get("topic"),
    order_number: get("order_number"),
    message: get("message"),
    website: get("website"),
    started_at: Number(get("started_at")) || 0,
  }
  if (!body.name || !body.email || !body.message) {
    return { error: "Please add your name, your email and a message." }
  }
  try {
    await sdk.client.fetch("/store/contact", { method: "POST", body, cache: "no-store" })
    return { sent: true }
  } catch (e: any) {
    return { error: e?.message || "Your message didn't send. Please try again, or message us on WhatsApp." }
  }
}

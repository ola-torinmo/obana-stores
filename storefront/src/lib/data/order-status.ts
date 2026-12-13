"use server"

import { sdk } from "@lib/config"

export type TrackedOrder = {
  display_id: number
  created_at: string
  canceled: boolean
  currency_code: string
  total: number
  city: string | null
  items: { title: string; variant: string | null; quantity: number; thumbnail: string | null }[]
  packed_at: string | null
  shipped_at: string | null
  delivered_at: string | null
  carrier?: string | null
  /** Posted before tracking was recorded: no date or tracking number to show */
  already_sent?: boolean
  tracking: { number: string; url: string | null; carrier?: string | null }[]
}

export type TrackState = { order?: TrackedOrder; error?: string } | null

/** Looks up an order by its number and the email it was placed with. */
export async function trackOrder(_prev: TrackState, formData: FormData): Promise<TrackState> {
  const order_number = String(formData.get("order_number") ?? "").trim()
  const email = String(formData.get("email") ?? "").trim()
  if (!order_number || !email) {
    return { error: "Please enter your order number and the email you ordered with." }
  }
  try {
    const { order } = await sdk.client.fetch<{ order: TrackedOrder }>("/store/order-status", {
      method: "POST",
      body: { order_number, email },
      cache: "no-store",
    })
    return { order }
  } catch (e: any) {
    return { error: e?.message || "Sorry, something went wrong. Please try again." }
  }
}

import { sdk } from "@lib/config"

export type FreeDelivery = { product_ids: string[]; ends_at: string | null }

/** Products with free UK delivery right now (empty when the offer has ended). */
export async function getFreeDelivery(): Promise<FreeDelivery> {
  return sdk.client
    .fetch<FreeDelivery>("/store/free-delivery", { next: { revalidate: 60, tags: ["free-delivery"] } })
    .catch(() => ({ product_ids: [], ends_at: null }))
}

/** "12 December" style end date for customer-facing text. */
export const offerEnds = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "Europe/London" }) : null

// Packing and posting status, set from the Packing page in the admin (phone friendly)
// and stored on the order as metadata.dispatch. The Track your order page reads it.

import type { P2GBooking } from "./parcel2go"

export type Dispatch = {
  /** A Parcel2Go label booked from the Packing page */
  p2g?: P2GBooking | null
  packed_at?: string | null
  posted_at?: string | null
  carrier?: string | null
  tracking_number?: string | null
  tracking_url?: string | null
  posted_email_sent_at?: string | null
  /** When the "packed" email went out (once per order) */
  packed_email_sent_at?: string | null
  /** Sent before the Packing page existed, or marked "Already sent": no tracking was recorded and no email is sent */
  already_sent?: boolean
}

/** When the Packing page went live. Orders placed before this were packed and posted outside it. */
export const PACKING_STARTED_AT = "2026-12-13T00:04:36Z"

export const CARRIERS: Record<string, ((n: string) => string) | null> = {
  "Royal Mail": (n) => `https://www.royalmail.com/track-your-item#/tracking-results/${encodeURIComponent(n)}`,
  Evri: (n) => `https://www.evri.com/track/parcel/${encodeURIComponent(n)}/details`,
  DPD: (n) => `https://track.dpd.co.uk/search?reference=${encodeURIComponent(n)}`,
  Yodel: (n) => `https://www.yodel.co.uk/tracking/${encodeURIComponent(n)}`,
  InPost: (n) => `https://inpost.co.uk/tracking/?number=${encodeURIComponent(n)}`,
  Parcelforce: (n) => `https://www.parcelforce.com/track-trace?trackNumber=${encodeURIComponent(n)}`,
  DHL: (n) => `https://www.dhl.com/gb-en/home/tracking.html?tracking-id=${encodeURIComponent(n)}`,
  UPS: (n) => `https://www.ups.com/track?loc=en_GB&tracknum=${encodeURIComponent(n)}`,
  "Hand delivered": null,
  Other: null,
}

export const readDispatch = (metadata: any): Dispatch => {
  const d = metadata?.dispatch
  return d && typeof d === "object" ? (d as Dispatch) : {}
}

/** The link customers should use to follow the parcel, if there is one. */
export function trackingLink(d: Dispatch): string | null {
  if (d.tracking_url && /^https:\/\//.test(d.tracking_url)) return d.tracking_url
  const make = d.carrier ? CARRIERS[d.carrier] : null
  return make && d.tracking_number ? make(d.tracking_number) : null
}

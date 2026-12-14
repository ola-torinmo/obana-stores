// Parcel2Go: quotes, booking (paid from the PrePay balance), labels and tracking for the Packing page.
// Docs: https://www.parcel2go.com/api/docs/  (sandbox and live have separate accounts and keys)
import type { MedusaContainer } from "@medusajs/framework/types"
import { Modules } from "@medusajs/framework/utils"

export const P2G_CLIENT_ID = process.env.P2G_CLIENT_ID || ""
export const P2G_CLIENT_SECRET = process.env.P2G_CLIENT_SECRET || ""
/** Sandbox unless P2G_LIVE=true, so a missing setting can never buy real labels */
export const P2G_LIVE = process.env.P2G_LIVE === "true"
export const P2G_ENABLED = !!(P2G_CLIENT_ID && P2G_CLIENT_SECRET)
const HOST = P2G_LIVE ? "https://www.parcel2go.com" : "https://sandbox.parcel2go.com"

/** A booked label, saved on the order as metadata.dispatch.p2g */
export type P2GBooking = {
  order_id: string
  order_line_id?: string | null
  hash?: string | null
  service: string
  service_name: string
  courier: string
  price: number
  drop_off: boolean
  collection_date?: string | null
  parcel: Parcel
  booked_at: string
  sandbox: boolean
  /** The courier's tracking number, once Parcel2Go has it */
  tracking_number?: string | null
}
export type Parcel = { weight: number; length: number; width: number; height: number; value: number }
export type Address = {
  name: string; company?: string; email: string; phone: string
  line1: string; line2?: string; town: string; county?: string; postcode: string; country?: string
}
export type Preset = { name: string; weight: number; length: number; width: number; height: number }
export type P2GSettings = { sender: Address; presets: Preset[]; label: "A4" | "Label4X6"; contents: string }

export const DEFAULT_SETTINGS: P2GSettings = {
  sender: { name: "", email: "", phone: "", line1: "", town: "", postcode: "", country: "GB" },
  presets: [
    { name: "Small box", weight: 0.5, length: 20, width: 15, height: 8 },
    { name: "Medium box", weight: 1, length: 30, width: 20, height: 10 },
    { name: "Large box", weight: 2, length: 40, width: 30, height: 15 },
  ],
  label: "A4",
  contents: "Gifts",
}

let token: { value: string; expires: number } | null = null

async function getToken(): Promise<string> {
  if (token && token.expires > Date.now() + 60_000) return token.value
  const res = await fetch(`${HOST}/auth/connect/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
    body: new URLSearchParams({ grant_type: "client_credentials", scope: "public-api payment", client_id: P2G_CLIENT_ID, client_secret: P2G_CLIENT_SECRET }),
  })
  const j: any = await res.json().catch(() => ({}))
  if (!res.ok || !j.access_token) throw new Error(`Parcel2Go sign-in failed (${res.status}${j.error ? `: ${j.error}` : ""})`)
  token = { value: j.access_token, expires: Date.now() + (Number(j.expires_in) || 3600) * 1000 }
  return token.value
}

/** Calls the Parcel2Go API (path under /api, or a full link it returned). Throws with Parcel2Go's own error text. */
export async function p2g<T = any>(method: "GET" | "POST", path: string, body?: unknown): Promise<T> {
  if (!P2G_ENABLED) throw new Error("Parcel2Go isn't set up (P2G_CLIENT_ID / P2G_CLIENT_SECRET).")
  const url = path.startsWith("http") ? path : `${HOST}/api${path}`
  if (!url.startsWith(HOST)) throw new Error("Refusing a Parcel2Go link on another host")
  const res = await fetch(url, {
    method,
    headers: { Authorization: `Bearer ${await getToken()}`, Accept: "application/json", ...(body !== undefined ? { "Content-Type": "application/json" } : {}) },
    body: body !== undefined ? JSON.stringify(body) : method === "POST" ? "" : undefined,
    signal: AbortSignal.timeout(60_000),
  })
  const text = await res.text()
  let j: any = null
  try { j = text ? JSON.parse(text) : null } catch { j = text }
  if (!res.ok) {
    const errs = Array.isArray(j?.Errors) ? j.Errors.map((e: any) => e?.Message || e?.Description || e?.message || JSON.stringify(e)).join("; ") : ""
    throw new Error(errs || j?.Message || j?.message || `Parcel2Go request failed (${res.status})`)
  }
  return j as T
}

const ISO3: Record<string, string> = { GB: "GBR", UK: "GBR", IE: "IRL", JE: "JEY", GG: "GGY", IM: "IMN", FR: "FRA", DE: "DEU", US: "USA", NL: "NLD", ES: "ESP", IT: "ITA", BE: "BEL" }
export const iso3 = (c?: string | null) => ISO3[String(c || "GB").toUpperCase()] || String(c || "GBR").toUpperCase()

/** Parcel2Go courier name to the courier choices on the Packing page */
export function carrierFor(courier: string): string {
  const c = courier.toLowerCase()
  if (/hermes|evri/.test(c)) return "Evri"
  if (/inpost/.test(c)) return "InPost"
  if (/parcelforce/.test(c)) return "Parcelforce"
  if (/royal ?mail/.test(c)) return "Royal Mail"
  if (/yodel/.test(c)) return "Yodel"
  if (/dpd/.test(c)) return "DPD"
  if (/dhl/.test(c)) return "DHL"
  if (/\bups\b/.test(c)) return "UPS"
  return "Other"
}

/** "12 High Street" -> Property "12", Street "High Street"; "Rose Cottage" + line 2 -> Property "Rose Cottage", Street line 2 */
export function splitLine(line1: string, line2?: string) {
  const m = line1.trim().match(/^(\d+[a-zA-Z]?(?:[-\/]\d+[a-zA-Z]?)?),?\s+(.+)$/)
  if (m && !line2) return { Property: m[1], Street: m[2] }
  return { Property: line1.trim(), Street: (line2 || line1).trim() }
}

export function toP2GAddress(a: Address) {
  return {
    ContactName: a.name, Organisation: a.company || undefined, Email: a.email, Phone: a.phone,
    ...splitLine(a.line1, a.line2), Town: a.town, County: a.county || undefined,
    Postcode: a.postcode, CountryIsoCode: iso3(a.country),
  }
}

export async function loadSettings(container: MedusaContainer): Promise<{ store: any; settings: P2GSettings }> {
  const storeService = container.resolve(Modules.STORE)
  const [store] = await storeService.listStores({}, { select: ["id", "metadata"] })
  const saved = (store?.metadata as any)?.parcel2go ?? {}
  return {
    store,
    settings: {
      ...DEFAULT_SETTINGS,
      ...saved,
      sender: { ...DEFAULT_SETTINGS.sender, ...(saved.sender ?? {}) },
      presets: Array.isArray(saved.presets) && saved.presets.length ? saved.presets : DEFAULT_SETTINGS.presets,
    },
  }
}

export const senderMissing = (s: Address) =>
  (["name", "email", "phone", "line1", "town", "postcode"] as const).filter((k) => !String(s[k] ?? "").trim())

/** The order details a booking needs */
export async function loadShipOrder(container: MedusaContainer, id: string) {
  const query = container.resolve("query") as any
  const {
    data: [order],
  } = await query.graph({
    entity: "order",
    fields: [
      "id", "display_id", "email", "status", "canceled_at", "metadata", "total", "currency_code",
      "shipping_address.first_name", "shipping_address.last_name", "shipping_address.company", "shipping_address.address_1",
      "shipping_address.address_2", "shipping_address.city", "shipping_address.province", "shipping_address.postal_code",
      "shipping_address.country_code", "shipping_address.phone",
    ],
    filters: { id },
  })
  return order as any
}

export function customerAddress(order: any): Address {
  const a = order.shipping_address ?? {}
  return {
    name: [a.first_name, a.last_name].filter(Boolean).join(" ").trim(),
    company: a.company || undefined,
    email: order.email || "",
    phone: a.phone || "",
    line1: a.address_1 || "",
    line2: a.address_2 || undefined,
    town: a.city || "",
    county: a.province || undefined,
    postcode: String(a.postal_code || "").toUpperCase(),
    country: a.country_code || "gb",
  }
}

/** Validates a parcel from the Packing page form */
export function readParcel(p: any): Parcel {
  const n = (v: any, max: number, what: string) => {
    const x = Number(v)
    if (!Number.isFinite(x) || x <= 0 || x > max) throw new Error(`Enter the ${what}.`)
    return Math.round(x * 100) / 100
  }
  return {
    weight: n(p?.weight, 30, "weight in kg (up to 30)"),
    length: n(p?.length, 200, "length in cm"),
    width: n(p?.width, 200, "width in cm"),
    height: n(p?.height, 200, "height in cm"),
    value: Math.min(Math.max(Number(p?.value) || 0, 0), 5000),
  }
}

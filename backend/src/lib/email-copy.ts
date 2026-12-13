// The wording of the emails customers receive, editable on the admin "Emails" page.
// Saved on the store's metadata (store.metadata.email_copy), so no database tables are needed.
// Anything left empty falls back to the original wording below.

import type { MedusaContainer } from "@medusajs/framework/types"
import { Modules } from "@medusajs/framework/utils"

export type EmailCopy = {
  subject: string
  headline: string
  message: string
  button: string
  show_note: boolean
  note: string
  help: string
  /** Only for emails that can be switched off (the "packed" one). */
  enabled?: boolean
}

export type EmailKey = "order_receipt" | "order_packed" | "order_shipped"

/** `optional`: the email has a "Send this email" switch in the email designer. */
export const EMAILS: Record<EmailKey, { title: string; when: string; optional?: boolean; defaults: EmailCopy }> = {
  order_receipt: {
    title: "Order receipt",
    when: "Sent to the customer as soon as they pay.",
    defaults: {
      subject: "Your receipt for order #{order}",
      headline: "Thank you, {name}.",
      message: "Your order is in and we're getting it ready. We'll email you again as soon as it's on its way.",
      button: "Track your order",
      show_note: true,
      note: "Thank you for choosing Obana. Every order means so much to us, and I hope what's inside brings a little comfort and joy.",
      help: "Questions about your order?",
    },
  },
  order_packed: {
    title: "Packed",
    when: "Sent to the customer when you tap Packed on the Packing page. Not sent if the order goes straight to Posted.",
    optional: true,
    defaults: {
      subject: "Your Obana order #{order} is packed",
      headline: "It's packed, {name}.",
      message: "Your order is boxed up and ready to go. We'll email you again with the tracking number as soon as it's posted.",
      button: "Track your order",
      show_note: false,
      note: "Your order has been packed with care. Thank you for shopping with us.",
      help: "Questions about your order?",
      enabled: true,
    },
  },
  order_shipped: {
    title: "On its way",
    when: "Sent to the customer when you tap Posted on the Packing page.",
    defaults: {
      subject: "Your Obana order #{order} is on its way",
      headline: "It's on its way, {name}.",
      message: "We've packed your order and handed it to {courier}. Tracked deliveries usually arrive in 2 to 3 working days.",
      button: "See your order",
      show_note: true,
      note: "Your parcel is on its way. I hope it arrives safely and brings a smile. Thank you again for shopping with us.",
      help: "Not arrived after 5 working days, or something not right? We'll sort it out.",
    },
  },
}

export const LIMITS: Record<keyof Omit<EmailCopy, "show_note" | "enabled">, number> = {
  subject: 120,
  headline: 90,
  message: 600,
  button: 30,
  note: 400,
  help: 200,
}

/** Takes what was typed on the admin page and keeps only sensible values. */
export function cleanCopy(input: any): Partial<EmailCopy> {
  const out: Partial<EmailCopy> = {}
  for (const k of Object.keys(LIMITS) as (keyof typeof LIMITS)[]) {
    if (typeof input?.[k] === "string") out[k] = input[k].replace(/\r\n/g, "\n").trim().slice(0, LIMITS[k])
  }
  if (typeof input?.show_note === "boolean") out.show_note = input.show_note
  if (typeof input?.enabled === "boolean") out.enabled = input.enabled
  return out
}

/** Saved wording merged over the defaults; empty boxes use the original wording. */
export function withDefaults(key: EmailKey, saved?: Partial<EmailCopy> | null): EmailCopy {
  const d = EMAILS[key].defaults
  const s = saved ?? {}
  const pick = (k: keyof typeof LIMITS) => (typeof s[k] === "string" && (s[k] as string).trim() ? (s[k] as string) : d[k])
  return {
    subject: pick("subject"),
    headline: pick("headline"),
    message: pick("message"),
    button: pick("button"),
    show_note: typeof s.show_note === "boolean" ? s.show_note : d.show_note,
    note: pick("note"),
    help: pick("help"),
    ...(EMAILS[key].optional ? { enabled: typeof s.enabled === "boolean" ? s.enabled : d.enabled !== false } : {}),
  }
}

export async function loadAllCopy(container: MedusaContainer | any) {
  const storeService = container.resolve(Modules.STORE)
  const [store] = await storeService.listStores({}, { take: 1 })
  return { store, saved: ((store?.metadata as any)?.email_copy ?? {}) as Partial<Record<EmailKey, Partial<EmailCopy>>> }
}

/** The wording to use for one email right now. Never throws: falls back to the defaults. */
export async function getEmailCopy(container: MedusaContainer | any, key: EmailKey): Promise<EmailCopy> {
  try {
    const { saved } = await loadAllCopy(container)
    return withDefaults(key, saved[key])
  } catch {
    return withDefaults(key)
  }
}

// The personal details staff can put in an email, with the words people are likely to type for them.
export type TagName = "name" | "order" | "courier" | "tracking" | "total"
export const TAGS: Record<TagName, { label: string; example: string; about: string; aliases: string[] }> = {
  name: { label: "Customer's first name", example: "Amara", about: "Left out tidily if we don't have a name.", aliases: ["firstname", "customername", "customer", "customerfirstname"] },
  order: { label: "Order number", example: "1042", about: "The number on their receipt.", aliases: ["ordernumber", "orderno", "orderid", "number"] },
  courier: { label: "Courier", example: "Royal Mail", about: "Who's delivering it, from the Packing page. Says \"the courier\" if none was chosen.", aliases: ["carrier", "deliverycompany", "postage"] },
  tracking: { label: "Tracking number", example: "TT123456785GB", about: "From the Packing page. Blank if there isn't one, so use it where the sentence still makes sense.", aliases: ["trackingnumber", "tracknumber", "trackingno", "trackingcode", "track", "trackingid"] },
  total: { label: "Order total", example: "£46.99", about: "What they paid, including delivery.", aliases: ["ordertotal", "amount", "price", "totalpaid"] },
}
export const EMAIL_TAGS: Record<EmailKey, TagName[]> = {
  order_receipt: ["name", "order", "total"],
  order_packed: ["name", "order"],
  order_shipped: ["name", "order", "courier", "tracking"],
}

const squash = (t: string) => t.toLowerCase().replace(/[^a-z]/g, "")
const ALIAS = new Map<string, TagName>()
for (const [tag, d] of Object.entries(TAGS) as [TagName, (typeof TAGS)[TagName]][]) {
  ALIAS.set(tag, tag)
  d.aliases.forEach((a) => ALIAS.set(a, tag))
}

/** Every {...} in the text that this email can't fill in, e.g. "{track number}" on the receipt. */
export function unknownTags(key: EmailKey, text: string): string[] {
  const allowed = EMAIL_TAGS[key]
  return [...text.matchAll(/\{([^{}]{0,40})\}/g)]
    .filter((m) => {
      const tag = ALIAS.get(squash(m[1]))
      return !tag || !allowed.includes(tag)
    })
    .map((m) => m[0])
}

/** Swaps the tags for the real values, accepting the common spellings in TAGS. Empty values are removed tidily. */
export function fill(text: string, v: Partial<Record<TagName, string | number | null | undefined>>) {
  const value = (tag: TagName) => (tag === "courier" ? String(v.courier || "the courier") : String(v[tag] ?? "").trim())
  // One pass with a function replacer: a customer's name can't be read as another tag or as "$&"-style patterns.
  const t = text.replace(/(,\s*|\s*)?\{([^{}]{0,40})\}/g, (whole: string, before: string | undefined, inner: string) => {
    const tag = ALIAS.get(squash(inner))
    if (!tag) return whole
    const val = value(tag)
    return val ? `${before ?? ""}${val}` : ""
  })
  return t.replace(/\s+([.,!?:])/g, "$1").replace(/\s{2,}/g, " ").trim()
}

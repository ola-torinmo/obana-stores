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
}

export type EmailKey = "order_receipt" | "order_shipped"

export const EMAILS: Record<EmailKey, { title: string; when: string; defaults: EmailCopy }> = {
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

export const LIMITS: Record<keyof Omit<EmailCopy, "show_note">, number> = {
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

/** Swaps {name}, {order} and {courier} for the real values. A missing name is removed tidily. */
export function fill(text: string, v: { name?: string | null; order?: string | number; courier?: string | null }) {
  const name = (v.name ?? "").trim()
  let t = text
  if (!name) t = t.replace(/,\s*\{name\}/g, "").replace(/\s*\{name\}/g, "")
  return t
    .replace(/\{name\}/g, name)
    .replace(/\{order\}/g, String(v.order ?? ""))
    .replace(/\{courier\}/g, v.courier || "the courier")
    .replace(/\s+([.,!?])/g, "$1")
}

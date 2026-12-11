import { HttpTypes } from "@medusajs/types"

/**
 * Line-item metadata keys used for gifting. They are set when items are added
 * to the cart and carried by Medusa onto the order line items, so the
 * fulfilment team can see them in the admin order view.
 */
export const GIFT_META = {
  message: "gift_message", // per-item message from the product page
  boxId: "gift_box_id", // groups the items of one Build-a-box
  boxRole: "gift_box_role", // "item" | "packaging"
  boxMessage: "gift_box_message", // the note written in Build-a-box
} as const

type AnyLineItem = { metadata?: Record<string, unknown> | null }

const str = (v: unknown) => (typeof v === "string" && v.trim() ? v : null)

export const getGiftMessage = (item: AnyLineItem) =>
  str(item.metadata?.[GIFT_META.message])

export const getGiftBoxId = (item: AnyLineItem) =>
  str(item.metadata?.[GIFT_META.boxId])

export const getGiftBoxMessage = (item: AnyLineItem) =>
  str(item.metadata?.[GIFT_META.boxMessage])

export const isGiftBoxPackaging = (item: AnyLineItem) =>
  item.metadata?.[GIFT_META.boxRole] === "packaging"

export type GiftBoxGroup<T> = {
  boxId: string
  message: string | null
  items: T[]
}

/** Splits line items into Build-a-box groups (in order) and standalone items. */
export function groupLineItems<T extends AnyLineItem>(items: T[]) {
  const groups = new Map<string, GiftBoxGroup<T>>()
  const standalone: T[] = []

  for (const item of items) {
    const boxId = getGiftBoxId(item)
    if (!boxId) {
      standalone.push(item)
      continue
    }
    const group = groups.get(boxId) ?? { boxId, message: null, items: [] }
    group.items.push(item)
    group.message = group.message ?? getGiftBoxMessage(item)
    groups.set(boxId, group)
  }

  const boxes: GiftBoxGroup<T>[] = Array.from(groups.values())
  // Packaging last inside each box
  boxes.forEach((g) =>
    g.items.sort((a: T, b: T) => Number(isGiftBoxPackaging(a)) - Number(isGiftBoxPackaging(b)))
  )

  return { boxes, standalone }
}

export type CartLineItem = HttpTypes.StoreCartLineItem

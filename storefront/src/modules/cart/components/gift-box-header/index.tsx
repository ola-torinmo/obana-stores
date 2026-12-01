"use client"

import { Table } from "@medusajs/ui"

/**
 * Header row shown above the items of one Build-a-box in the cart and
 * checkout summary, so the box reads as one gift with its contents and note.
 */
export default function GiftBoxHeader({
  index,
  message,
  itemCount,
  colSpan,
}: {
  index: number
  message: string | null
  itemCount: number
  colSpan: number
}) {
  return (
    <Table.Row className="!bg-white/50" data-testid="gift-box-header">
      <td colSpan={colSpan} className="px-3 py-3">
        <p className="txt-medium-plus text-ui-fg-base">
          Your custom gift box{index > 0 ? ` ${index + 1}` : ""}{" "}
          <span className="text-ui-fg-subtle font-normal">
            ({itemCount} {itemCount === 1 ? "item" : "items"} below)
          </span>
        </p>
        {message && (
          <p className="mt-1 text-small-regular text-ui-fg-subtle whitespace-pre-line break-words">
            <span className="font-semibold">Gift note:</span> {message}
          </p>
        )}
      </td>
    </Table.Row>
  )
}

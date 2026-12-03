"use client"

import { useId, useState } from "react"

export const GIFT_MESSAGE_MAX = 250

/**
 * Optional gift message. Controlled by the product actions, which send it
 * with "Add to cart" as line-item metadata (`gift_message`), so it is kept
 * on the basket, the order and in the admin.
 */
export default function GiftMessage({
  value,
  onChange,
  disabled,
}: {
  value: string
  onChange: (value: string) => void
  disabled?: boolean
}) {
  const id = useId()
  const textareaId = `${id}-textarea`
  const headingId = `${id}-heading`
  const hintId = `${id}-hint`
  const counterId = `${id}-counter`
  // Collapsed by default: one tap away, without a big empty box in the way.
  const [open, setOpen] = useState(false)
  const isOpen = open || value.length > 0

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        disabled={disabled}
        className="self-start flex items-center gap-2 rounded-full border border-grey-20 bg-white/70 px-5 py-3 text-sm font-semibold text-[#101010] hover:border-obana-pink"
        data-testid="open-gift-message"
        aria-expanded={false}
      >
        <span aria-hidden="true" className="text-obana-pink-text text-base leading-none">+</span>
        Add a gift message <span className="font-normal text-[#636363]">(optional)</span>
      </button>
    )
  }

  return (
    <section
      aria-labelledby={headingId}
      className="bg-white/60 rounded-[20px] p-5 flex flex-col"
    >
      <h2
        id={headingId}
        className="font-heading font-bold text-lg text-[#101010]"
      >
        Add a gift message <span className="font-normal text-[#636363] text-base">(optional)</span>
      </h2>
      <p id={hintId} className="text-sm text-[#636363] mt-1">
        Your message goes with this gift when you add it to your basket.
      </p>

      <label htmlFor={textareaId} className="sr-only">
        Gift message
      </label>
      <textarea
        autoFocus={open}
        id={textareaId}
        value={value}
        onChange={(e) => onChange(e.target.value.slice(0, GIFT_MESSAGE_MAX))}
        maxLength={GIFT_MESSAGE_MAX}
        disabled={disabled}
        placeholder="Enter a personal message"
        aria-describedby={`${hintId} ${counterId}`}
        className="mt-6 w-full h-[150px] resize-none rounded-[10px] border border-grey-20 bg-grey-5 p-4 text-base text-[#101010] placeholder:text-grey-40 focus:outline-none focus:ring-1 focus:ring-obana-pink disabled:opacity-60"
        data-testid="gift-message-input"
      />
      <span
        id={counterId}
        className="mt-4 self-end text-sm text-grey-40 tabular-nums"
      >
        {value.length}/{GIFT_MESSAGE_MAX}
      </span>
    </section>
  )
}

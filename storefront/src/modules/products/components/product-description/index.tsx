"use client"

import { useId, useState } from "react"

/**
 * Shows the opening of the description and keeps the rest one tap away, so
 * the price and Add to basket button aren't pushed far down the page.
 */
export default function ProductDescription({ text }: { text: string }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const paragraphs = text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)
  const preview = paragraphs.slice(0, 2)
  const rest = paragraphs.slice(2)

  return (
    <div className="text-base leading-6 text-[#4f4f4f]" data-testid="product-description">
      {preview.map((p, i) => (
        <p key={i} className="whitespace-pre-line mb-3 last:mb-0">{p}</p>
      ))}
      {rest.length > 0 && (
        <>
          <div id={id} hidden={!open}>
            {rest.map((p, i) => (
              <p key={i} className="whitespace-pre-line mt-3">{p}</p>
            ))}
          </div>
          <button
            type="button"
            aria-expanded={open}
            aria-controls={id}
            onClick={() => setOpen((o) => !o)}
            className="mt-3 text-sm font-semibold text-obana-pink-text underline underline-offset-4"
          >
            {open ? "Show less" : "Read more, including what's inside"}
          </button>
        </>
      )}
    </div>
  )
}

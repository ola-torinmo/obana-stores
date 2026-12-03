"use client"

import { useSearchParams } from "next/navigation"

const STEPS = [
  { key: "address", label: "Your details" },
  { key: "delivery", label: "Delivery" },
  { key: "payment", label: "Payment" },
]

/** Three-step progress line so customers always know how far they are. */
export default function CheckoutSteps() {
  const step = useSearchParams().get("step") ?? "address"
  const current = Math.max(0, STEPS.findIndex((s) => s.key === step))
  return (
    <ol className="mb-10 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm" aria-label="Checkout progress">
      {STEPS.map((s, i) => {
        const state = i < current ? "done" : i === current ? "current" : "todo"
        return (
          <li key={s.key} className="flex items-center gap-x-3" aria-current={state === "current" ? "step" : undefined}>
            <span
              className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold ${
                state === "todo" ? "border border-grey-30 text-[#636363]" : "bg-[#101010] text-white"
              }`}
            >
              {state === "done" ? "✓" : i + 1}
            </span>
            <span className={state === "todo" ? "text-[#636363]" : "text-[#101010] font-semibold"}>{s.label}</span>
            {i < STEPS.length - 1 && <span aria-hidden="true" className="w-6 border-t border-grey-30" />}
          </li>
        )
      })}
    </ol>
  )
}

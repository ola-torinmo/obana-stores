"use client"

import { Button } from "@medusajs/ui"
import { isEqual } from "lodash"
import { useParams } from "next/navigation"
import { useEffect, useMemo, useRef, useState } from "react"

import Divider from "@modules/common/components/divider"
import OptionSelect from "@modules/products/components/product-actions/option-select"

import GiftMessage from "@modules/products/components/gift-message"
import ProductPrice from "../product-price"
import { addToCart } from "@lib/data/cart"
import { STORE_INFO } from "@lib/store-info"
import { convertToLocale } from "@lib/util/money"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { HttpTypes } from "@medusajs/types"

type ProductActionsProps = {
  product: HttpTypes.StoreProduct
  region: HttpTypes.StoreRegion
  disabled?: boolean
  /** Rendered above the price (e.g. title) */
  header?: React.ReactNode
  /** Rendered between the price and the gift message (description, included items) */
  details?: React.ReactNode
  /** Set when this product has free UK delivery right now */
  freeDelivery?: { until: string | null } | null
}

const optionsAsKeymap = (variantOptions: any) => {
  return variantOptions?.reduce((acc: Record<string, string | undefined>, varopt: any) => {
    // Some API responses omit the nested `option`; fall back to option_id.
    const key = varopt.option?.title ?? varopt.option_id
    if (key && varopt.value !== null && varopt.value !== undefined) {
      acc[key] = varopt.value
    }
    return acc
  }, {})
}

export default function ProductActions({
  product,
  region,
  disabled,
  header,
  details,
  freeDelivery,
}: ProductActionsProps) {
  const [options, setOptions] = useState<Record<string, string | undefined>>({})
  const [isAdding, setIsAdding] = useState(false)
  const [giftMessage, setGiftMessage] = useState("")
  const [addError, setAddError] = useState<string | null>(null)
  const [added, setAdded] = useState(false)
  const countryCode = useParams().countryCode as string

  // If there is only 1 variant, preselect the options
  useEffect(() => {
    if (product.variants?.length === 1) {
      const variantOptions = optionsAsKeymap(product.variants[0].options)
      setOptions(variantOptions ?? {})
    }
  }, [product.variants])

  const selectedVariant = useMemo(() => {
    if (!product.variants || product.variants.length === 0) {
      return
    }

    // One purchasable option: never make the customer "select" it.
    if (product.variants.length === 1) {
      return product.variants[0]
    }

    return product.variants.find((v) => {
      const variantOptions = optionsAsKeymap(v.options)
      return isEqual(variantOptions, options)
    })
  }, [product.variants, options])

  // update the options when a variant is selected
  const setOptionValue = (title: string, value: string) => {
    setOptions((prev) => ({
      ...prev,
      [title]: value,
    }))
  }

  // check if the selected variant is in stock
  const inStock = useMemo(() => {
    // If we don't manage inventory, we can always add to cart
    if (selectedVariant && !selectedVariant.manage_inventory) {
      return true
    }

    // If we allow back orders on the variant, we can add to cart
    if (selectedVariant?.allow_backorder) {
      return true
    }

    // If there is inventory available, we can add to cart
    if (
      selectedVariant?.manage_inventory &&
      (selectedVariant?.inventory_quantity || 0) > 0
    ) {
      return true
    }

    // Otherwise, we can't add to cart
    return false
  }, [selectedVariant])

  const actionsRef = useRef<HTMLDivElement>(null)

  // Phones: when the main button scrolls out of view, show a slim sticky bar
  // so customers never have to hunt for "Add to basket".
  const buttonRef = useRef<HTMLDivElement>(null)
  const [buttonVisible, setButtonVisible] = useState(true)
  useEffect(() => {
    const el = buttonRef.current
    if (!el || typeof IntersectionObserver === "undefined") return
    const io = new IntersectionObserver(([entry]) => setButtonVisible(entry.isIntersecting), { threshold: 0 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  const priceText = useMemo(() => {
    const amount = (selectedVariant as any)?.calculated_price?.calculated_amount
    const currency = (selectedVariant as any)?.calculated_price?.currency_code ?? region.currency_code
    return typeof amount === "number" ? convertToLocale({ amount, currency_code: currency }) : null
  }, [selectedVariant, region.currency_code])

  // add the selected variant to the cart
  const handleAddToCart = async () => {
    if (!selectedVariant?.id) return null

    setIsAdding(true)
    setAddError(null)
    setAdded(false)

    const message = giftMessage.trim()

    try {
      await addToCart({
        variantId: selectedVariant.id,
        quantity: 1,
        countryCode,
        metadata: message ? { gift_message: message } : undefined,
      })
      setGiftMessage("")
      setAdded(true)
    } catch (e: any) {
      setAddError(e?.message || "Sorry, we couldn't add this to your basket. Please try again.")
    } finally {
      setIsAdding(false)
    }
  }

  return (
    <>
      <div className="flex flex-col" ref={actionsRef}>
        <div className="flex flex-col gap-y-2 mb-6">
          {header}
          <ProductPrice product={product} variant={selectedVariant} />
          {freeDelivery && (
            <p className="self-start rounded-full bg-[#e7f3ea] px-3 py-1 text-sm font-semibold text-[#1f5c2e]" data-testid="free-delivery-badge">
              Free UK delivery{freeDelivery.until ? ` until ${freeDelivery.until}` : ""}
            </p>
          )}
        </div>

        {details}

        {(product.variants?.length ?? 0) > 1 && (
          <div className="flex flex-col gap-y-4 mb-8">
            {(product.options || []).map((option) => {
              return (
                <div key={option.id}>
                  <OptionSelect
                    option={option}
                    current={options[option.title ?? ""]}
                    updateOption={setOptionValue}
                    title={option.title ?? ""}
                    data-testid="product-options"
                    disabled={!!disabled || isAdding}
                  />
                </div>
              )
            })}
            <Divider />
          </div>
        )}

        <GiftMessage
          value={giftMessage}
          onChange={(v) => {
            setGiftMessage(v)
            setAdded(false)
          }}
          disabled={isAdding}
        />

        <div ref={buttonRef}>
          <Button
            onClick={handleAddToCart}
            disabled={!inStock || !selectedVariant || !!disabled || isAdding}
            variant="primary"
            className="mt-6 w-full h-[50px] rounded-full !bg-obana-pink !text-[#101010] !border-obana-pink !shadow-none text-base font-normal hover:!opacity-90 disabled:!opacity-50"
            isLoading={isAdding}
            data-testid="add-product-button"
          >
            {!selectedVariant
              ? "Select variant"
              : !inStock
              ? "Out of stock"
              : "Add to basket"}
          </Button>
        </div>

        <div aria-live="polite" className="mt-3 text-sm min-h-[20px]">
          {addError && <p className="text-rose-600">{addError}</p>}
          {added && !addError && (
            <p className="text-[#101010]">
              Added to your basket.{" "}
              <LocalizedClientLink href="/cart" className="font-semibold text-obana-pink-text underline underline-offset-4">
                View basket
              </LocalizedClientLink>
            </p>
          )}
        </div>

        {/* Phones only: sticky bar while the main button is off screen */}
        {!buttonVisible && selectedVariant && (
          <div
            className="fixed inset-x-0 bottom-0 z-40 small:hidden border-t border-grey-20 bg-white/95 backdrop-blur px-4 py-3 flex items-center gap-3"
            data-testid="sticky-add-bar"
          >
            <div className="min-w-0 flex-1 leading-tight">
              <p className="truncate text-sm font-semibold text-[#101010]">{product.title}</p>
              <p className="text-sm text-[#636363]">
                {priceText}
                {freeDelivery ? " · Free delivery" : ""}
              </p>
            </div>
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={!inStock || !!disabled || isAdding}
              className="h-11 flex-shrink-0 rounded-full bg-obana-pink px-5 text-sm font-semibold text-[#101010] disabled:opacity-50"
            >
              {!inStock ? "Out of stock" : isAdding ? "Adding…" : added ? "Added ✓" : "Add to basket"}
            </button>
          </div>
        )}

        {/* Short delivery summary; full details are in the FAQ below */}
        <div
          className="mt-2 rounded-[16px] bg-white/60 p-4 text-sm text-[#636363] flex flex-col gap-y-1"
          data-testid="delivery-summary"
        >
          {freeDelivery && (
            <p className="text-[#101010]" data-testid="free-delivery-note">
              <span className="font-semibold">Free UK delivery{freeDelivery.until ? ` until ${freeDelivery.until}` : ""}</span>{" "}
              <span className="text-[#636363]">
                when bought on its own. With other items, standard delivery is charged once.
              </span>
            </p>
          )}
          <p>
            <span className="font-semibold text-[#101010]">UK delivery:</span>{" "}
            {STORE_INFO.delivery.standardMethod},{" "}
            {STORE_INFO.delivery.standardEstimate}.
          </p>
          {STORE_INFO.delivery.dispatchTime && (
            <p>{STORE_INFO.delivery.dispatchTime}</p>
          )}
          {STORE_INFO.delivery.christmasLastOrderDate && (
            <p>{STORE_INFO.delivery.christmasLastOrderDate}</p>
          )}
          <p>Delivery cost and any delivery offers are shown at checkout before you pay.</p>
        </div>
      </div>
    </>
  )
}

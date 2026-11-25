"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { X, ArrowRight, Sparkles } from "lucide-react"
import { SafeImage } from "@/components/ui/SafeImage"
import { formatPrice, formatProductTitle, cn } from "@/lib/utils"
import type { ProductListItem } from "@/types"

interface StickyCrossSellWidgetProps {
  relatedProduct: ProductListItem | null
  currentProductId: string
  className?: string
}

export function StickyCrossSellWidget({
  relatedProduct,
  currentProductId,
  className,
}: StickyCrossSellWidgetProps) {
  const [isDismissed, setIsDismissed] = useState(true)

  useEffect(() => {
    if (!relatedProduct) return

    // Check if dismissed in this session
    const storageKey = `proexcel_crosssell_dismissed_${currentProductId}`
    const alreadyDismissed = sessionStorage.getItem(storageKey)
    if (alreadyDismissed) {
      setIsDismissed(true)
      return
    }

    setIsDismissed(false)
  }, [relatedProduct, currentProductId])

  function handleDismiss() {
    setIsDismissed(true)
    const storageKey = `proexcel_crosssell_dismissed_${currentProductId}`
    try {
      sessionStorage.setItem(storageKey, "true")
    } catch {
      // ignore
    }
  }

  if (!relatedProduct || isDismissed) return null

  return (
    <div
      className={cn(
        "w-full bg-[#F6F8FC] rounded-xl p-3 border border-[#E2E8F0] shadow-2xs select-none my-4",
        className
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 mb-2 pb-1.5 border-b border-[#E2E8F0]">
        <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#0B2A5B] uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5 text-[#DC2626]" />
          <span>Complétez votre pack</span>
        </div>
        <button
          type="button"
          onClick={handleDismiss}
          className="p-1 rounded-full text-[#475569] hover:text-[#0B2A5B] hover:bg-white transition-colors cursor-pointer"
          aria-label="Fermer la suggestion"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Product Mini Row */}
      <div className="flex items-center gap-3">
        <div className="relative w-12 h-12 rounded-lg bg-white border border-[#E2E8F0] overflow-hidden shrink-0 flex items-center justify-center p-1">
          {relatedProduct.primary_image ? (
            <SafeImage
              src={relatedProduct.primary_image}
              alt={relatedProduct.name}
              fill
              unoptimized
              sizes="48px"
              className="object-contain mix-blend-multiply"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-[9px] text-[#475569]">
              Photo
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <h4 className="text-xs font-semibold text-[#0F172A] leading-snug line-clamp-1 mb-0.5">
            {formatProductTitle(relatedProduct.name)}
          </h4>
          <div className="flex items-baseline gap-1.5">
            <span className="text-xs font-bold text-[#DC2626]">
              {formatPrice(relatedProduct.price)}
            </span>
            {relatedProduct.compare_at_price &&
              relatedProduct.compare_at_price > relatedProduct.price && (
                <span className="text-[10px] text-[#475569] line-through">
                  {formatPrice(relatedProduct.compare_at_price)}
                </span>
              )}
          </div>
        </div>

        {/* View Button */}
        <Link
          href={`/product/${relatedProduct.slug}`}
          className="h-7 px-3 rounded-lg bg-[#DC2626] text-white text-[11px] font-semibold flex items-center gap-1 hover:bg-red-700 transition-colors shrink-0 shadow-2xs"
        >
          <span>Voir</span>
          <ArrowRight className="w-3 h-3" />
        </Link>
      </div>
    </div>
  )
}

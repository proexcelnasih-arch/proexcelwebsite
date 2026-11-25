"use client"

import Image from "next/image"
import Link from "next/link"
import React, { useState, useEffect } from "react"
import { Heart, ShoppingCart, Star, Check, Package } from "lucide-react"
import { cn, formatPrice, calculateDiscount, formatProductTitle } from "@/lib/utils"
import type { ProductListItem } from "@/types"
import { addToCart } from "@/lib/cart"
import { toggleWishlistProduct } from "@/lib/wishlist"
import { SafeImage } from "@/components/ui/SafeImage"

// ── Types ─────────────────────────────────────────────────────
export interface ProductCardProps {
  product: ProductListItem
  className?: string
  onAddToCart?: (product: ProductListItem) => void
  onWishlist?: (product: ProductListItem) => void
  isWishlisted?: boolean
  priority?: boolean
  viewMode?: "grid" | "list"
}

// ── Star Rating (Minimalist Compact Stars — Only shown if real reviews exist) ──
function StarRating({ rating, count }: { rating?: number | null; count?: number | null }) {
  if (!rating || !count || count <= 0 || rating <= 0) {
    return null
  }
  const displayRating = rating.toFixed(1)

  return (
    <div className="flex items-center gap-1 text-[11px] text-stone-500">
      <div className="flex items-center gap-0.5" aria-label={`Note: ${displayRating} sur 5`}>
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={cn(
              "w-2.5 h-2.5 sm:w-3 sm:h-3",
              star <= Math.round(Number(displayRating))
                ? "fill-[#F59E0B] text-[#F59E0B]"
                : "fill-stone-200 text-stone-200"
            )}
          />
        ))}
      </div>
      <span className="font-semibold text-stone-900 text-[10px] sm:text-[11px] ml-0.5">{displayRating}</span>
      <span className="text-[10px] text-stone-400">({count})</span>
    </div>
  )
}

// ── Clean Discount Pill Badge ─────────────────────────────────
function DiscountBadge({ pct }: { pct: number }) {
  return (
    <span className="absolute top-2.5 left-2.5 z-10 px-2 py-0.5 text-[10px] font-bold text-white bg-[#DC2626] rounded-md shadow-2xs tracking-tight leading-tight">
      -{pct}%
    </span>
  )
}

// ── New Arrival Badge ─────────────────────────────────────────
function NewBadge() {
  return (
    <span className="absolute top-2.5 left-2.5 z-10 px-2 py-0.5 text-[10px] font-bold text-[#0B2A5B] bg-[#EEF3FB] border border-[#0B2A5B]/20 rounded-md shadow-2xs tracking-tight leading-tight">
      NOUVEAU
    </span>
  )
}

// ── Image Placeholder ─────────────────────────────────────────
function ImagePlaceholder({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "absolute inset-0 flex flex-col items-center justify-center bg-stone-50 text-stone-400 p-3 text-center select-none",
        className
      )}
    >
      <div className="w-10 h-10 rounded-full bg-white shadow-2xs flex items-center justify-center mb-1 text-stone-400 border border-stone-200/60">
        <Package className="w-4 h-4 stroke-[1.5]" />
      </div>
      <span className="text-[9px] font-medium tracking-widest text-stone-400 uppercase">ProExcel</span>
    </div>
  )
}

// ── Reusable ProductCard Component (Clean White Minimalist) ───
export function ProductCard({
  product,
  className,
  onAddToCart,
  onWishlist,
  isWishlisted = false,
  priority = false,
  viewMode = "grid",
}: ProductCardProps) {
  const [wishlisted, setWishlisted] = useState(isWishlisted)
  const [cartAdded, setCartAdded] = useState(false)
  const [imgError, setImgError] = useState(false)

  // Sync initial wishlist state from localStorage
  useEffect(() => {
    if (!isWishlisted) {
      try {
        const stored = JSON.parse(localStorage.getItem("wishlist") ?? "[]")
        if (Array.isArray(stored) && stored.includes(product.id)) {
          setWishlisted(true)
        }
      } catch {
        // ignore
      }
    }
  }, [product.id, isWishlisted])

  const discountPct =
    product.compare_at_price && product.compare_at_price > product.price
      ? calculateDiscount(product.price, product.compare_at_price)
      : 0

  const isOutOfStock =
    product.stock !== undefined && product.stock !== null && product.stock <= 0
  const hasImage = Boolean(product.primary_image) && !imgError

  const formattedTitle = formatProductTitle(product.name)
  const hasRealReviews = Boolean(
    product.review_count &&
    product.review_count > 0 &&
    (product.average_rating || product.rating_avg) &&
    (product.average_rating ?? product.rating_avg ?? 0) > 0
  )

  // ── Handlers ──────────────────────────────────────────────
  async function handleWishlist(e: React.MouseEvent) {
    e.preventDefault()
    e.stopPropagation()
    const nextState = await toggleWishlistProduct(product.id)
    setWishlisted(nextState)
    onWishlist?.(product)
  }

  async function handleAddToCart(e: React.MouseEvent) {
    e.preventDefault()
    e.stopPropagation()
    if (isOutOfStock) return
    setCartAdded(true)
    await addToCart({
      id: product.id,
      name: product.name,
      slug: product.slug,
      price: product.price,
      compare_at_price: product.compare_at_price,
      image: product.primary_image,
      quantity: 1,
      max_quantity: product.stock ?? 99,
    })
    onAddToCart?.(product)
    setTimeout(() => setCartAdded(false), 1500)
  }

  // ── LIST VIEW MODE ─────────────────────────────────────────
  if (viewMode === "list") {
    return (
      <div className={cn("group relative flex flex-col sm:flex-row gap-4 p-3 rounded-2xl bg-transparent transition-all duration-300", className)}>
        <Link
          href={`/product/${product.slug}`}
          className="relative w-full sm:w-40 aspect-square rounded-xl bg-[#F6F8FC] border border-[#E2E8F0] overflow-hidden shrink-0 flex items-center justify-center p-2"
        >
          {discountPct > 0 ? (
            <DiscountBadge pct={discountPct} />
          ) : product.is_new_arrival ? (
            <NewBadge />
          ) : null}

          {hasImage ? (
            <SafeImage
              src={product.primary_image!}
              alt={product.name}
              fill
              sizes="160px"
              className="object-contain mix-blend-multiply transition-transform duration-300 ease-out group-hover:scale-105"
              unoptimized
            />
          ) : (
            <ImagePlaceholder />
          )}
        </Link>

        <div className="flex-1 flex flex-col justify-between py-0.5 min-w-0">
          <div>
            <p className="text-[12px] font-medium uppercase tracking-wider text-[#475569] mb-0.5">
              {product.category_name || product.brand_name || "Fournitures"}
            </p>
            <Link href={`/product/${product.slug}`}>
              <h3 className="text-[14px] font-medium text-[#0F172A] hover:text-[#0B2A5B] leading-snug line-clamp-2 transition-colors">
                {formattedTitle}
              </h3>
            </Link>
            {hasRealReviews && (
              <div className="mt-1.5">
                <StarRating
                  rating={product.average_rating ?? product.rating_avg}
                  count={product.review_count}
                />
              </div>
            )}
          </div>

          <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-[#E2E8F0]">
            <div className="flex items-baseline gap-2">
              {discountPct > 0 ? (
                <>
                  <span className="text-[15px] font-bold text-[#DC2626]">
                    {formatPrice(product.price)}
                  </span>
                  {product.compare_at_price && (
                    <span className="text-xs text-[#475569] line-through font-normal">
                      {formatPrice(product.compare_at_price)}
                    </span>
                  )}
                </>
              ) : (
                <span className="text-[15px] font-bold text-[#0F172A]">
                  {formatPrice(product.price)}
                </span>
              )}
            </div>

            {/* Identical White Circular Buttons for Cart and Heart */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={isOutOfStock}
                aria-label={isOutOfStock ? "Rupture de stock" : "Ajouter au panier"}
                className={cn(
                  "w-7.5 h-7.5 rounded-full bg-white border border-[#E2E8F0] shadow-2xs hover:shadow-xs flex items-center justify-center cursor-pointer",
                  "text-[#0F172A] hover:text-[#DC2626] hover:scale-110 active:scale-95 transition-all duration-150",
                  cartAdded && "text-emerald-600 border-emerald-300"
                )}
              >
                {cartAdded ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600 stroke-[2.5]" />
                ) : (
                  <ShoppingCart className="w-3.5 h-3.5 stroke-[1.75]" />
                )}
              </button>

              <button
                type="button"
                onClick={handleWishlist}
                aria-label={wishlisted ? "Retirer des favoris" : "Ajouter aux favoris"}
                className={cn(
                  "w-7.5 h-7.5 rounded-full bg-white border border-[#E2E8F0] shadow-2xs hover:shadow-xs flex items-center justify-center cursor-pointer",
                  "text-[#0F172A] hover:text-[#DC2626] hover:scale-110 active:scale-95 transition-all duration-150",
                  wishlisted && "text-[#DC2626] border-[#DC2626]/30"
                )}
              >
                <Heart
                  className="w-3.5 h-3.5 stroke-[1.75]"
                  fill={wishlisted ? "#DC2626" : "none"}
                />
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ── GRID VIEW MODE (ONE frame only: image frame with mix-blend-multiply) ──
  return (
    <div className={cn("group relative flex flex-col justify-between h-full bg-transparent p-0 transition-all duration-200", className)}>
      <div>
        {/* Product Image Frame: Aspect Ratio 1:1, Surface #F6F8FC with single frame border */}
        <div className="relative aspect-square w-full rounded-xl bg-[#F6F8FC] border border-[#E2E8F0] overflow-hidden flex items-center justify-center transition-all duration-300 group-hover:border-[#0B2A5B]/40 group-hover:shadow-xs">
          <Link
            href={`/product/${product.slug}`}
            className="absolute inset-0 flex items-center justify-center p-2"
            aria-label={`${product.name} — ${formatPrice(product.price)}`}
          >
            {hasImage ? (
              <SafeImage
                src={product.primary_image!}
                alt={product.name}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                className="object-contain mix-blend-multiply transition-transform duration-300 ease-out group-hover:scale-105"
                priority={priority}
                unoptimized
              />
            ) : (
              <ImagePlaceholder />
            )}
          </Link>

          {/* Discount Badge — Top Left */}
          {discountPct > 0 ? (
            <DiscountBadge pct={discountPct} />
          ) : product.is_new_arrival ? (
            <NewBadge />
          ) : null}

          {/* Wishlist Button — Top Right */}
          <div className="absolute top-2 right-2 z-20" aria-label="Favoris">
            <button
              type="button"
              onClick={handleWishlist}
              aria-label={wishlisted ? "Retirer des favoris" : "Ajouter aux favoris"}
              className={cn(
                "w-7.5 h-7.5 sm:w-8 sm:h-8 rounded-full bg-white/95 backdrop-blur-xs border border-slate-200 shadow-2xs hover:shadow-sm flex items-center justify-center cursor-pointer",
                "text-slate-700 hover:text-[#DC2626] hover:scale-110 active:scale-95 transition-all duration-150",
                wishlisted && "text-[#DC2626] border-[#DC2626]/30"
              )}
            >
              <Heart
                className="w-3.5 h-3.5 stroke-[1.75]"
                fill={wishlisted ? "#DC2626" : "none"}
              />
            </button>
          </div>

          {/* Out-of-stock overlay */}
          {isOutOfStock && (
            <div className="absolute inset-0 bg-white/85 backdrop-blur-[2px] flex items-center justify-center pointer-events-none">
              <span className="px-3 py-1 text-[10px] font-bold text-slate-700 bg-slate-100 rounded-md shadow-2xs border border-slate-200">
                Rupture de stock
              </span>
            </div>
          )}
        </div>

        {/* ── Product Details (Below Image) ────────────────────── */}
        <div className="mt-2.5 flex flex-col gap-0.5 px-0.5">
          {/* Small Category Label */}
          <p className="text-[12px] font-medium text-[#475569] uppercase tracking-wider truncate">
            {product.category_name || product.brand_name || "Fournitures"}
          </p>

          {/* Product Title (Truncated to 2 Lines in fixed min-height container) */}
          <Link href={`/product/${product.slug}`} className="block">
            <h3 className="text-[13px] sm:text-[14px] font-medium text-[#0F172A] leading-snug line-clamp-2 min-h-[2.5em] group-hover:text-[#0B2A5B] transition-colors duration-150">
              {formattedTitle}
            </h3>
          </Link>

          {/* Star Rating Component — Only when real reviews exist in DB */}
          {hasRealReviews && (
            <div className="mt-0.5">
              <StarRating
                rating={product.average_rating ?? product.rating_avg}
                count={product.review_count}
              />
            </div>
          )}
        </div>
      </div>

      {/* Pinned Bottom Row: Price + Button pinned to bottom for row alignment */}
      <div className="mt-auto pt-2 flex flex-col gap-2 px-0.5">
        {/* Price: Regular price in ink/navy; only discounted price is red */}
        <div className="flex items-baseline gap-2">
          {discountPct > 0 ? (
            <>
              <span className="text-[14px] sm:text-[15px] font-bold text-[#DC2626] tracking-tight">
                {formatPrice(product.price)}
              </span>
              {product.compare_at_price && (
                <span className="text-[11px] text-[#475569] line-through font-normal">
                  {formatPrice(product.compare_at_price)}
                </span>
              )}
            </>
          ) : (
            <span className="text-[14px] sm:text-[15px] font-bold text-[#0F172A] tracking-tight">
              {formatPrice(product.price)}
            </span>
          )}
        </div>

        {/* Always-Visible Full-Width "Ajouter au panier" Button */}
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={isOutOfStock}
          aria-label={isOutOfStock ? "Rupture de stock" : "Ajouter au panier"}
          className="w-full py-2 px-3 rounded-xl border border-[#DC2626] text-[#DC2626] hover:bg-[#DC2626] hover:text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all duration-150 disabled:opacity-50 disabled:pointer-events-none cursor-pointer select-none active:scale-[0.98]"
        >
          {cartAdded ? (
            <>
              <Check className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Ajouté</span>
            </>
          ) : isOutOfStock ? (
            <span>Épuisé</span>
          ) : (
            <>
              <ShoppingCart className="w-3.5 h-3.5 stroke-[1.75]" />
              <span>Ajouter au panier</span>
            </>
          )}
        </button>
      </div>
    </div>
  )
}

// ── ProductCard Skeleton ───────────────────────────────────────
export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col gap-2.5">
      <div className="aspect-square w-full rounded-xl bg-[#F6F8FC] animate-pulse border border-[#E2E8F0]" />
      <div className="flex flex-col gap-1.5 px-0.5">
        <div className="h-2.5 w-1/3 bg-slate-100 rounded animate-pulse" />
        <div className="h-3.5 w-full bg-slate-100 rounded animate-pulse" />
        <div className="h-2.5 w-1/2 bg-slate-100 rounded animate-pulse" />
        <div className="h-3.5 w-20 bg-slate-100 rounded mt-0.5 animate-pulse" />
      </div>
    </div>
  )
}

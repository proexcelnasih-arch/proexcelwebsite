"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import Link from "next/link"
import {
  Star,
  ShoppingBag,
  Heart,
  Truck,
  ShieldCheck,
  CreditCard,
  Plus,
  Minus,
  ZoomIn,
  Check,
  Play,
  Flame,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
} from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { Breadcrumb } from "@/components/ui/Breadcrumb"
import { ProductCard } from "@/components/products/ProductCard"
import { ProductVideoModal } from "@/components/products/ProductVideoModal"
import { StickyCrossSellWidget } from "@/components/products/StickyCrossSellWidget"
import { RecentPurchaseToast } from "@/components/products/RecentPurchaseToast"
import { SafeImage } from "@/components/ui/SafeImage"
import { formatPrice, calculateDiscount, cn, formatProductTitle } from "@/lib/utils"
import { shippingInfo, whatsappNumber, phone } from "@/lib/site-config"
import { addToCart } from "@/lib/cart"
import { getWishlistProductIds, toggleWishlistProduct } from "@/lib/wishlist"
import type { ProductListItem, ProductWithDetails, ProductVariant, RecentPurchase } from "@/types"

interface ProductDetailViewProps {
  product: ProductWithDetails | any
  relatedProducts?: ProductListItem[]
  /** Real count from order_items in last 24h — 0 means hide the block entirely */
  purchasesTodayCount?: number
  recentPurchases?: RecentPurchase[]
}

type TabKey = "description" | "specifications" | "details" | "shipping"

export function ProductDetailView({
  product,
  relatedProducts = [],
  purchasesTodayCount = 0,
  recentPurchases = [],
}: ProductDetailViewProps) {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [isWishlisted, setIsWishlisted] = useState(false)
  const [isAddedToCart, setIsAddedToCart] = useState(false)
  const [isZoomed, setIsZoomed] = useState(false)
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false)
  const [activeTab, setActiveTab] = useState<TabKey>(
    product.description ? "description" : "specifications"
  )
  const [imgError, setImgError] = useState(false)

  // ── Variant Selection State ──────────────────────────────────
  // Only use REAL database variants — no hardcoded fallback copy ever
  const rawVariants: ProductVariant[] = Array.isArray(product.variants) ? product.variants : []
  const hasVariants = rawVariants.length > 0

  // Group variants by type (e.g. 'Couleur', 'Taille', 'Format')
  const variantGroups = hasVariants
    ? rawVariants.reduce((acc, v) => {
        const type = v.variant_type || "Option"
        if (!acc[type]) acc[type] = []
        acc[type].push(v)
        return acc
      }, {} as Record<string, ProductVariant[]>)
    : {}

  // Selected variant per type (defaults to first in each group)
  const [selectedVariants, setSelectedVariants] = useState<Record<string, ProductVariant>>(() => {
    const initial: Record<string, ProductVariant> = {}
    Object.entries(variantGroups).forEach(([type, group]) => {
      if (group.length > 0) initial[type] = group[0]
    })
    return initial
  })

  // Calculate live effective price based on base price + variant delta
  const selectedVariantDelta = Object.values(selectedVariants).reduce(
    (sum, v) => sum + (Number(v.price_delta) || 0),
    0
  )
  const basePrice = Number(product.price) || 0
  const effectivePrice = Math.max(0, basePrice + selectedVariantDelta)

  const compareAtPrice = product.compare_at_price ? Number(product.compare_at_price) : null
  const effectiveCompareAt = compareAtPrice ? compareAtPrice + selectedVariantDelta : null

  const discountPct =
    effectiveCompareAt && effectiveCompareAt > effectivePrice
      ? calculateDiscount(effectivePrice, effectiveCompareAt)
      : 0

  useEffect(() => {
    setImgError(false)
  }, [selectedImageIndex, product.id])

  useEffect(() => {
    getWishlistProductIds().then((ids) => {
      setIsWishlisted(ids.includes(product.id))
    })
  }, [product.id])

  // ── Gallery: only real images, no duplication padding ──────
  const gallery: string[] =
    Array.isArray(product.images) && product.images.length > 0
      ? product.images.map((img: any) => (typeof img === "string" ? img : img.url)).filter(Boolean)
      : product.primary_image
      ? [product.primary_image]
      : []

  const currentImage = (!imgError && (gallery[selectedImageIndex] || gallery[0])) || ""
  const hasMultipleImages = gallery.length > 1

  const categoryName = product.category?.name || product.category_name || "Boutique"
  const categorySlug =
    product.category?.slug ||
    product.category_name?.toLowerCase().replace(/\s+/g, "-") ||
    "all"
  const brandName = product.brand?.name || product.brand_name
  const stockQty = product.stock_quantity ?? product.stock ?? 10
  const inStock = stockQty > 0
  const ratingScore = product.average_rating || 0
  const reviewCount = product.review_count || 0
  const hasRealReviews = Boolean(reviewCount > 0 && ratingScore > 0)
  const formattedTitle = formatProductTitle(product.name)

  async function handleAddToCart() {
    setIsAddedToCart(true)
    const variantLabel = Object.values(selectedVariants)
      .map((v) => v.label)
      .filter(Boolean)
      .join(", ")

    await addToCart({
      id: product.id,
      name: product.name,
      slug: product.slug,
      price: effectivePrice,
      compare_at_price: effectiveCompareAt,
      image: currentImage,
      quantity: quantity,
      max_quantity: stockQty,
      variant: variantLabel || undefined,
    })
    setTimeout(() => setIsAddedToCart(false), 2000)
  }

  async function handleToggleWishlist() {
    const nextState = await toggleWishlistProduct(product.id)
    setIsWishlisted(nextState)
  }

  const breadcrumbItems = [
    { label: "Accueil", href: "/" },
    { label: categoryName, href: `/category/${categorySlug}` },
    { label: formattedTitle },
  ]

  const tabs: { key: TabKey; label: string }[] = [
    ...(product.description
      ? [{ key: "description" as TabKey, label: "Description détaillée" }]
      : []),
    { key: "specifications", label: "Caractéristiques" },
    { key: "details", label: "Détails & Avantages" },
    { key: "shipping", label: "Livraison & Retours" },
  ]

  // ── Shared cart button class ───────────────────────────────
  const addToCartClass = cn(
    "flex items-center justify-center gap-2.5 rounded-xl font-bold text-sm tracking-wide transition-all duration-150 shadow-xs cursor-pointer select-none",
    isAddedToCart
      ? "bg-emerald-600 text-white"
      : "bg-[#DC2626] hover:bg-red-700 active:bg-red-800 text-white"
  )

  // ── Shared variant pill renderer ───────────────────────────
  function renderVariants() {
    if (!hasVariants) return null
    return (
      <div className="space-y-4">
        {Object.entries(variantGroups).map(([type, groupVariants]) => {
          const currentSelected = selectedVariants[type] || groupVariants[0]
          return (
            <div key={type} className="space-y-2.5">
              <div className="flex items-center justify-between text-xs font-bold text-[#0F172A]">
                <span className="uppercase tracking-wider">{type}</span>
                <span className="text-[#475569] font-medium">{currentSelected?.label}</span>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {groupVariants.map((variant) => {
                  const isSelected = currentSelected?.id === variant.id
                  const delta = Number(variant.price_delta) || 0
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() =>
                        setSelectedVariants((prev) => ({ ...prev, [type]: variant }))
                      }
                      className={cn(
                        "px-4 py-2 rounded-lg text-xs font-semibold transition-all duration-150 cursor-pointer flex items-center gap-2",
                        isSelected
                          ? "bg-[#EEF3FB] text-[#0B2A5B] border-2 border-[#0B2A5B] shadow-2xs"
                          : "bg-white text-[#0F172A] border border-[#CBD5E1] hover:border-[#0B2A5B] hover:bg-[#F6F8FC]"
                      )}
                    >
                      <span>{variant.label}</span>
                      {delta !== 0 && (
                        <span
                          className={cn(
                            "text-[10px] font-semibold px-1.5 py-0.5 rounded",
                            isSelected
                              ? "bg-[#0B2A5B]/10 text-[#0B2A5B]"
                              : "bg-slate-100 text-[#475569]"
                          )}
                        >
                          {delta > 0 ? `+${delta} DH` : `${delta} DH`}
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    )
  }

  return (
    <div className="bg-[#F6F8FC] min-h-screen relative text-[#0F172A]">

      {/* ═══════════════════════════════════════════════════════
          MOBILE LAYOUT (< lg) — dedicated layout
          ═══════════════════════════════════════════════════════ */}
      <div className="lg:hidden">

        {/* Sticky top bar: back arrow + wishlist heart */}
        <div className="sticky top-0 z-30 flex items-center justify-between px-4 py-3 bg-white/95 backdrop-blur-sm border-b border-[#E2E8F0]">
          <Link
            href={`/category/${categorySlug}`}
            className="flex items-center gap-1.5 text-xs font-semibold text-[#0B2A5B] hover:text-[#DC2626] transition-colors"
            aria-label="Retour à la catégorie"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{categoryName}</span>
          </Link>
          <button
            type="button"
            onClick={handleToggleWishlist}
            className={cn(
              "w-9 h-9 rounded-full border flex items-center justify-center transition-colors cursor-pointer",
              isWishlisted
                ? "border-[#DC2626] text-[#DC2626] bg-red-50"
                : "border-[#E2E8F0] text-[#0F172A] bg-white"
            )}
            aria-label={isWishlisted ? "Retirer des favoris" : "Ajouter aux favoris"}
          >
            <Heart className="w-4 h-4" strokeWidth={1.75} fill={isWishlisted ? "currentColor" : "none"} />
          </button>
        </div>

        {/* Full-bleed product image with pagination dots */}
        <div className="relative w-full aspect-square bg-[#F6F8FC] overflow-hidden flex items-center justify-center">
          {discountPct > 0 && (
            <span className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded-md bg-[#DC2626] text-white font-bold text-xs shadow-md select-none">
              -{discountPct}%
            </span>
          )}
          {product.video_url && (
            <button
              type="button"
              onClick={() => setIsVideoModalOpen(true)}
              className="absolute top-3 right-3 z-10 px-3 py-1.5 rounded-full bg-[#0B2A5B]/90 text-white text-xs font-bold flex items-center gap-1.5 shadow-md cursor-pointer"
              aria-label="Regarder la vidéo"
            >
              <Play className="w-3 h-3 fill-current text-white" />
              <span>Vidéo</span>
            </button>
          )}
          {currentImage ? (
            <SafeImage
              src={currentImage}
              alt={product.name}
              fill
              priority
              sizes="100vw"
              className="object-contain mix-blend-multiply p-6"
              unoptimized
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-[#475569] text-sm">
              Pas d&apos;image disponible
            </div>
          )}

          {/* Pagination dots */}
          {hasMultipleImages && (
            <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5">
              {gallery.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setSelectedImageIndex(i)}
                  className={cn(
                    "rounded-full transition-all duration-150 cursor-pointer",
                    selectedImageIndex === i
                      ? "w-5 h-1.5 bg-[#0B2A5B]"
                      : "w-1.5 h-1.5 bg-[#CBD5E1]"
                  )}
                  aria-label={`Image ${i + 1}`}
                />
              ))}
            </div>
          )}

          {/* Prev/Next arrows */}
          {hasMultipleImages && (
            <>
              <button
                type="button"
                onClick={() => setSelectedImageIndex((p) => Math.max(0, p - 1))}
                disabled={selectedImageIndex === 0}
                className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 shadow flex items-center justify-center disabled:opacity-30 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setSelectedImageIndex((p) => Math.min(gallery.length - 1, p + 1))}
                disabled={selectedImageIndex === gallery.length - 1}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 shadow flex items-center justify-center disabled:opacity-30 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </>
          )}
        </div>

        {/* Mobile product info */}
        <div className="bg-white px-4 pt-5 pb-36 space-y-5">
          {/* Category + Brand */}
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#475569]">{categoryName}</span>
            {brandName && (
              <>
                <span className="text-[#CBD5E1]">•</span>
                <span className="text-[11px] font-semibold text-[#0B2A5B]">{brandName}</span>
              </>
            )}
          </div>

          {/* Title: full title without truncation */}
          <h1 className="text-xl sm:text-2xl font-semibold text-[#0F172A] leading-tight">{formattedTitle}</h1>

          {/* Stars — Only when real reviews exist */}
          {hasRealReviews && (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={cn(
                      "w-3.5 h-3.5",
                      s <= Math.round(ratingScore)
                        ? "fill-[#F59E0B] text-[#F59E0B]"
                        : "fill-slate-200 text-slate-200"
                    )}
                    strokeWidth={1.5}
                  />
                ))}
              </div>
              <span className="text-xs font-bold text-[#0F172A]">{ratingScore.toFixed(1)}</span>
              <span className="text-xs text-[#475569]">({reviewCount} avis)</span>
            </div>
          )}

          {/* Price */}
          <div className="flex items-baseline gap-3 flex-wrap">
            <span className={cn(
              "text-3xl font-bold tracking-tight",
              discountPct > 0 ? "text-[#DC2626]" : "text-[#0F172A]"
            )}>
              {formatPrice(effectivePrice)}
            </span>
            {discountPct > 0 && effectiveCompareAt && (
              <span className="text-lg text-[#475569] line-through font-normal">{formatPrice(effectiveCompareAt)}</span>
            )}
            {discountPct > 0 && (
              <span className="px-2.5 py-1 text-xs font-semibold text-red-700 bg-red-50 rounded-md">
                Économisez {discountPct}%
              </span>
            )}
          </div>

          {/* Short description */}
          {product.short_description && (
            <p className="text-sm text-[#475569] leading-relaxed">{product.short_description}</p>
          )}

          {/* Variants */}
          {renderVariants()}

          {/* Social proof — only when real count > 0 */}
          {purchasesTodayCount > 0 && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-[#EEF3FB] border border-[#0B2A5B]/15">
              <Flame className="w-4 h-4 text-[#DC2626] fill-[#DC2626] shrink-0" />
              <span className="text-xs font-semibold text-[#0F172A]">
                <strong>{purchasesTodayCount} personnes</strong> ont commandé ce produit aujourd&apos;hui
              </span>
            </div>
          )}

          {/* Trust badges — 3 clean bullets from site-config */}
          <div className="grid grid-cols-3 gap-2 pt-2">
            {[
              { Icon: Truck, label: "Livraison Maroc", sub: shippingInfo.deliveryDelay },
              { Icon: CreditCard, label: "Paiement livraison", sub: "À réception" },
              { Icon: MessageCircle, label: "Support WhatsApp", sub: "Assistance rapide" },
            ].map(({ Icon, label, sub }) => (
              <div key={label} className="flex flex-col items-center text-center gap-1 p-2 rounded-xl bg-[#F6F8FC] border border-[#E2E8F0]">
                <Icon className="w-5 h-5 text-[#0B2A5B]" strokeWidth={1.75} />
                <p className="text-[10px] font-bold text-[#0F172A] leading-tight">{label}</p>
                <p className="text-[9px] text-[#475569]">{sub}</p>
              </div>
            ))}
          </div>

          {/* Inline Cross-sell for mobile */}
          <StickyCrossSellWidget
            relatedProduct={relatedProducts[0] || null}
            currentProductId={product.id}
          />
        </div>

        {/* ── Pinned bottom buy bar ──────────────────────────── */}
        <div className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-[#E2E8F0] px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-4px_20px_rgba(0,0,0,0.06)]">
          <div className="flex items-center gap-3">
            {/* Quantity stepper */}
            <div className="flex items-center border border-[#CBD5E1] rounded-xl bg-[#F6F8FC] h-12 shrink-0">
              <button
                type="button"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                disabled={quantity <= 1}
                className="w-10 h-full flex items-center justify-center text-[#475569] disabled:opacity-30 cursor-pointer"
              >
                <Minus className="w-4 h-4" strokeWidth={2} />
              </button>
              <span className="w-8 text-center font-bold text-sm text-[#0F172A] select-none">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity(quantity + 1)}
                className="w-10 h-full flex items-center justify-center text-[#475569] cursor-pointer"
              >
                <Plus className="w-4 h-4" strokeWidth={2} />
              </button>
            </div>

            {/* Add to cart CTA */}
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={handleAddToCart}
              disabled={!inStock}
              className={cn(addToCartClass, "flex-1 h-12 px-4")}
            >
              {isAddedToCart ? (
                <>
                  <Check className="w-4 h-4" strokeWidth={2.5} />
                  <span>Ajouté !</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4" strokeWidth={1.75} />
                  <span>{inStock ? "Ajouter au panier" : "Rupture de stock"}</span>
                </>
              )}
            </motion.button>
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════
          DESKTOP LAYOUT (≥ lg)
          ═══════════════════════════════════════════════════════ */}
      <div className="hidden lg:block py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Breadcrumb */}
          <div className="mb-6">
            <Breadcrumb items={breadcrumbItems} />
          </div>

          {/* Main Product Box */}
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 lg:p-8 shadow-xs mb-10">
            <div className="grid grid-cols-12 gap-8 lg:gap-10 items-start">

              {/* LEFT — Gallery */}
              <div className="col-span-6 flex flex-col gap-4 sticky top-24">

                {/* Main image */}
                <div className="relative aspect-square bg-[#F6F8FC] border border-[#E2E8F0] rounded-2xl overflow-hidden group shadow-2xs flex items-center justify-center p-6">

                  {/* SALE badge — only when a real discount exists */}
                  {discountPct > 0 && (
                    <span className="absolute top-4 left-4 z-10 px-2.5 py-1 rounded-md bg-[#DC2626] text-white font-bold text-xs shadow-md select-none">
                      -{discountPct}%
                    </span>
                  )}

                  {product.video_url && (
                    <button
                      type="button"
                      onClick={() => setIsVideoModalOpen(true)}
                      className="absolute top-4 right-4 z-10 px-3 py-1.5 rounded-full bg-[#0B2A5B]/90 hover:bg-[#0B2A5B] text-white text-xs font-bold flex items-center gap-1.5 backdrop-blur-sm transition-all shadow-md cursor-pointer hover:scale-105"
                      aria-label="Regarder la vidéo de démonstration"
                    >
                      <Play className="w-3.5 h-3.5 fill-current text-white" />
                      <span>Vidéo</span>
                    </button>
                  )}

                  {currentImage ? (
                    <SafeImage
                      src={currentImage}
                      alt={product.name}
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 45vw"
                      className={cn(
                        "object-contain mix-blend-multiply p-6 sm:p-8 transition-transform duration-300 ease-out",
                        isZoomed ? "scale-130 cursor-zoom-out" : "group-hover:scale-105 cursor-zoom-in"
                      )}
                      unoptimized
                      onClick={() => setIsZoomed(!isZoomed)}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[#475569]">
                      Pas d&apos;image disponible
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => setIsZoomed(!isZoomed)}
                    className="absolute bottom-4 right-4 p-2.5 rounded-full bg-white text-[#0F172A] border border-[#E2E8F0] shadow-md hover:bg-[#F6F8FC] transition-all opacity-0 group-hover:opacity-100 cursor-pointer"
                    aria-label="Agrandir l'image"
                  >
                    <ZoomIn className="w-4 h-4" strokeWidth={2} />
                  </button>
                </div>

                {/* Thumbnails — only when multiple real images exist */}
                {hasMultipleImages && (
                  <div className="grid grid-cols-4 gap-3 pt-1">
                    {gallery.slice(0, 4).map((img, idx) => {
                      const isSelected = selectedImageIndex === idx
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setSelectedImageIndex(idx)}
                          className={cn(
                            "relative aspect-square rounded-xl overflow-hidden border bg-[#F6F8FC] transition-all duration-150 cursor-pointer p-1.5",
                            isSelected
                              ? "border-[#0B2A5B] ring-2 ring-[#0B2A5B]/20 shadow-2xs"
                              : "border-[#E2E8F0] opacity-75 hover:opacity-100 hover:border-[#0B2A5B]"
                          )}
                          aria-label={`Sélectionner vue produit ${idx + 1}`}
                        >
                          <SafeImage
                            src={img}
                            alt={`${product.name} miniature ${idx + 1}`}
                            fill
                            sizes="120px"
                            unoptimized
                            className="object-contain mix-blend-multiply p-1"
                          />
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>

              {/* RIGHT — Product Details */}
              <div className="col-span-6 flex flex-col pt-1">

                {/* Category & Brand */}
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#475569]">{categoryName}</span>
                  {brandName && (
                    <>
                      <span className="text-[#CBD5E1]">•</span>
                      <span className="text-xs font-semibold text-[#0B2A5B]">{brandName}</span>
                    </>
                  )}
                </div>

                {/* Title: full title without truncation */}
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-semibold text-[#0F172A] leading-tight mb-3 tracking-tight">
                  {formattedTitle}
                </h1>

                {/* Stars — Only when real reviews exist */}
                {hasRealReviews && (
                  <div className="flex items-center gap-2 mb-4 pb-3 border-b border-[#E2E8F0]">
                    <div className="flex items-center gap-1" aria-label={`Note: ${ratingScore} sur 5`}>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={cn(
                            "w-4 h-4",
                            star <= Math.round(ratingScore)
                              ? "fill-[#F59E0B] text-[#F59E0B]"
                              : "fill-slate-200 text-slate-200"
                          )}
                          strokeWidth={1.5}
                        />
                      ))}
                    </div>
                    <span className="text-sm font-bold text-[#0F172A]">{ratingScore.toFixed(1)}</span>
                    <span className="text-xs text-[#475569] font-medium">({reviewCount} avis vérifiés)</span>
                  </div>
                )}

                {/* Price */}
                <div className="mb-6 flex items-baseline gap-3 flex-wrap">
                  <span className={cn(
                    "text-3xl sm:text-4xl font-bold tracking-tight",
                    discountPct > 0 ? "text-[#DC2626]" : "text-[#0F172A]"
                  )}>
                    {formatPrice(effectivePrice)}
                  </span>
                  {discountPct > 0 && effectiveCompareAt && (
                    <span className="text-xl text-[#475569] line-through font-normal">
                      {formatPrice(effectiveCompareAt)}
                    </span>
                  )}
                  {discountPct > 0 && (
                    <span className="px-2.5 py-1 text-xs font-semibold text-red-700 bg-red-50 rounded-md">
                      Économisez {discountPct}%
                    </span>
                  )}
                </div>

                {/* Short description */}
                {product.short_description && (
                  <p className="text-sm text-[#475569] leading-relaxed mb-6">{product.short_description}</p>
                )}

                {/* Variants — only when product has real variant rows */}
                {hasVariants && (
                  <div className="mb-6">
                    {renderVariants()}
                  </div>
                )}

                {/* Cart Actions */}
                <div className="space-y-4 mb-6">
                  <div className="flex items-center gap-3">

                    {/* Quantity selector */}
                    <div className="flex items-center border border-[#CBD5E1] rounded-xl bg-[#F6F8FC] h-12 shrink-0">
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.85 }}
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        disabled={quantity <= 1}
                        className="w-11 h-full flex items-center justify-center text-[#475569] hover:text-[#0F172A] disabled:opacity-30 cursor-pointer"
                        aria-label="Diminuer la quantité"
                      >
                        <Minus className="w-4 h-4" strokeWidth={2} />
                      </motion.button>
                      <span className="w-10 text-center font-bold text-sm text-[#0F172A] select-none">
                        {quantity}
                      </span>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.85 }}
                        onClick={() => setQuantity(quantity + 1)}
                        className="w-11 h-full flex items-center justify-center text-[#475569] hover:text-[#0F172A] cursor-pointer"
                        aria-label="Augmenter la quantité"
                      >
                        <Plus className="w-4 h-4" strokeWidth={2} />
                      </motion.button>
                    </div>

                    {/* Add to Cart — Solid Red-600 */}
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.98 }}
                      onClick={handleAddToCart}
                      disabled={!inStock}
                      className={cn(addToCartClass, "flex-1 h-12 px-6")}
                    >
                      {isAddedToCart ? (
                        <>
                          <Check className="w-5 h-5" strokeWidth={2.5} />
                          <span>Ajouté au panier !</span>
                        </>
                      ) : (
                        <>
                          <ShoppingBag className="w-5 h-5" strokeWidth={1.75} />
                          <span>{inStock ? "Ajouter au panier" : "Rupture de stock"}</span>
                        </>
                      )}
                    </motion.button>

                    {/* Wishlist */}
                    <button
                      type="button"
                      onClick={handleToggleWishlist}
                      className={cn(
                        "w-12 h-12 rounded-xl border flex items-center justify-center transition-colors shrink-0 cursor-pointer shadow-2xs",
                        isWishlisted
                          ? "border-[#DC2626] text-[#DC2626] bg-red-50"
                          : "border-[#E2E8F0] text-[#0F172A] hover:border-[#0B2A5B] bg-white"
                      )}
                      aria-label={isWishlisted ? "Retirer des favoris" : "Ajouter aux favoris"}
                    >
                      <Heart className="w-5 h-5" strokeWidth={1.75} fill={isWishlisted ? "currentColor" : "none"} />
                    </button>
                  </div>
                </div>

                {/* Social proof — only when real count > 0, no fake initials */}
                {purchasesTodayCount > 0 && (
                  <div className="flex items-center gap-3 p-3.5 rounded-xl bg-[#EEF3FB] border border-[#0B2A5B]/15 mb-6">
                    <Flame className="w-4 h-4 text-[#DC2626] fill-[#DC2626] shrink-0" />
                    <span className="text-xs font-semibold text-[#0F172A]">
                      <strong>{purchasesTodayCount} personnes</strong> ont commandé ce produit aujourd&apos;hui
                    </span>
                  </div>
                )}

                {/* Trust badges — 3 clean bullets from site-config */}
                <div className="space-y-3 pt-3 border-t border-[#E2E8F0]">
                  <div className="flex items-center gap-3 text-xs text-[#0F172A]">
                    <div className="w-8 h-8 rounded-full bg-[#EEF3FB] flex items-center justify-center shrink-0 text-[#0B2A5B]">
                      <Truck className="w-4 h-4" strokeWidth={2} />
                    </div>
                    <div>
                      <p className="font-bold text-[#0F172A]">Livraison rapide partout au Maroc</p>
                      <p className="text-[11px] text-[#475569]">Délai {shippingInfo.deliveryDelay}, expédition soignée</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 text-xs text-[#0F172A]">
                    <div className="w-8 h-8 rounded-full bg-[#EEF3FB] flex items-center justify-center shrink-0 text-[#0B2A5B]">
                      <CreditCard className="w-4 h-4" strokeWidth={2} />
                    </div>
                    <div>
                      <p className="font-bold text-[#0F172A]">Paiement à la livraison</p>
                      <p className="text-[11px] text-[#475569]">Réglez en espèces à réception de votre colis</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 text-xs text-[#0F172A]">
                    <div className="w-8 h-8 rounded-full bg-[#EEF3FB] flex items-center justify-center shrink-0 text-[#0B2A5B]">
                      <MessageCircle className="w-4 h-4" strokeWidth={2} />
                    </div>
                    <div>
                      <p className="font-bold text-[#0F172A]">Support WhatsApp</p>
                      <a
                        href={`https://wa.me/${whatsappNumber}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[11px] text-[#0B2A5B] hover:text-[#DC2626] underline font-medium"
                      >
                        Assistance directe au {phone}
                      </a>
                    </div>
                  </div>
                </div>

                {/* Inline "Complétez votre pack" widget */}
                <StickyCrossSellWidget
                  relatedProduct={relatedProducts[0] || null}
                  currentProductId={product.id}
                />

              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 sm:p-8 shadow-xs mb-10">
            <div className="flex items-center gap-2 sm:gap-4 border-b border-[#E2E8F0] overflow-x-auto scrollbar-none pb-px mb-6">
              {tabs.map((tab) => {
                const isActive = activeTab === tab.key
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveTab(tab.key)}
                    className={cn(
                      "pb-3.5 px-3 sm:px-5 font-semibold text-xs sm:text-sm whitespace-nowrap transition-all relative cursor-pointer",
                      isActive ? "text-[#0B2A5B]" : "text-[#475569] hover:text-[#0B2A5B]"
                    )}
                  >
                    <span>{tab.label}</span>
                    {isActive && (
                      <motion.div
                        layoutId="activeTabIndicator"
                        className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#0B2A5B]"
                      />
                    )}
                  </button>
                )
              })}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
                className="text-xs sm:text-sm text-[#475569] leading-relaxed space-y-4"
              >
                {activeTab === "description" && product.description && (
                  <div>
                    <h4 className="font-bold text-[#0F172A] text-sm sm:text-base mb-2">À propos de ce produit</h4>
                    <p>{product.description}</p>
                  </div>
                )}
                {activeTab === "specifications" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl">
                    <div className="p-3 bg-[#F6F8FC] rounded-xl border border-[#E2E8F0] flex justify-between">
                      <span className="font-semibold text-[#475569]">Marque :</span>
                      <span className="font-bold text-[#0F172A]">{brandName || "ProExcel"}</span>
                    </div>
                    <div className="p-3 bg-[#F6F8FC] rounded-xl border border-[#E2E8F0] flex justify-between">
                      <span className="font-semibold text-[#475569]">Rayon :</span>
                      <span className="font-bold text-[#0F172A]">{categoryName}</span>
                    </div>
                    <div className="p-3 bg-[#F6F8FC] rounded-xl border border-[#E2E8F0] flex justify-between">
                      <span className="font-semibold text-[#475569]">SKU :</span>
                      <span className="font-mono text-[#0F172A]">{product.sku || product.slug}</span>
                    </div>
                    <div className="p-3 bg-[#F6F8FC] rounded-xl border border-[#E2E8F0] flex justify-between">
                      <span className="font-semibold text-[#475569]">Disponibilité :</span>
                      <span className={cn("font-bold", inStock ? "text-emerald-700" : "text-[#DC2626]")}>
                        {inStock ? "En stock" : "Rupture de stock"}
                      </span>
                    </div>
                  </div>
                )}
                {activeTab === "details" && (
                  <ul className="list-disc pl-5 space-y-2 text-[#475569]">
                    <li>Fabrication certifiée selon les standards de qualité supérieurs.</li>
                    <li>Parfaitement adapté aux besoins scolaires et professionnels.</li>
                    <li>Emballage renforcé et sécurisé pour l&apos;expédition.</li>
                  </ul>
                )}
                {activeTab === "shipping" && (
                  <div className="space-y-3 text-[#475569]">
                    <p><strong className="text-[#0F172A]">Délai de livraison :</strong> {shippingInfo.deliveryDelay} ouvrables sur tout le Maroc.</p>
                    <p><strong className="text-[#0F172A]">Frais de port :</strong> Gratuits dès {shippingInfo.freeShippingThreshold} DH d&apos;achats (sinon {shippingInfo.shippingFee} DH).</p>
                    <p><strong className="text-[#0F172A]">Paiement :</strong> En espèces au livreur après inspection du colis.</p>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Related Products */}
          {relatedProducts.length > 0 && (
            <div className="mb-14">
              <h2 className="text-xl sm:text-2xl font-semibold text-[#0B2A5B] mb-6">Produits Similaires</h2>
              <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                {relatedProducts.map((prod) => (
                  <ProductCard key={prod.id} product={prod} />
                ))}
              </div>
            </div>
          )}

        </div>
      </div>

      {/* Video Modal */}
      {product.video_url && (
        <ProductVideoModal
          open={isVideoModalOpen}
          onClose={() => setIsVideoModalOpen(false)}
          videoUrl={product.video_url}
          productName={product.name}
        />
      )}

      {recentPurchases.length > 0 && <RecentPurchaseToast purchases={recentPurchases} />}
    </div>
  )
}

// ── Export <ProductPage/> alias for convenience ─────────────────
export const ProductPage = ProductDetailView

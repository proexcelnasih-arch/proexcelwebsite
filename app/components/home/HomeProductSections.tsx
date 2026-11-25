"use client"

import { useState } from "react"
import Link from "next/link"
import { motion, useReducedMotion } from "framer-motion"
import { ProductCard, ProductCardSkeleton } from "@/components/products/ProductCard"
import { SectionHeader } from "@/components/ui/SectionHeader"
import { cn } from "@/lib/utils"
import type { ProductListItem } from "@/types"

// ── ProductGrid ────────────────────────────────────────────────
interface ProductGridProps {
  products: ProductListItem[]
  loading?: boolean
  skeletonCount?: number
}

function ProductGrid({ products, loading = false, skeletonCount = 4 }: ProductGridProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 lg:gap-5">
        {Array.from({ length: skeletonCount }).map((_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 lg:gap-5">
      {products.map((product, index) => (
        <ProductCard
          key={product.id}
          product={product}
          priority={index < 4}
        />
      ))}
    </div>
  )
}

// ── HomeBestSellers ────────────────────────────────────────────
interface HomeProductSectionProps {
  products: ProductListItem[]
  loading?: boolean
  eyebrow?: string | null
  title?: string | null
  subtitle?: string | null
}

export function HomeBestSellers({
  products,
  loading,
  eyebrow,
  title,
  subtitle,
}: HomeProductSectionProps) {
  const shouldReduceMotion = useReducedMotion()

  // If a section has fewer than 4 products, hide it instead of rendering a sparse row (Task 5)
  if (!products || products.length < 4) {
    return null
  }

  const [activeTab, setActiveTab] = useState("all")

  const tabs = [
    { id: "all", label: "Tous" },
    { id: "papeterie", label: "Papeterie" },
    { id: "livres", label: "Livres Scolaires" },
    { id: "fournitures", label: "Fournitures" },
  ]

  const tabFiltered = products.filter((p) => {
    const cat = (p.category_name ?? p.product_type).toLowerCase()
    return cat.includes(activeTab)
  })

  // If a tab has fewer than 4 products, fall back to showing all products so row is never sparse
  const filteredProducts =
    activeTab === "all" || tabFiltered.length < 4 ? products : tabFiltered

  return (
    <motion.section
      initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
      whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4 }}
      className="py-10 lg:py-16 bg-[#F6F8FC] border-b border-[#E2E8F0]"
      aria-labelledby="bestsellers-heading"
    >
      <div className="container-site">
        {/* Header with Category Tabs */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#0B2A5B] mb-1.5">
              {eyebrow || "Sélection populaire"}
            </p>
            <h2 id="bestsellers-heading" className="text-2xl sm:text-3xl font-display font-bold text-[#0F172A] tracking-tight">
              {title || "Produits Populaires"}
            </h2>
            {subtitle && (
              <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-xl">
                {subtitle}
              </p>
            )}
          </div>

          {/* Filter Tabs */}
          <div className="flex items-center gap-1.5 scroll-x pb-1 sm:pb-0">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={cn(
                  "px-3.5 py-1.5 text-xs font-bold rounded-full transition-all whitespace-nowrap cursor-pointer",
                  activeTab === t.id
                    ? "bg-[#DC2626] text-white shadow-xs"
                    : "bg-white border border-[#E2E8F0] text-[#475569] hover:text-[#0B2A5B]"
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <ProductGrid products={filteredProducts} loading={loading} />

        {/* Mobile see-all link */}
        <div className="mt-8 text-center sm:hidden">
          <Link
            href="/boutique?sort=bestselling"
            className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#DC2626]"
          >
            Voir toute la sélection →
          </Link>
        </div>
      </div>
    </motion.section>
  )
}

// ── HomeNewArrivals ───────────────────────────────────────────
export function HomeNewArrivals({
  products,
  loading,
  eyebrow,
  title,
  subtitle,
}: HomeProductSectionProps) {
  const shouldReduceMotion = useReducedMotion()

  // If a section has fewer than 4 products, hide it instead of rendering a sparse row (Task 5)
  if (!products || products.length < 4) {
    return null
  }

  return (
    <motion.section
      initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
      whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4 }}
      className="py-10 lg:py-16 bg-white border-b border-[#E2E8F0]"
      aria-labelledby="new-arrivals-heading"
    >
      <div className="container-site">
        <SectionHeader
          id="new-arrivals-heading"
          eyebrow={eyebrow || "Dernières arrivées"}
          title={title || "Nouveautés"}
          subtitle={subtitle || undefined}
          href="/nouveautes"
          linkLabel="Voir tout"
        />
        <ProductGrid products={products} loading={loading} />
        <div className="mt-6 text-center sm:hidden">
          <Link
            href="/nouveautes"
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#DC2626]"
          >
            Voir toutes les nouveautés →
          </Link>
        </div>
      </div>
    </motion.section>
  )
}

// ── HomeBestOffers ─────────────────────────────────────────────
export function HomeBestOffers({
  products,
  loading,
  eyebrow,
  title,
  subtitle,
}: HomeProductSectionProps) {
  const shouldReduceMotion = useReducedMotion()

  // If a section has fewer than 4 products, hide it instead of rendering a sparse row (Task 5)
  if (!products || products.length < 4) {
    return null
  }

  return (
    <motion.section
      initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
      whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4 }}
      className="py-10 lg:py-16 bg-[#F6F8FC] border-b border-[#E2E8F0]"
      aria-labelledby="offers-heading"
    >
      <div className="container-site">
        <SectionHeader
          id="offers-heading"
          eyebrow={eyebrow || "Sélection à prix réduit"}
          title={title || "Promotions"}
          subtitle={subtitle || undefined}
          href="/meilleures-offres"
          linkLabel="Toutes les promotions"
        />
        <ProductGrid products={products} loading={loading} />
        <div className="mt-6 text-center sm:hidden">
          <Link
            href="/meilleures-offres"
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#DC2626]"
          >
            Voir toutes les offres →
          </Link>
        </div>
      </div>
    </motion.section>
  )
}

"use client"

import React, { useState, useMemo } from "react"
import Link from "next/link"
import {
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  List,
  RotateCcw,
  X,
  ChevronDown,
} from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { ProductCard } from "@/components/products/ProductCard"
import { cn } from "@/lib/utils"
import type { ProductListItem } from "@/types"

export interface ShopCatalogProps {
  title: string
  subtitle?: string
  initialCategory?: string
  initialBrand?: string
  allProducts: ProductListItem[]
  availableCategories?: string[]
  availableBrands?: string[]
  breadcrumbItems: { label: string; href?: string }[]
  subcategories?: { name: string; slug: string }[]
  parentCategory?: { name: string; slug: string }
}

const DEFAULT_CATEGORIES = [
  "Livres Scolaires",
  "Papeterie",
  "Fournitures Scolaires",
  "Arts & Créativité",
  "Livres",
  "Bureau",
]

const DEFAULT_BRANDS = [
  "Clairefontaine",
  "BIC",
  "Maped",
  "Faber-Castell",
  "Casio",
  "Oxford",
  "Stabilo",
  "Hachette",
  "Pilot",
]

export function ShopCatalog({
  title,
  subtitle,
  initialCategory,
  initialBrand,
  allProducts,
  availableCategories,
  availableBrands,
  breadcrumbItems,
  subcategories,
  parentCategory,
}: ShopCatalogProps) {
  // Multi-select categories state
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    initialCategory ? [initialCategory] : []
  )
  const [selectedBrands, setSelectedBrands] = useState<string[]>(
    initialBrand ? [initialBrand] : []
  )
  const [inStockOnly, setInStockOnly] = useState(false)
  const [sortBy, setSortBy] = useState<string>("popular")
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false)
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const [currentPage, setCurrentPage] = useState(1)

  // 12 products per page (4 horizontal columns x 3 vertical rows)
  const pageSize = 12

  // Dynamically calculate the highest price in the catalog (rounded up to nearest 100)
  const dynamicMaxPrice = useMemo(() => {
    if (!allProducts || allProducts.length === 0) return 2000
    const highest = Math.max(...allProducts.map((p) => Number(p.price) || 0))
    return Math.max(500, Math.ceil(highest / 100) * 100)
  }, [allProducts])

  // Custom user-selected max price (null = default to dynamicMaxPrice)
  const [userMaxPrice, setUserMaxPrice] = useState<number | null>(null)
  const effectiveMaxPrice = userMaxPrice ?? dynamicMaxPrice

  const categoryOptions =
    availableCategories && availableCategories.length > 0
      ? availableCategories
      : DEFAULT_CATEGORIES

  const brandOptions =
    availableBrands && availableBrands.length > 0 ? availableBrands : DEFAULT_BRANDS

  // ── Multi-select Category Filter with OR Logic ────────────────
  const filteredProducts = useMemo(() => {
    return allProducts
      .filter((product) => {
        // Multi-select Category (OR Logic)
        if (selectedCategories.length > 0) {
          const matchesCategory = selectedCategories.some((cat) => {
            const catLower = cat.toLowerCase()
            const prodCatLower = product.category_name?.toLowerCase()
            if (prodCatLower === catLower) return true
            // If the selected category is the current page title/parent and product belongs to one of its subcategories
            if (
              subcategories &&
              subcategories.length > 0 &&
              catLower === title.toLowerCase() &&
              subcategories.some((s) => s.name.toLowerCase() === prodCatLower)
            ) {
              return true
            }
            return false
          })
          if (!matchesCategory) return false
        }
        // Brand Filter
        if (
          selectedBrands.length > 0 &&
          (!product.brand_name ||
            !selectedBrands.some(
              (b) => b.toLowerCase() === product.brand_name?.toLowerCase()
            ))
        ) {
          return false
        }
        // Stock Filter
        const inStock =
          product.stock !== undefined && product.stock !== null
            ? product.stock > 0
            : true
        if (inStockOnly && !inStock) {
          return false
        }
        // Price Filter
        if (product.price > effectiveMaxPrice) {
          return false
        }
        return true
      })
      .sort((a, b) => {
        if (sortBy === "price-asc") return a.price - b.price
        if (sortBy === "price-desc") return b.price - a.price
        if (sortBy === "rating")
          return (
            (b.average_rating ?? b.rating_avg ?? 0) -
            (a.average_rating ?? a.rating_avg ?? 0)
          )
        if (sortBy === "newest")
          return (b.is_new_arrival ? 1 : 0) - (a.is_new_arrival ? 1 : 0)
        // Default popular / bestseller
        return (b.is_bestseller ? 1 : 0) - (a.is_bestseller ? 1 : 0)
      })
  }, [
    allProducts,
    selectedCategories,
    selectedBrands,
    inStockOnly,
    effectiveMaxPrice,
    sortBy,
  ])

  // Pagination slice (12 items: 4 columns x 3 rows)
  const totalPages = Math.ceil(filteredProducts.length / pageSize) || 1
  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  )

  function resetFilters() {
    setSelectedCategories([])
    setSelectedBrands([])
    setInStockOnly(false)
    setUserMaxPrice(null)
    setSortBy("popular")
    setCurrentPage(1)
  }

  const hasActiveFilters =
    selectedCategories.length > 0 ||
    selectedBrands.length > 0 ||
    inStockOnly ||
    (userMaxPrice !== null && userMaxPrice < dynamicMaxPrice)

  // Quick category toggle from pills
  function handleQuickCategoryPill(cat: string | null) {
    if (!cat) {
      setSelectedCategories([])
    } else {
      setSelectedCategories([cat])
    }
    setCurrentPage(1)
  }

  // ── Filter Sidebar Content (Minimalist & Clean White) ─────────
  const filterControls = (
    <div className="flex flex-col gap-7">
      {/* Reset Filter Button */}
      {hasActiveFilters && (
        <button
          type="button"
          onClick={resetFilters}
          className="flex items-center gap-1.5 text-xs font-medium text-[#DC2626] hover:text-red-700 self-start cursor-pointer transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.75} />
          <span>
            Réinitialiser les filtres (
            {selectedCategories.length +
              selectedBrands.length +
              (inStockOnly ? 1 : 0) +
              (userMaxPrice !== null ? 1 : 0)}
            )
          </span>
        </button>
      )}

      {/* Categories Group */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B2A5B]">
            Catégories
          </h3>
          {selectedCategories.length > 0 && (
            <span className="text-[10px] font-semibold text-[#DC2626] bg-[#DC2626]/10 px-2 py-0.5 rounded-full">
              {selectedCategories.length}
            </span>
          )}
        </div>
        <div className="space-y-2 max-h-60 overflow-y-auto pr-1 scrollbar-thin">
          {categoryOptions.map((cat) => {
            const isChecked = selectedCategories.includes(cat)
            return (
              <label
                key={cat}
                className="flex items-center gap-2.5 text-xs text-[#475569] hover:text-[#0B2A5B] cursor-pointer select-none group transition-colors"
              >
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => {
                    setSelectedCategories((prev) =>
                      isChecked ? prev.filter((c) => c !== cat) : [...prev, cat]
                    )
                    setCurrentPage(1)
                  }}
                  className="w-4 h-4 rounded-[4px] border-[#CBD5E1] text-[#0B2A5B] focus:ring-[#0B2A5B] accent-[#0B2A5B] cursor-pointer"
                />
                <span
                  className={cn(
                    "transition-colors",
                    isChecked ? "font-semibold text-[#0B2A5B]" : "font-normal"
                  )}
                >
                  {cat}
                </span>
              </label>
            )
          })}
        </div>
      </div>

      {/* Brands Group */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B2A5B]">
            Marques
          </h3>
          {selectedBrands.length > 0 && (
            <span className="text-[10px] font-semibold text-[#DC2626] bg-[#DC2626]/10 px-2 py-0.5 rounded-full">
              {selectedBrands.length}
            </span>
          )}
        </div>
        <div className="space-y-2 max-h-52 overflow-y-auto pr-1 scrollbar-thin">
          {brandOptions.map((brand) => {
            const isChecked = selectedBrands.includes(brand)
            return (
              <label
                key={brand}
                className="flex items-center gap-2.5 text-xs text-[#475569] hover:text-[#0B2A5B] cursor-pointer select-none group transition-colors"
              >
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => {
                    setSelectedBrands((prev) =>
                      isChecked ? prev.filter((b) => b !== brand) : [...prev, brand]
                    )
                    setCurrentPage(1)
                  }}
                  className="w-4 h-4 rounded-[4px] border-[#CBD5E1] text-[#0B2A5B] focus:ring-[#0B2A5B] accent-[#0B2A5B] cursor-pointer"
                />
                <span
                  className={cn(
                    "transition-colors",
                    isChecked ? "font-semibold text-[#0B2A5B]" : "font-normal"
                  )}
                >
                  {brand}
                </span>
              </label>
            )
          })}
        </div>
      </div>

      {/* In Stock Filter */}
      <div>
        <label className="flex items-center justify-between cursor-pointer select-none group">
          <span className="text-xs font-bold uppercase tracking-wider text-[#0B2A5B]">
            En stock uniquement
          </span>
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => {
              setInStockOnly(e.target.checked)
              setCurrentPage(1)
            }}
            className="w-4 h-4 rounded-[4px] border-[#CBD5E1] text-[#0B2A5B] focus:ring-[#0B2A5B] accent-[#0B2A5B] cursor-pointer"
          />
        </label>
      </div>

      {/* Price Range Slider */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B2A5B]">
            Prix maximum
          </h3>
          <span className="text-xs font-bold text-[#0F172A]">
            {effectiveMaxPrice} DH
          </span>
        </div>
        <input
          type="range"
          min="10"
          max={dynamicMaxPrice}
          step="10"
          value={effectiveMaxPrice}
          onChange={(e) => {
            setUserMaxPrice(Number(e.target.value))
            setCurrentPage(1)
          }}
          className="w-full h-1.5 bg-[#E2E8F0] rounded-lg appearance-none cursor-pointer accent-[#0B2A5B]"
        />
        <div className="flex justify-between text-[11px] text-[#475569] mt-2 font-medium">
          <span>10 DH</span>
          <span>{dynamicMaxPrice} DH</span>
        </div>
      </div>
    </div>
  )

  // ── Pagination Page Numbers Range ────────────────────────────
  const paginationRange = useMemo(() => {
    if (totalPages <= 5) {
      return Array.from({ length: totalPages }, (_, i) => i + 1)
    }
    const pages: (number | "...")[] = []
    if (currentPage <= 3) {
      pages.push(1, 2, 3, "...", totalPages)
    } else if (currentPage >= totalPages - 2) {
      pages.push(1, "...", totalPages - 2, totalPages - 1, totalPages)
    } else {
      pages.push(1, "...", currentPage, "...", totalPages)
    }
    return pages
  }, [currentPage, totalPages])

  return (
    <div className="bg-white min-h-screen py-6 sm:py-8 lg:py-10 w-full">
      {/* Centered, Clean Container with Balanced Margins (Keeps Cards Compact & Classy) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* ── 1. Page Header (Breadcrumbs + Title + Subtitle) ───── */}
        <div className="mb-6">
          {/* Breadcrumbs */}
          <nav aria-label="Fil d'Ariane" className="mb-2.5">
            <ol className="flex items-center gap-2 text-xs text-[#475569] flex-wrap">
              {breadcrumbItems.map((item, index) => {
                const isLast = index === breadcrumbItems.length - 1
                return (
                  <li key={index} className="flex items-center gap-2">
                    {index > 0 && <span className="text-[#CBD5E1]">/</span>}
                    {item.href && !isLast ? (
                      <Link
                        href={item.href}
                        className="hover:text-[#0B2A5B] transition-colors"
                      >
                        {item.label}
                      </Link>
                    ) : (
                      <span className={cn(isLast ? "text-[#0B2A5B] font-medium" : "")}>
                        {item.label}
                      </span>
                    )}
                  </li>
                )
              })}
            </ol>
          </nav>

          {/* Large, Elegant Title */}
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-semibold text-[#0B2A5B] tracking-tight">
            {title}
          </h1>

          {/* Subtle Subtitle */}
          {subtitle && (
            <p className="text-xs sm:text-sm text-[#475569] mt-1.5 max-w-2xl font-normal leading-relaxed">
              {subtitle}
            </p>
          )}

          {/* Subcategories Navigation Chips */}
          {subcategories && subcategories.length > 0 && (
            <div className="flex items-center gap-2 mt-4 flex-wrap">
              <span className="text-xs font-semibold text-[#475569] shrink-0">
                Sous-catégories :
              </span>
              {subcategories.map((sub) => (
                <Link
                  key={sub.slug}
                  href={`/category/${sub.slug}`}
                  className="inline-flex items-center px-3.5 py-1.5 rounded-full text-xs font-medium bg-[#F6F8FC] hover:bg-[#0B2A5B] text-[#475569] hover:text-white border border-[#E2E8F0] hover:border-[#0B2A5B] transition-all shadow-2xs"
                >
                  {sub.name}
                </Link>
              ))}
            </div>
          )}

          {/* Parent Category Link if viewing a subcategory */}
          {parentCategory && (
            <div className="mt-3">
              <Link
                href={`/category/${parentCategory.slug}`}
                className="text-xs font-medium text-[#0B2A5B] hover:text-[#DC2626] hover:underline inline-flex items-center gap-1.5 transition-colors"
              >
                <span>←</span>
                <span>Voir tout dans {parentCategory.name}</span>
              </Link>
            </div>
          )}
        </div>

        {/* ── 2. Top Toolbar & Quick Categories (Clean White Row) ── */}
        <div className="flex flex-wrap items-center justify-between gap-3 py-3 mb-6 border-y border-[#E2E8F0]">
          
          {/* Left: [ Filtres ] Pill + Category Pills Row */}
          <div className="relative flex items-center gap-2 overflow-x-auto pb-1 max-w-full scrollbar-none">
            {/* [ Filtres ] Button */}
            <button
              type="button"
              onClick={() => setIsFilterDrawerOpen(true)}
              className={cn(
                "inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all shrink-0 cursor-pointer",
                hasActiveFilters
                  ? "bg-[#0B2A5B] text-white shadow-xs"
                  : "bg-white border border-[#E2E8F0] text-[#0F172A] hover:bg-[#F6F8FC]"
              )}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filtres</span>
              {hasActiveFilters && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#DC2626]" />
              )}
            </button>

            {/* "Tous" Pill */}
            <button
              type="button"
              onClick={() => handleQuickCategoryPill(null)}
              className={cn(
                "px-3.5 py-1.5 rounded-full text-xs font-medium transition-all shrink-0 cursor-pointer",
                selectedCategories.length === 0
                  ? "bg-[#0B2A5B] text-white shadow-xs"
                  : "bg-white hover:bg-[#F6F8FC] text-[#475569] hover:text-[#0B2A5B] border border-[#E2E8F0]"
              )}
            >
              Tous
            </button>

            {/* Category Pills */}
            {categoryOptions.slice(0, 10).map((cat) => {
              const isSelected =
                selectedCategories.length === 1 && selectedCategories[0] === cat
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleQuickCategoryPill(cat)}
                  className={cn(
                    "px-3.5 py-1.5 rounded-full text-xs font-medium transition-all shrink-0 cursor-pointer",
                    isSelected
                      ? "bg-[#0B2A5B] text-white shadow-xs"
                      : "bg-white hover:bg-[#F6F8FC] text-[#475569] hover:text-[#0B2A5B] border border-[#E2E8F0]"
                  )}
                >
                  {cat}
                </button>
              )
            })}
          </div>

          {/* Right: Results Count + Sort by + Grid/List Icons */}
          <div className="flex items-center gap-4 sm:gap-5 shrink-0 ml-auto">
            {/* Results Count Text */}
            <p className="text-xs text-[#475569] hidden md:block">
              Affichage de{" "}
              <span className="font-semibold text-[#0F172A]">
                {filteredProducts.length === 0 ? 0 : (currentPage - 1) * pageSize + 1}
              </span>
              -
              <span className="font-semibold text-[#0F172A]">
                {Math.min(currentPage * pageSize, filteredProducts.length)}
              </span>{" "}
              sur{" "}
              <span className="font-semibold text-[#0F172A]">{filteredProducts.length}</span> résultats
            </p>

            {/* Minimalist Sort by dropdown */}
            <div className="relative flex items-center">
              <span className="text-xs text-[#475569] mr-2 hidden sm:inline font-normal">
                Trier par :
              </span>
              <div className="relative">
                <select
                  id="catalog-sort-by"
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value)
                    setCurrentPage(1)
                  }}
                  className="appearance-none bg-white border border-[#E2E8F0] rounded-lg text-xs font-semibold text-[#0B2A5B] pr-7 pl-2.5 py-1.5 cursor-pointer outline-none focus:ring-1 focus:ring-[#0B2A5B] transition-colors"
                >
                  <option value="popular">Popularité &amp; Ventes</option>
                  <option value="rating">Mieux notés</option>
                  <option value="price-asc">Prix : Croissant</option>
                  <option value="price-desc">Prix : Décroissant</option>
                  <option value="newest">Nouveautés</option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-[#475569] absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            {/* Grid / List View Toggle Icons */}
            <div className="flex items-center gap-1 pl-2.5 border-l border-[#E2E8F0]">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                aria-label="Vue grille"
                className={cn(
                  "w-7.5 h-7.5 rounded-lg flex items-center justify-center transition-colors cursor-pointer",
                  viewMode === "grid"
                    ? "bg-[#0B2A5B] text-white shadow-2xs"
                    : "bg-white border border-[#E2E8F0] text-[#475569] hover:text-[#0B2A5B] hover:bg-[#F6F8FC]"
                )}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                aria-label="Vue liste"
                className={cn(
                  "w-7.5 h-7.5 rounded-lg flex items-center justify-center transition-colors cursor-pointer",
                  viewMode === "list"
                    ? "bg-[#0B2A5B] text-white shadow-2xs"
                    : "bg-white border border-[#E2E8F0] text-[#475569] hover:text-[#0B2A5B] hover:bg-[#F6F8FC]"
                )}
              >
                <List className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Active Filter Badges */}
        {hasActiveFilters && (
          <div className="flex flex-wrap items-center gap-2 mb-6">
            <span className="text-xs text-[#475569]">Filtres actifs :</span>
            {selectedCategories.map((cat) => (
              <span
                key={cat}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F6F8FC] border border-[#E2E8F0] text-xs font-medium text-[#0F172A]"
              >
                <span>{cat}</span>
                <button
                  type="button"
                  onClick={() =>
                    setSelectedCategories((prev) => prev.filter((c) => c !== cat))
                  }
                  className="text-[#475569] hover:text-[#DC2626] transition-colors cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
            {selectedBrands.map((brand) => (
              <span
                key={brand}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F6F8FC] border border-[#E2E8F0] text-xs font-medium text-[#0F172A]"
              >
                <span>{brand}</span>
                <button
                  type="button"
                  onClick={() =>
                    setSelectedBrands((prev) => prev.filter((b) => b !== brand))
                  }
                  className="text-[#475569] hover:text-[#DC2626] transition-colors cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
            {inStockOnly && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800">
                <span>En stock</span>
                <button
                  type="button"
                  onClick={() => setInStockOnly(false)}
                  className="hover:text-emerald-950 transition-colors cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {userMaxPrice !== null && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F6F8FC] border border-[#E2E8F0] text-xs font-medium text-[#0F172A]">
                <span>Max {userMaxPrice} DH</span>
                <button
                  type="button"
                  onClick={() => setUserMaxPrice(null)}
                  className="text-[#475569] hover:text-[#DC2626] transition-colors cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
          </div>
        )}

        {/* ── 3. Compact Product Grid (4 Columns x 3 Rows = 12 Items) ── */}
        <main className="w-full">
          {paginatedProducts.length > 0 ? (
            viewMode === "grid" ? (
              /* Compact 4-Column Grid with refined spacing */
              <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
                {paginatedProducts.map((product) => (
                  <ProductCard key={product.id} product={product} viewMode="grid" />
                ))}
              </div>
            ) : (
              /* List Mode */
              <div className="flex flex-col gap-3.5 max-w-4xl mx-auto">
                {paginatedProducts.map((product) => (
                  <ProductCard key={product.id} product={product} viewMode="list" />
                ))}
              </div>
            )
          ) : (
            /* Empty State */
            <div className="bg-[#F6F8FC] rounded-2xl p-12 text-center border border-[#E2E8F0] flex flex-col items-center max-w-md mx-auto">
              <div className="w-12 h-12 rounded-full bg-white border border-[#E2E8F0] flex items-center justify-center text-[#0B2A5B] mb-3 shadow-2xs">
                <SlidersHorizontal className="w-5 h-5 stroke-[1.5]" />
              </div>
              <h3 className="text-sm font-semibold text-[#0B2A5B] mb-1">
                Aucun produit trouvé
              </h3>
              <p className="text-xs text-[#475569] max-w-xs mb-5 leading-relaxed">
                Aucun article ne correspond exactement à vos critères. Essayez d&apos;élargir vos filtres.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="px-5 py-2.5 rounded-full bg-[#DC2626] text-white text-xs font-semibold hover:bg-red-700 transition-colors shadow-2xs cursor-pointer"
              >
                Réinitialiser les filtres
              </button>
            </div>
          )}

          {/* ── 4. Minimalist Pagination (4x3: 12 Products Per Page) ── */}
          {totalPages > 1 && (
            <nav
              aria-label="Pagination du catalogue"
              className="mt-12 pt-6 border-t border-[#E2E8F0] flex items-center justify-center gap-1 sm:gap-1.5"
            >
              {/* Previous Page Arrow */}
              <button
                type="button"
                onClick={() => {
                  if (currentPage > 1) {
                    setCurrentPage((p) => p - 1)
                    window.scrollTo({ top: 120, behavior: "smooth" })
                  }
                }}
                disabled={currentPage === 1}
                aria-label="Page précédente"
                className="w-8 h-8 rounded-full border border-[#E2E8F0] bg-white flex items-center justify-center text-[#475569] hover:text-[#0B2A5B] hover:bg-[#F6F8FC] disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              {/* Page Numbers */}
              {paginationRange.map((page, index) =>
                page === "..." ? (
                  <span
                    key={`ellipsis-${index}`}
                    className="w-8 h-8 flex items-center justify-center text-xs text-[#94A3B8]"
                  >
                    …
                  </span>
                ) : (
                  <button
                    key={page}
                    type="button"
                    onClick={() => {
                      setCurrentPage(page as number)
                      window.scrollTo({ top: 120, behavior: "smooth" })
                    }}
                    aria-label={`Page ${page}`}
                    aria-current={currentPage === page ? "page" : undefined}
                    className={cn(
                      "w-8 h-8 rounded-full text-xs transition-all flex items-center justify-center cursor-pointer",
                      currentPage === page
                        ? "bg-[#0B2A5B] text-white font-semibold shadow-xs"
                        : "bg-white border border-[#E2E8F0] text-[#475569] hover:text-[#0B2A5B] hover:bg-[#F6F8FC] font-medium"
                    )}
                  >
                    {page}
                  </button>
                )
              )}

              {/* Next Page Arrow */}
              <button
                type="button"
                onClick={() => {
                  if (currentPage < totalPages) {
                    setCurrentPage((p) => p + 1)
                    window.scrollTo({ top: 120, behavior: "smooth" })
                  }
                }}
                disabled={currentPage === totalPages}
                aria-label="Page suivante"
                className="w-8 h-8 rounded-full border border-[#E2E8F0] bg-white flex items-center justify-center text-[#475569] hover:text-[#0B2A5B] hover:bg-[#F6F8FC] disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </nav>
          )}
        </main>
      </div>

      {/* ── 5. Clean White Slide-Over Filters Drawer ────────────── */}
      <AnimatePresence>
        {isFilterDrawerOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsFilterDrawerOpen(false)}
              className="fixed inset-0 bg-[#0B2A5B]/30 backdrop-blur-xs z-50"
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 250 }}
              className="fixed inset-y-0 right-0 w-full max-w-sm bg-white shadow-2xl z-50 flex flex-col"
            >
              {/* Drawer Header */}
              <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-[#0B2A5B]" />
                  <h2 className="text-xs font-bold uppercase tracking-wider text-[#0B2A5B]">
                    Filtres du catalogue
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setIsFilterDrawerOpen(false)}
                  className="w-8 h-8 rounded-full bg-[#F6F8FC] border border-[#E2E8F0] flex items-center justify-center text-[#475569] hover:text-[#0B2A5B] transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Drawer Body */}
              <div className="p-6 overflow-y-auto flex-1">
                {filterControls}
              </div>

              {/* Drawer Footer */}
              <div className="p-4 border-t border-[#E2E8F0] bg-[#F6F8FC] flex gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    resetFilters()
                    setIsFilterDrawerOpen(false)
                  }}
                  className="flex-1 py-2.5 rounded-full border border-[#CBD5E1] bg-white text-[#475569] hover:text-[#0B2A5B] text-xs font-semibold transition-colors cursor-pointer"
                >
                  Réinitialiser
                </button>
                <button
                  type="button"
                  onClick={() => setIsFilterDrawerOpen(false)}
                  className="flex-1 py-2.5 rounded-full bg-[#DC2626] text-white text-xs font-semibold hover:bg-red-700 transition-colors cursor-pointer"
                >
                  Voir ({filteredProducts.length})
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}

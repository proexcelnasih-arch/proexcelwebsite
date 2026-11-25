"use client"

import { useState, useEffect, useMemo, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  ExternalLink,
  ImageOff,
  CheckCircle2,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Package,
  X,
  RefreshCw,
  MoreHorizontal,
  ChevronDown,
  Eye,
} from "lucide-react"
import { ConfirmDialog } from "@/components/admin/ConfirmDialog"
import { createClient } from "@/lib/supabase/client"
import { formatProductListItem } from "@/lib/supabase/formatters"
import type { ProductListItem } from "@/types"
import { cn, formatPrice, formatProductTitle } from "@/lib/utils"

function ProductsContent() {
  const searchParams = useSearchParams()
  const initialSearch = searchParams.get("search") || ""

  const [products, setProducts] = useState<ProductListItem[]>([])
  const [searchQuery, setSearchQuery] = useState(initialSearch)

  useEffect(() => {
    const s = searchParams.get("search")
    if (s !== null) {
      setSearchQuery(s)
    }
  }, [searchParams])

  const [selectedCategory, setSelectedCategory] = useState("all")
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive" | "out_of_stock">("all")
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(12)
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null)

  const [deleteProduct, setDeleteProduct] = useState<ProductListItem | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isDeleting, setIsDeleting] = useState(false)
  const [toastMessage, setToastMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)

  // Auto-dismiss toast
  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => setToastMessage(null), 4000)
      return () => clearTimeout(timer)
    }
  }, [toastMessage])

  // Close open action menu on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (!(e.target as HTMLElement).closest("[data-product-menu]")) {
        setActiveMenuId(null)
      }
    }
    window.addEventListener("click", handleClickOutside)
    return () => window.removeEventListener("click", handleClickOutside)
  }, [])

  // Load products from Supabase
  async function loadProducts() {
    setIsLoading(true)
    try {
      const supabase = createClient()
      const { data, error } = await supabase
        .from("products")
        .select("*, product_images(url, is_primary, display_order), categories(name, slug), brands(name, slug)")
        .order("created_at", { ascending: false })

      if (error) throw error
      if (data) {
        setProducts(data.map((p) => formatProductListItem(p as any)))
      }
    } catch (err: any) {
      console.warn("[admin-products] Error loading products:", err)
      setToastMessage({ type: "error", text: "Erreur lors du chargement des produits." })
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadProducts()
  }, [])

  // Unique categories for the dropdown filter
  const categoryOptions = useMemo(() => {
    const cats = new Set<string>()
    products.forEach((p) => {
      if (p.category_name) cats.add(p.category_name)
    })
    return Array.from(cats).sort()
  }, [products])

  // Filtered products based on search, category, and status
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const q = searchQuery.toLowerCase().trim()
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.sku && p.sku.toLowerCase().includes(q)) ||
        (p.category_name && p.category_name.toLowerCase().includes(q))

      const matchesCategory = selectedCategory === "all" || p.category_name === selectedCategory

      let matchesStatus = true
      if (statusFilter === "active") matchesStatus = p.is_active && (p.stock ?? 0) > 0
      else if (statusFilter === "inactive") matchesStatus = !p.is_active
      else if (statusFilter === "out_of_stock") matchesStatus = (p.stock ?? 0) === 0

      return matchesSearch && matchesCategory && matchesStatus
    })
  }, [products, searchQuery, selectedCategory, statusFilter])

  // Reset pagination on filter change
  useEffect(() => {
    setCurrentPage(1)
  }, [searchQuery, selectedCategory, statusFilter, pageSize])

  // Pagination slice
  const totalPages = Math.ceil(filteredProducts.length / pageSize) || 1
  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * pageSize
    return filteredProducts.slice(start, start + pageSize)
  }, [filteredProducts, currentPage, pageSize])

  // Permanent Delete Handler
  async function handleDeleteConfirm() {
    if (!deleteProduct) return
    setIsDeleting(true)
    try {
      const res = await fetch(`/api/admin/products?id=${encodeURIComponent(deleteProduct.id)}`, {
        method: "DELETE",
      })
      const data = await res.json()

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Erreur lors de la suppression")
      }

      const deletedName = deleteProduct.name
      setProducts((prev) => prev.filter((p) => p.id !== deleteProduct.id))
      setDeleteProduct(null)
      setToastMessage({
        type: "success",
        text: `"${deletedName}" a été définitivement supprimé.`,
      })
    } catch (err: any) {
      console.error("[admin-products] Delete failed:", err)
      setToastMessage({
        type: "error",
        text: `Échec de la suppression: ${err?.message || "Erreur serveur"}`,
      })
    } finally {
      setIsDeleting(false)
    }
  }

  // Toggle Active Status
  async function handleToggleActive(id: string) {
    const target = products.find((p) => p.id === id)
    if (!target) return
    const nextState = !target.is_active

    // Optimistic UI update
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, is_active: nextState } : p))
    )

    try {
      const res = await fetch("/api/admin/products", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, is_active: nextState }),
      })
      const data = await res.json()
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Erreur lors du changement de statut")
      }
    } catch (err) {
      // Revert optimistic update
      setProducts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, is_active: !nextState } : p))
      )
      setToastMessage({
        type: "error",
        text: "Impossible de modifier le statut du produit.",
      })
    }
  }

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto antialiased">
      {/* ── 1. Page Header (Quiet Luxury) ─────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-[28px] font-bold text-[#0F172A] tracking-tight leading-none">
              Produits
            </h1>
            <span className="text-xs font-medium text-[#64748B]">
              {products.length} références
            </span>
          </div>
          <p className="text-sm text-[#64748B] mt-1.5">
            Gérez votre catalogue de fournitures, livres, prix et niveaux de stock.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          {/* Refresh action: icon-only with tooltip */}
          <button
            type="button"
            onClick={loadProducts}
            disabled={isLoading}
            className="w-10 h-10 rounded-[12px] border border-[#E9EDF3] bg-white hover:bg-[#F3F5F9] text-[#64748B] hover:text-[#0F172A] flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40"
            title="Actualiser la liste"
            aria-label="Actualiser la liste"
          >
            <RefreshCw className={cn("w-4 h-4", isLoading && "animate-spin text-[#0B2A5B]")} />
          </button>

          {/* Primary Action: Sentence case "Nouveau produit" */}
          <Link
            href="/admin/products/new"
            className="inline-flex items-center gap-2 h-10 px-4 rounded-[12px] bg-[#0B2A5B] hover:bg-[#123B7A] text-white text-xs font-semibold shadow-xs hover:shadow transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" strokeWidth={2} />
            <span>Nouveau produit</span>
          </Link>
        </div>
      </div>

      {/* ── 2. Monolithic Card (Integrated Toolbar + Edge-to-Edge Table) ── */}
      <div className="bg-white rounded-[20px] border border-[#E9EDF3] shadow-[0_1px_2px_rgba(15,23,42,0.04),0_12px_32px_-16px_rgba(15,23,42,0.08)] overflow-hidden flex flex-col">
        {/* Toolbar: Search on left, segmented tabs & category select on right */}
        <div className="p-4 border-b border-[#E9EDF3] flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 bg-white">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search
              className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={2}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher par nom, SKU, catégorie…"
              className="w-full h-10 pl-10 pr-9 rounded-[12px] bg-[#F8FAFC] border border-[#E9EDF3] text-sm text-[#0F172A] placeholder:text-[#64748B]/60 outline-none focus:bg-white focus:border-[#0B2A5B] focus:ring-1 focus:ring-[#0B2A5B] transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#0F172A] p-1"
                aria-label="Effacer la recherche"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Right Controls: Segmented Status Control + Category Select */}
          <div className="flex items-center gap-2.5 flex-wrap justify-start lg:justify-end">
            {/* Segmented Status Tabs */}
            <div className="inline-flex items-center p-1 rounded-[12px] bg-[#F3F5F9] text-xs font-medium text-[#64748B]">
              {(
                [
                  { id: "all", label: "Tous" },
                  { id: "active", label: "Actifs" },
                  { id: "out_of_stock", label: "Rupture" },
                  { id: "inactive", label: "Inactifs" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={cn(
                    "px-3 py-1.5 rounded-[9px] transition-all cursor-pointer font-medium text-xs",
                    statusFilter === tab.id
                      ? "bg-white text-[#0F172A] font-semibold shadow-xs"
                      : "text-[#64748B] hover:text-[#0F172A]"
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Category Select */}
            <div className="relative">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="appearance-none h-10 pl-3 pr-8 rounded-[12px] bg-white border border-[#E9EDF3] text-xs font-medium text-[#0F172A] outline-none focus:border-[#0B2A5B] focus:ring-1 focus:ring-[#0B2A5B] cursor-pointer min-h-[44px] sm:min-h-0"
              >
                <option value="all">Toutes les catégories</option>
                {categoryOptions.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-[#64748B] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Mobile View (< 768px): Refined Cards */}
        <div className="block md:hidden p-3 space-y-3 bg-[#F8FAFC]">
          {isLoading ? (
            Array.from({ length: 3 }).map((_, idx) => (
              <div key={idx} className="p-4 rounded-[16px] bg-white border border-[#E9EDF3] animate-pulse space-y-2.5">
                <div className="h-4 bg-[#E9EDF3] rounded w-1/3" />
                <div className="h-3 bg-[#E9EDF3] rounded w-2/3" />
              </div>
            ))
          ) : paginatedProducts.length > 0 ? (
            paginatedProducts.map((prod) => {
              const qty = prod.stock ?? 0
              const threshold = prod.min_stock_threshold ?? 5
              const isOutOfStock = qty === 0
              const isLowStock = !isOutOfStock && qty <= threshold

              return (
                <div
                  key={prod.id}
                  className="p-4 rounded-[16px] border border-[#E9EDF3] bg-white space-y-3 shadow-xs"
                >
                  <div className="flex items-start gap-3">
                    <div className="relative w-12 h-12 rounded-[10px] border border-[#E9EDF3] overflow-hidden bg-[#F3F5F9] shrink-0">
                      {prod.primary_image ? (
                        <Image
                          src={prod.primary_image}
                          alt={prod.name}
                          fill
                          unoptimized
                          className="object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[#64748B]">
                          <ImageOff className="w-4 h-4" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <Link
                        href={`/admin/products/${prod.id}/edit`}
                        className="font-semibold text-sm text-[#0F172A] hover:text-[#0B2A5B] block line-clamp-2 leading-snug"
                      >
                        {formatProductTitle(prod.name)}
                      </Link>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-[#64748B]">
                          {prod.category_name || "Sans catégorie"}
                        </span>
                        {prod.sku && (
                          <span className="text-[11px] font-mono text-[#64748B]">
                            · {prod.sku}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[#E9EDF3] text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-[#0F172A]">
                        {formatPrice(prod.price)}
                      </span>
                      {isOutOfStock ? (
                        <span className="text-xs font-semibold text-[#DC2626]">Rupture</span>
                      ) : isLowStock ? (
                        <span className="text-xs font-semibold text-[#D97706]">{qty} (Stock faible)</span>
                      ) : (
                        <span className="text-xs text-[#64748B]">{qty} en stock</span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleToggleActive(prod.id)}
                        className={cn(
                          "px-2.5 py-1 rounded-[8px] text-xs font-medium border transition-colors cursor-pointer min-h-[36px]",
                          prod.is_active
                            ? "bg-white text-[#64748B] border-[#E9EDF3]"
                            : "bg-[#F3F5F9] text-[#64748B] border-[#E9EDF3]"
                        )}
                      >
                        {prod.is_active ? "Actif" : "Inactif"}
                      </button>
                      <Link
                        href={`/admin/products/${prod.id}/edit`}
                        className="p-2 rounded-[10px] text-[#64748B] hover:text-[#0B2A5B] hover:bg-[#F3F5F9] transition-colors min-w-[40px] min-h-[40px] flex items-center justify-center"
                        title="Modifier"
                      >
                        <Edit2 className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              )
            })
          ) : (
            <div className="p-8 text-center bg-white rounded-[16px] border border-[#E9EDF3]">
              <Package className="w-8 h-8 text-[#64748B]/40 mx-auto mb-2" />
              <p className="text-sm font-semibold text-[#0F172A]">Aucun produit trouvé</p>
            </div>
          )}
        </div>

        {/* Desktop Table (>= 768px): Quiet Luxury Monolithic Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="sticky top-0 z-10 bg-[#F8FAFC] border-b border-[#E9EDF3] text-[12px] font-medium uppercase tracking-wider text-[#64748B]">
                <th className="px-5 py-3.5">Produit</th>
                <th className="px-5 py-3.5">Catégorie</th>
                <th className="px-5 py-3.5">SKU</th>
                <th className="px-5 py-3.5 text-right">Prix</th>
                <th className="px-5 py-3.5 text-right">Stock</th>
                <th className="px-5 py-3.5 text-center">Statut</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#E9EDF3] text-sm text-[#0F172A]">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center text-[#64748B]">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <div className="w-6 h-6 rounded-full border-2 border-[#0B2A5B] border-t-transparent animate-spin" />
                      <span className="text-xs text-[#64748B]">Chargement du catalogue...</span>
                    </div>
                  </td>
                </tr>
              ) : paginatedProducts.length > 0 ? (
                paginatedProducts.map((prod) => {
                  const qty = prod.stock ?? 0
                  const threshold = prod.min_stock_threshold ?? 5
                  const isOutOfStock = qty === 0
                  const isLowStock = !isOutOfStock && qty <= threshold
                  const isMenuOpen = activeMenuId === prod.id

                  return (
                    <tr
                      key={prod.id}
                      className="h-[68px] hover:bg-[#EEF3FB]/40 transition-colors group"
                    >
                      {/* Product Thumbnail (48px) + Name (2 lines clamped) - NO SLUG */}
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3.5 min-w-0 max-w-[340px]">
                          {/* 48px Square Thumbnail */}
                          <div className="relative w-12 h-12 rounded-[10px] border border-[#E9EDF3] overflow-hidden bg-[#F3F5F9] shrink-0">
                            {prod.primary_image ? (
                              <Image
                                src={prod.primary_image}
                                alt={prod.name}
                                fill
                                unoptimized
                                className="object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-[#64748B]/50">
                                <ImageOff className="w-4 h-4" />
                              </div>
                            )}
                          </div>

                          <div className="min-w-0">
                            <Link
                              href={`/admin/products/${prod.id}/edit`}
                              className="font-semibold text-sm text-[#0F172A] hover:text-[#0B2A5B] transition-colors line-clamp-2 leading-snug"
                              title={prod.name}
                            >
                              {formatProductTitle(prod.name)}
                            </Link>
                          </div>
                        </div>
                      </td>

                      {/* Category: Plain muted text, no badge box */}
                      <td className="px-5 py-3">
                        <span className="text-xs text-[#64748B] font-medium">
                          {prod.category_name || "—"}
                        </span>
                      </td>

                      {/* SKU: Plain 12px monospace muted, no border box */}
                      <td className="px-5 py-3">
                        <span className="font-mono text-xs text-[#64748B]">
                          {prod.sku || "—"}
                        </span>
                      </td>

                      {/* Price: Right-aligned bold with old price struck through smaller */}
                      <td className="px-5 py-3 text-right">
                        <div className="tabular-nums">
                          <span className="font-bold text-sm text-[#0F172A]">
                            {formatPrice(prod.price)}
                          </span>
                          {prod.compare_at_price && (
                            <span className="text-[11px] text-[#64748B] line-through block">
                              {formatPrice(prod.compare_at_price)}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Stock: Plain number, red "Rupture" at 0, amber "Stock faible" ONLY if threshold reached */}
                      <td className="px-5 py-3 text-right">
                        <div className="tabular-nums">
                          {isOutOfStock ? (
                            <span className="text-xs font-semibold text-[#DC2626]">
                              Rupture
                            </span>
                          ) : isLowStock ? (
                            <span className="text-xs font-semibold text-[#D97706]">
                              {qty} <span className="text-[11px] font-normal text-[#D97706]/80">(Faible)</span>
                            </span>
                          ) : (
                            <span className="text-xs text-[#0F172A] font-medium">
                              {qty}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Status: No badge when active, subtle gray "Inactif" badge for inactive */}
                      <td className="px-5 py-3 text-center">
                        {prod.is_active ? (
                          <span className="inline-block w-2 h-2 rounded-full bg-[#16A34A]" title="Actif" />
                        ) : (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-[6px] text-[11px] font-medium bg-[#F3F5F9] text-[#64748B]">
                            Inactif
                          </span>
                        )}
                      </td>

                      {/* Desktop Row Actions: Quiet "..." menu (40px hit area) */}
                      <td className="px-5 py-3 text-right">
                        <div className="relative inline-flex items-center justify-end" data-product-menu>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              setActiveMenuId(isMenuOpen ? null : prod.id)
                            }}
                            className={cn(
                              "w-10 h-10 rounded-[10px] flex items-center justify-center transition-colors cursor-pointer",
                              isMenuOpen
                                ? "bg-[#F3F5F9] text-[#0F172A]"
                                : "text-[#64748B] hover:text-[#0F172A] hover:bg-[#F3F5F9]"
                            )}
                            title="Actions"
                            aria-label="Menu d'actions"
                          >
                            <MoreHorizontal className="w-4 h-4" />
                          </button>

                          {/* Popover Action Menu */}
                          {isMenuOpen && (
                            <div className="absolute right-0 top-full mt-1 w-48 rounded-[14px] bg-white border border-[#E9EDF3] shadow-[0_10px_30px_-5px_rgba(15,23,42,0.12)] p-1 z-30 animate-in fade-in zoom-in-95 duration-150">
                              <Link
                                href={`/admin/products/${prod.id}/edit`}
                                onClick={() => setActiveMenuId(null)}
                                className="flex items-center gap-2.5 px-3 py-2 rounded-[10px] text-xs font-medium text-[#0F172A] hover:bg-[#F3F5F9] transition-colors"
                              >
                                <Edit2 className="w-3.5 h-3.5 text-[#64748B]" />
                                <span>Modifier</span>
                              </Link>

                              <Link
                                href={`/product/${prod.slug}`}
                                target="_blank"
                                onClick={() => setActiveMenuId(null)}
                                className="flex items-center gap-2.5 px-3 py-2 rounded-[10px] text-xs font-medium text-[#0F172A] hover:bg-[#F3F5F9] transition-colors"
                              >
                                <ExternalLink className="w-3.5 h-3.5 text-[#64748B]" />
                                <span>Voir sur la boutique</span>
                              </Link>

                              <button
                                type="button"
                                onClick={() => {
                                  handleToggleActive(prod.id)
                                  setActiveMenuId(null)
                                }}
                                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-[10px] text-xs font-medium text-[#0F172A] hover:bg-[#F3F5F9] transition-colors text-left cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5 text-[#64748B]" />
                                <span>{prod.is_active ? "Désactiver" : "Activer"}</span>
                              </button>

                              <div className="my-1 border-t border-[#E9EDF3]" />

                              <button
                                type="button"
                                onClick={() => {
                                  setActiveMenuId(null)
                                  setDeleteProduct(prod)
                                }}
                                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-[10px] text-xs font-medium text-[#DC2626] hover:bg-[#FEF2F2] transition-colors text-left cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5 text-[#DC2626]" />
                                <span>Supprimer</span>
                              </button>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan={7} className="py-16 text-center text-[#64748B]">
                    <div className="flex flex-col items-center justify-center max-w-sm mx-auto">
                      <div className="w-12 h-12 rounded-[16px] bg-[#F3F5F9] flex items-center justify-center text-[#64748B] mb-3">
                        <Package className="w-6 h-6" strokeWidth={1.5} />
                      </div>
                      <p className="text-sm font-semibold text-[#0F172A] mb-1">Aucun produit trouvé</p>
                      <p className="text-xs text-[#64748B]">
                        Essayez de modifier votre recherche ou vos filtres de catégorie.
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* ── 3. Monolithic Pagination Footer with Per-Page Selector ── */}
        <div className="px-5 py-3.5 border-t border-[#E9EDF3] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#64748B] bg-white">
          <div className="flex items-center gap-3">
            <span>
              Affichage de{" "}
              <span className="font-semibold text-[#0F172A]">
                {filteredProducts.length === 0 ? 0 : (currentPage - 1) * pageSize + 1}
              </span>{" "}
              à{" "}
              <span className="font-semibold text-[#0F172A]">
                {Math.min(currentPage * pageSize, filteredProducts.length)}
              </span>{" "}
              sur <span className="font-semibold text-[#0F172A]">{filteredProducts.length}</span>
            </span>

            {/* Per-page selector */}
            <div className="hidden sm:flex items-center gap-1.5 border-l border-[#E9EDF3] pl-3">
              <span className="text-[11px] text-[#64748B]">Par page :</span>
              <select
                value={pageSize}
                onChange={(e) => setPageSize(Number(e.target.value))}
                className="h-7 px-2 rounded-[8px] bg-[#F8FAFC] border border-[#E9EDF3] text-xs font-medium text-[#0F172A] outline-none cursor-pointer"
              >
                {[12, 24, 48, 100].map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center gap-1.5 w-full sm:w-auto justify-between sm:justify-end">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="h-8 px-2.5 rounded-[10px] border border-[#E9EDF3] bg-white flex items-center justify-center text-[#0F172A] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#F3F5F9] transition-colors cursor-pointer min-w-[36px]"
                aria-label="Page précédente"
              >
                <ChevronLeft className="w-4 h-4" />
                <span className="hidden sm:inline ml-1 font-medium text-xs">Précédent</span>
              </button>

              <div className="hidden sm:flex items-center gap-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter((p) => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1)
                  .map((page, idx, arr) => {
                    const prev = arr[idx - 1]
                    const showEllipsis = prev && page - prev > 1

                    return (
                      <div key={page} className="flex items-center">
                        {showEllipsis && <span className="px-1 text-[#64748B]">…</span>}
                        <button
                          type="button"
                          onClick={() => setCurrentPage(page)}
                          className={cn(
                            "w-8 h-8 rounded-[10px] text-xs font-semibold transition-all cursor-pointer",
                            currentPage === page
                              ? "bg-[#0B2A5B] text-white shadow-xs"
                              : "border border-[#E9EDF3] bg-white text-[#0F172A] hover:bg-[#F3F5F9]"
                          )}
                        >
                          {page}
                        </button>
                      </div>
                    )
                  })}
              </div>

              <span className="sm:hidden font-medium text-[#0F172A]">
                {currentPage} / {totalPages}
              </span>

              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="h-8 px-2.5 rounded-[10px] border border-[#E9EDF3] bg-white flex items-center justify-center text-[#0F172A] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#F3F5F9] transition-colors cursor-pointer min-w-[36px]"
                aria-label="Page suivante"
              >
                <span className="hidden sm:inline mr-1 font-medium text-xs">Suivant</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ── 4. Permanent Delete Confirm Dialog ────────────────────────── */}
      <ConfirmDialog
        open={deleteProduct !== null}
        onCancel={() => !isDeleting && setDeleteProduct(null)}
        onConfirm={handleDeleteConfirm}
        loading={isDeleting}
        title="Supprimer définitivement ce produit ?"
        description={`Le produit "${deleteProduct?.name}" sera définitivement supprimé de la base de données et de l'inventaire. Cette action est irréversible.`}
        confirmText="Supprimer définitivement"
        cancelText="Annuler"
        variant="danger"
      />

      {/* ── 5. Toast Notification ────────────────────────────────────── */}
      {toastMessage && (
        <div
          className={cn(
            "fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-2xl shadow-xl text-xs font-medium border transition-all duration-300 animate-in fade-in slide-in-from-bottom-3",
            toastMessage.type === "success"
              ? "bg-[#ECFDF3] text-[#16A34A] border-emerald-200"
              : "bg-[#FEF2F2] text-[#DC2626] border-[#DC2626]/20"
          )}
        >
          {toastMessage.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-[#DC2626] shrink-0" />
          )}
          <span>{toastMessage.text}</span>
        </div>
      )}
    </div>
  )
}

export default function AdminProductsPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-[#64748B] text-xs">Chargement des produits…</div>}>
      <ProductsContent />
    </Suspense>
  )
}

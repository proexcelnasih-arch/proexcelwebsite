"use client"

import { useState, useEffect, useMemo } from "react"
import Link from "next/link"
import {
  ArrowLeft,
  Plus,
  Save,
  Check,
  Search,
  ChevronUp,
  ChevronDown,
  Eye,
  EyeOff,
  Edit2,
  Trash2,
  ExternalLink,
  Award,
  Globe,
  X,
  Image as ImageIcon,
} from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { ImageUploader } from "@/components/admin/ImageUploader"
import {
  saveBrandsOrderAction,
  upsertBrandAction,
  deleteBrandAction,
} from "@/lib/actions/storefront-actions"
import { SafeImage } from "@/components/ui/SafeImage"
import { StorefrontSubnav } from "@/components/admin/StorefrontSubnav"
import type { Brand } from "@/types"

export default function BrandsAdminPage() {
  const [brands, setBrands] = useState<Brand[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [savedSuccess, setSavedSuccess] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isDirty, setIsDirty] = useState(false)

  // Modal / Drawer state for Add / Edit brand
  const [editingBrand, setEditingBrand] = useState<{
    id?: string
    name: string
    slug: string
    logo_url?: string | null
    description?: string | null
    website_url?: string | null
    display_order?: number
    is_active?: boolean
  } | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [modalSaving, setModalSaving] = useState(false)
  const [modalError, setModalError] = useState<string | null>(null)

  async function loadBrands() {
    setIsLoading(true)
    try {
      const supabase = createClient()
      const { data, error } = await supabase
        .from("brands")
        .select("*")
        .order("display_order", { ascending: true })
        .order("name", { ascending: true })

      if (data) {
        setBrands(data as Brand[])
      }
    } catch (err) {
      console.warn("[brands] Load exception:", err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadBrands()
  }, [])

  // Filtered brands for search
  const filteredBrands = useMemo(() => {
    if (!searchQuery.trim()) return brands
    const q = searchQuery.toLowerCase()
    return brands.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.slug.toLowerCase().includes(q) ||
        (b.description && b.description.toLowerCase().includes(q))
    )
  }, [brands, searchQuery])

  function moveBrand(index: number, direction: "up" | "down") {
    if (
      (direction === "up" && index === 0) ||
      (direction === "down" && index === brands.length - 1)
    ) {
      return
    }
    const targetIndex = direction === "up" ? index - 1 : index + 1
    const updated = [...brands]
    const [moved] = updated.splice(index, 1)
    updated.splice(targetIndex, 0, moved)

    // Reassign order
    const reordered = updated.map((b, idx) => ({
      ...b,
      display_order: idx + 1,
    }))

    setBrands(reordered)
    setIsDirty(true)
  }

  function toggleActive(id: string) {
    setBrands((prev) =>
      prev.map((b) => (b.id === id ? { ...b, is_active: !b.is_active } : b))
    )
    setIsDirty(true)
  }

  function openAddModal() {
    setEditingBrand({
      name: "",
      slug: "",
      logo_url: null,
      description: "Fournitures & Papeterie",
      website_url: "",
      display_order: brands.length + 1,
      is_active: true,
    })
    setModalError(null)
    setIsModalOpen(true)
  }

  function openEditModal(brand: Brand) {
    setEditingBrand({
      id: brand.id,
      name: brand.name,
      slug: brand.slug,
      logo_url: brand.logo_url,
      description: brand.description,
      website_url: brand.website_url,
      display_order: brand.display_order ?? 0,
      is_active: brand.is_active !== false,
    })
    setModalError(null)
    setIsModalOpen(true)
  }

  async function handleModalSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!editingBrand) return

    setModalSaving(true)
    setModalError(null)
    try {
      const res = await upsertBrandAction(editingBrand)
      if (res.success && res.brand) {
        setIsModalOpen(false)
        await loadBrands()
      }
    } catch (err: any) {
      setModalError(err.message || "Erreur lors de l'enregistrement de la marque.")
    } finally {
      setModalSaving(false)
    }
  }

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Voulez-vous vraiment supprimer la marque « ${name} » ?`)) return
    try {
      await deleteBrandAction(id)
      setBrands((prev) => prev.filter((b) => b.id !== id))
    } catch (err: any) {
      alert(err.message || "Erreur lors de la suppression.")
    }
  }

  async function handleSaveOrder() {
    setSaving(true)
    setErrorMessage(null)
    try {
      const payload = brands.map((b, idx) => ({
        id: b.id,
        display_order: idx + 1,
        is_active: b.is_active !== false,
      }))
      const res = await saveBrandsOrderAction(payload)
      if (res.success) {
        setSavedSuccess(true)
        setIsDirty(false)
        setTimeout(() => setSavedSuccess(false), 3000)
      }
    } catch (err: any) {
      setErrorMessage(err.message || "Erreur lors de l'enregistrement.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-8 pb-20">
      {/* ── Top Bar ───────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E9EDF3]">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/storefront"
            className="w-10 h-10 rounded-xl border border-[#E9EDF3] bg-white flex items-center justify-center text-slate-600 hover:bg-slate-50 transition-colors shadow-2xs"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Marques Partenaires &amp; Références
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Gérez les logos, spécialités, ordre d&apos;affichage et visibilité des marques sur la boutique.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-[#0B2A5B] hover:bg-[#123B7A] text-white text-xs font-bold transition-all shadow-md cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Ajouter une marque</span>
        </button>
      </div>

      <StorefrontSubnav />

      {/* ── Search & Stats Filter ─────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-[#E9EDF3] shadow-xs">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher une marque par nom, slug ou spécialité..."
            className="w-full h-10 pl-9 pr-4 rounded-xl border border-[#E9EDF3] bg-[#F6F8FC] text-xs text-slate-900 focus:outline-hidden focus:border-[#0B2A5B] focus:bg-white"
          />
        </div>

        <div className="flex items-center gap-3 text-xs text-slate-500 font-medium">
          <span>{brands.filter((b) => b.is_active !== false).length} actives</span>
          <span>•</span>
          <span>{brands.length} au total</span>
        </div>
      </div>

      {/* ── Brands List ───────────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-[#E9EDF3] shadow-xs overflow-hidden divide-y divide-slate-100">
        {filteredBrands.length === 0 ? (
          <div className="p-12 text-center text-slate-500 text-xs">
            Aucune marque trouvée.
          </div>
        ) : (
          filteredBrands.map((brand, idx) => {
            const isActive = brand.is_active !== false

            return (
              <div
                key={brand.id}
                className={`p-4 sm:p-5 flex items-center justify-between gap-4 transition-colors ${
                  isActive ? "bg-white hover:bg-slate-50/60" : "bg-slate-50/70 opacity-70"
                }`}
              >
                {/* Left: Reorder & Logo/Name */}
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="w-6 text-center text-xs font-extrabold text-slate-400">
                      {idx + 1}
                    </span>
                    <div className="flex flex-col gap-0.5">
                      <button
                        type="button"
                        onClick={() => moveBrand(idx, "up")}
                        disabled={idx === 0}
                        aria-label="Monter"
                        className="w-6 h-5 rounded border border-[#E9EDF3] hover:bg-slate-100 flex items-center justify-center text-slate-500 disabled:opacity-20 cursor-pointer"
                      >
                        <ChevronUp className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveBrand(idx, "down")}
                        disabled={idx === brands.length - 1}
                        aria-label="Descendre"
                        className="w-6 h-5 rounded border border-[#E9EDF3] hover:bg-slate-100 flex items-center justify-center text-slate-500 disabled:opacity-20 cursor-pointer"
                      >
                        <ChevronDown className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  {/* Logo or Typographic Badge */}
                  <div className="w-12 h-12 rounded-xl bg-[#F6F8FC] border border-[#E9EDF3] flex items-center justify-center shrink-0 overflow-hidden p-1.5">
                    {brand.logo_url ? (
                      <div className="relative w-full h-full">
                        <SafeImage
                          src={brand.logo_url}
                          alt={brand.name}
                          fill
                          sizes="48px"
                          className="object-contain"
                        />
                      </div>
                    ) : (
                      <span className="font-display font-extrabold text-sm text-[#0B2A5B]">
                        {brand.name.slice(0, 2).toUpperCase()}
                      </span>
                    )}
                  </div>

                  {/* Info */}
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-sm text-slate-900 truncate">
                        {brand.name}
                      </h3>
                      <span className="text-[10px] font-mono font-medium text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">
                        {brand.slug}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-slate-500 mt-0.5">
                      <span className="truncate max-w-xs">{brand.description || "Spécialité non renseignée"}</span>
                      {brand.website_url && (
                        <a
                          href={brand.website_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hidden sm:inline-flex items-center gap-1 text-[#0B2A5B] hover:underline"
                        >
                          <Globe className="w-3 h-3" />
                          <span className="truncate max-w-[120px]">{brand.website_url.replace(/^https?:\/\//, "")}</span>
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right: Actions */}
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleActive(brand.id)}
                    className={`inline-flex items-center gap-1 h-8 px-2.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                      isActive
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-slate-100 text-slate-500 border-[#E9EDF3]"
                    }`}
                  >
                    {isActive ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    <span className="hidden sm:inline">{isActive ? "Active" : "Masquée"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => openEditModal(brand)}
                    className="w-8 h-8 rounded-lg border border-[#E9EDF3] hover:bg-slate-100 text-slate-600 flex items-center justify-center transition-colors cursor-pointer"
                    aria-label="Modifier la marque"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(brand.id, brand.name)}
                    className="w-8 h-8 rounded-lg border border-red-200 hover:bg-red-50 text-red-600 flex items-center justify-center transition-colors cursor-pointer"
                    aria-label="Supprimer la marque"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* ── Glass Modal / Drawer for Add / Edit Brand ─────────── */}
      {isModalOpen && editingBrand && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-3xl border border-white/60 shadow-2xl w-full max-w-lg p-6 sm:p-7 space-y-5 animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-[#EEF3FB] text-[#0B2A5B] flex items-center justify-center">
                  <Award className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-base text-slate-900">
                  {editingBrand.id ? "Modifier la marque" : "Ajouter une marque"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-lg border border-[#E9EDF3] hover:bg-slate-100 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {modalError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-semibold">
                {modalError}
              </div>
            )}

            <form onSubmit={handleModalSubmit} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Nom de la marque *
                </label>
                <input
                  type="text"
                  required
                  value={editingBrand.name}
                  onChange={(e) => {
                    const name = e.target.value
                    setEditingBrand((prev) => ({
                      ...prev!,
                      name,
                      slug: prev?.id ? prev.slug : name.toLowerCase().replace(/[^\w\s-]/g, "").replace(/[\s_-]+/g, "-"),
                    }))
                  }}
                  placeholder="Ex : Clairefontaine"
                  className="w-full h-10 px-3 rounded-xl border border-[#E9EDF3] bg-white text-xs font-semibold text-slate-900 focus:outline-hidden focus:border-[#0B2A5B]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Identifiant / Slug *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingBrand.slug}
                    onChange={(e) => setEditingBrand((prev) => ({ ...prev!, slug: e.target.value }))}
                    placeholder="clairefontaine"
                    className="w-full h-10 px-3 rounded-xl border border-[#E9EDF3] bg-white text-xs font-mono text-slate-900 focus:outline-hidden focus:border-[#0B2A5B]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Spécialité / Rayon
                  </label>
                  <input
                    type="text"
                    value={editingBrand.description || ""}
                    onChange={(e) => setEditingBrand((prev) => ({ ...prev!, description: e.target.value }))}
                    placeholder="Ex : Cahiers & Papeterie"
                    className="w-full h-10 px-3 rounded-xl border border-[#E9EDF3] bg-white text-xs text-slate-900 focus:outline-hidden focus:border-[#0B2A5B]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Site officiel de la marque (Optionnel)
                </label>
                <input
                  type="url"
                  value={editingBrand.website_url || ""}
                  onChange={(e) => setEditingBrand((prev) => ({ ...prev!, website_url: e.target.value }))}
                  placeholder="https://www.clairefontaine.com"
                  className="w-full h-10 px-3 rounded-xl border border-[#E9EDF3] bg-white text-xs text-slate-900 focus:outline-hidden focus:border-[#0B2A5B]"
                />
              </div>

              {/* Logo Uploader */}
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Logo officiel de la marque (PNG/WebP/SVG transparent)
                </label>
                <ImageUploader
                  value={editingBrand.logo_url || ""}
                  onChange={(url) => setEditingBrand((prev) => ({ ...prev!, logo_url: url }))}
                  allowSvg={true}
                  recommendedSize="300×120px"
                  description="Format transparent recommandé (300×120px)."
                />
              </div>

              {/* Active Toggle */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-[#F6F8FC] border border-[#E9EDF3]">
                <div>
                  <p className="text-xs font-bold text-slate-900">Activer sur la vitrine</p>
                  <p className="text-[11px] text-slate-500">Afficher dans le bandeau marques et filtres</p>
                </div>
                <input
                  type="checkbox"
                  checked={editingBrand.is_active !== false}
                  onChange={(e) => setEditingBrand((prev) => ({ ...prev!, is_active: e.target.checked }))}
                  className="w-5 h-5 rounded text-[#0B2A5B] focus:ring-[#0B2A5B] cursor-pointer"
                />
              </div>

              {/* Modal Buttons */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="h-10 px-4 rounded-xl border border-[#E9EDF3] text-slate-600 text-xs font-bold hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={modalSaving}
                  className="inline-flex items-center gap-1.5 h-10 px-5 rounded-xl bg-[#0B2A5B] hover:bg-[#123B7A] text-white text-xs font-bold transition-all shadow-md disabled:opacity-50 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>{modalSaving ? "Enregistrement..." : "Enregistrer la marque"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Sticky Save Bar ───────────────────────────────────── */}
      {(isDirty || savedSuccess || errorMessage) && (
        <div className="fixed bottom-6 inset-x-4 sm:inset-x-auto sm:right-8 z-40 max-w-lg bg-white/95 backdrop-blur-md border border-[#E9EDF3] rounded-2xl p-4 shadow-xl flex items-center justify-between gap-4 transition-all">
          <div className="min-w-0">
            {savedSuccess && (
              <span className="text-xs font-bold text-emerald-600 flex items-center gap-1.5">
                <Check className="w-4 h-4" /> Ordre des marques enregistré et publié !
              </span>
            )}
            {errorMessage && (
              <span className="text-xs font-bold text-red-600">
                {errorMessage}
              </span>
            )}
            {isDirty && !savedSuccess && !errorMessage && (
              <span className="text-xs font-bold text-slate-700">
                Ordre modifié non enregistré
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleSaveOrder}
            disabled={saving || !isDirty}
            className="inline-flex items-center gap-2 h-10 px-5 rounded-xl bg-[#0B2A5B] hover:bg-[#123B7A] text-white text-xs font-bold transition-all shadow-md disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shrink-0"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? "Enregistrement..." : "Enregistrer l'ordre"}</span>
          </button>
        </div>
      )}
    </div>
  )
}


"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import {
  ArrowLeft,
  Save,
  Check,
  ChevronUp,
  ChevronDown,
  Eye,
  EyeOff,
  AlertCircle,
  BookOpen,
  PenLine,
  Ruler,
  Palette,
  Book,
  Briefcase,
  Package,
  Sparkles,
  Layers,
  Image as ImageIcon,
} from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { ImageUploader } from "@/components/admin/ImageUploader"
import { saveFeaturedCategoriesAction } from "@/lib/actions/storefront-actions"
import { StorefrontSubnav } from "@/components/admin/StorefrontSubnav"
import type { Category } from "@/types"

const AVAILABLE_ICONS = [
  { id: "BookOpen", label: "Livre Ouvert", icon: BookOpen },
  { id: "PenLine", label: "Stylo", icon: PenLine },
  { id: "Ruler", label: "Règle / Géométrie", icon: Ruler },
  { id: "Palette", label: "Palette / Arts", icon: Palette },
  { id: "Book", label: "Roman / Livre", icon: Book },
  { id: "Briefcase", label: "Mallette / Bureau", icon: Briefcase },
  { id: "Package", label: "Colis / Fournitures", icon: Package },
  { id: "Sparkles", label: "Étoiles / Promos", icon: Sparkles },
]

export default function FeaturedCategoriesAdminPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [savedSuccess, setSavedSuccess] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isDirty, setIsDirty] = useState(false)

  async function loadCategories() {
    setIsLoading(true)
    try {
      const supabase = createClient()
      const { data } = await supabase
        .from("categories")
        .select("*")
        .is("parent_id", null)
        .order("display_order", { ascending: true })

      if (data) setCategories(data as Category[])
    } catch (err) {
      console.warn("[featured-categories] Error loading:", err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadCategories()
  }, [])

  function moveCategory(index: number, direction: "up" | "down") {
    if (
      (direction === "up" && index === 0) ||
      (direction === "down" && index === categories.length - 1)
    ) {
      return
    }
    const targetIndex = direction === "up" ? index - 1 : index + 1
    const updated = [...categories]
    const [moved] = updated.splice(index, 1)
    updated.splice(targetIndex, 0, moved)
    setCategories(updated)
    setIsDirty(true)
  }

  function updateCategory<K extends keyof Category>(id: string, field: K, value: Category[K]) {
    setCategories((prev) =>
      prev.map((c) => (c.id === id ? { ...c, [field]: value } : c))
    )
    setIsDirty(true)
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setErrorMessage(null)
    try {
      const payload = categories.map((cat, idx) => ({
        id: cat.id,
        display_order: idx + 1,
        show_on_home: cat.show_on_home !== false,
        show_in_menu: cat.show_in_menu !== false,
        subtitle: cat.subtitle,
        icon: cat.icon,
        image_url: cat.image_url,
        is_featured: cat.is_featured,
      }))

      const res = await saveFeaturedCategoriesAction(payload)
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
    <form onSubmit={handleSave} className="space-y-8 pb-20">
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
              Rayons &amp; Catégories en Vitrine
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Gérez les photos, sous-titres, icônes, ordre et visibilité dans la grille accueil et le menu latéral.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="text-xs font-semibold text-slate-600 bg-white px-3 py-1.5 rounded-xl border border-[#E9EDF3]">
            {categories.filter((c) => c.show_on_home !== false).length} affichées sur l&apos;accueil
          </div>
        </div>
      </div>

      <StorefrontSubnav />

      {/* ── Category Cards List ───────────────────────────────── */}
      <div className="space-y-5">
        {categories.map((cat, idx) => {
          const hasImage = Boolean(cat.image_url)

          return (
            <div
              key={cat.id}
              className={`bg-white rounded-2xl border p-5 sm:p-6 shadow-xs transition-all space-y-5 ${
                cat.show_on_home !== false ? "border-[#E9EDF3]" : "border-[#E9EDF3] bg-slate-50/60 opacity-80"
              }`}
            >
              {/* Header: Title, Order buttons, Toggles */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-lg bg-[#EEF3FB] text-[#0B2A5B] font-bold text-xs flex items-center justify-center">
                    #{idx + 1}
                  </span>
                  <div>
                    <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                      <span>{cat.name}</span>
                      {!hasImage && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                          <AlertCircle className="w-3 h-3" />
                          Image manquante
                        </span>
                      )}
                    </h3>
                    <p className="text-[11px] font-mono text-slate-400">
                      /category/{cat.slug}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {/* Move Up / Down */}
                  <button
                    type="button"
                    onClick={() => moveCategory(idx, "up")}
                    disabled={idx === 0}
                    className="w-8 h-8 rounded-lg border border-[#E9EDF3] hover:bg-slate-50 text-slate-500 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center cursor-pointer"
                  >
                    <ChevronUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveCategory(idx, "down")}
                    disabled={idx === categories.length - 1}
                    className="w-8 h-8 rounded-lg border border-[#E9EDF3] hover:bg-slate-50 text-slate-500 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center cursor-pointer"
                  >
                    <ChevronDown className="w-4 h-4" />
                  </button>

                  {/* Toggle show_on_home */}
                  <button
                    type="button"
                    onClick={() => updateCategory(cat.id, "show_on_home", cat.show_on_home === false ? true : false)}
                    className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                      cat.show_on_home !== false
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-slate-100 text-slate-500 border-[#E9EDF3]"
                    }`}
                  >
                    {cat.show_on_home !== false ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    <span>Grille Accueil</span>
                  </button>

                  {/* Toggle show_in_menu */}
                  <button
                    type="button"
                    onClick={() => updateCategory(cat.id, "show_in_menu", cat.show_in_menu === false ? true : false)}
                    className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                      cat.show_in_menu !== false
                        ? "bg-[#EEF3FB] text-[#0B2A5B] border-[#0B2A5B]/30"
                        : "bg-slate-100 text-slate-500 border-[#E9EDF3]"
                    }`}
                  >
                    <span>Menu Rayons</span>
                  </button>
                </div>
              </div>

              {/* Grid: Subtitle, Icon, Image */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                {/* Left 7 cols: Subtitle & Icon picker */}
                <div className="lg:col-span-7 space-y-4">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Sous-titre de la vignette (Description courte)
                    </label>
                    <input
                      type="text"
                      value={cat.subtitle || ""}
                      onChange={(e) => updateCategory(cat.id, "subtitle", e.target.value)}
                      placeholder="Ex : Primaire, Collège, Lycée ou Cahiers, stylos..."
                      className="w-full h-10 px-3 rounded-xl border border-[#E9EDF3] bg-white text-xs text-slate-900 focus:outline-hidden focus:border-[#0B2A5B]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-2">
                      Icône du rayon
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {AVAILABLE_ICONS.map((ic) => {
                        const Icon = ic.icon
                        const isSelected = (cat.icon || "BookOpen") === ic.id

                        return (
                          <button
                            key={ic.id}
                            type="button"
                            onClick={() => updateCategory(cat.id, "icon", ic.id)}
                            className={`flex items-center gap-2 p-2 rounded-lg border text-left transition-colors cursor-pointer ${
                              isSelected
                                ? "bg-[#0B2A5B] text-white border-[#0B2A5B]"
                                : "bg-[#F6F8FC] text-slate-700 border-[#E9EDF3] hover:bg-slate-100"
                            }`}
                          >
                            <Icon className="w-4 h-4 shrink-0" />
                            <span className="text-[11px] font-semibold truncate">{ic.label}</span>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                </div>

                {/* Right 5 cols: Image Uploader */}
                <div className="lg:col-span-5">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      <ImageIcon className="w-4 h-4 text-[#0B2A5B]" />
                      <span>Photo de couverture de la catégorie</span>
                    </span>
                  </div>
                  <ImageUploader
                    value={cat.image_url || ""}
                    onChange={(url) => updateCategory(cat.id, "image_url", url)}
                    recommendedSize="600×600px"
                    description="Ratio 1:1 ou 4:3 (recommandé 600×600px)."
                  />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* ── Sticky Save Bar ───────────────────────────────────── */}
      {(isDirty || savedSuccess || errorMessage) && (
        <div className="fixed bottom-6 inset-x-4 sm:inset-x-auto sm:right-8 z-40 max-w-lg bg-white/95 backdrop-blur-md border border-[#E9EDF3] rounded-2xl p-4 shadow-xl flex items-center justify-between gap-4 transition-all">
          <div className="min-w-0">
            {savedSuccess && (
              <span className="text-xs font-bold text-emerald-600 flex items-center gap-1.5">
                <Check className="w-4 h-4" /> Catégories enregistrées et publiées !
              </span>
            )}
            {errorMessage && (
              <span className="text-xs font-bold text-red-600">
                {errorMessage}
              </span>
            )}
            {isDirty && !savedSuccess && !errorMessage && (
              <span className="text-xs font-bold text-slate-700">
                Modifications non enregistrées
              </span>
            )}
          </div>

          <button
            type="submit"
            disabled={saving || !isDirty}
            className="inline-flex items-center gap-2 h-10 px-5 rounded-xl bg-[#0B2A5B] hover:bg-[#123B7A] text-white text-xs font-bold transition-all shadow-md disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shrink-0"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? "Enregistrement..." : "Enregistrer les rayons"}</span>
          </button>
        </div>
      )}
    </form>
  )
}

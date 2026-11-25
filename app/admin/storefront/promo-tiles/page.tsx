"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import {
  ArrowLeft,
  Save,
  Check,
  Sliders,
  Sparkles,
  Truck,
  ShieldCheck,
  Tag,
  BookOpen,
  Percent,
  Gift,
  Eye,
  EyeOff,
  Image as ImageIcon,
} from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { ImageUploader } from "@/components/admin/ImageUploader"
import { savePromoTilesAction } from "@/lib/actions/storefront-actions"
import { StorefrontSubnav } from "@/components/admin/StorefrontSubnav"
import type { PromoTile } from "@/types"

const AVAILABLE_ICONS = [
  { id: "Sparkles", label: "Étoiles / Promos", icon: Sparkles },
  { id: "Truck", label: "Camion / Livraison", icon: Truck },
  { id: "ShieldCheck", label: "Bouclier / Sécurité", icon: ShieldCheck },
  { id: "Tag", label: "Étiquette / Prix", icon: Tag },
  { id: "BookOpen", label: "Livre / Manuels", icon: BookOpen },
  { id: "Percent", label: "Pourcentage / Solde", icon: Percent },
  { id: "Gift", label: "Cadeau / Offre", icon: Gift },
]

export default function PromoTilesAdminPage() {
  const [tiles, setTiles] = useState<PromoTile[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [savedSuccess, setSavedSuccess] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isDirty, setIsDirty] = useState(false)

  async function loadTiles() {
    setIsLoading(true)
    try {
      const supabase = createClient()
      const { data } = await supabase
        .from("promo_tiles")
        .select("*")
        .order("display_order", { ascending: true })

      if (data && data.length > 0) {
        setTiles(data as PromoTile[])
      } else {
        // Fallback default 2 tiles
        setTiles([
          {
            id: crypto.randomUUID(),
            title: "Meilleures Offres & Bons Plans",
            subtitle: "Remises et promotions exclusives sur vos fournitures et manuels.",
            link: "/meilleures-offres",
            link_label: "Voir les offres",
            image_url: null,
            icon: "Sparkles",
            background_style: "default",
            is_active: true,
            display_order: 1,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
          {
            id: crypto.randomUUID(),
            title: "Livraison offerte dès 300 DH",
            subtitle: "Partout au Maroc à domicile sous 24 à 48h.",
            link: "/boutique",
            link_label: "Commander",
            image_url: null,
            icon: "Truck",
            background_style: "default",
            is_active: true,
            display_order: 2,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
        ])
      }
    } catch (err) {
      console.warn("[promo-tiles] Error loading:", err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadTiles()
  }, [])

  function updateField<K extends keyof PromoTile>(id: string, field: K, value: PromoTile[K]) {
    setTiles((prev) =>
      prev.map((t) => (t.id === id ? { ...t, [field]: value } : t))
    )
    setIsDirty(true)
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setErrorMessage(null)
    try {
      const res = await savePromoTilesAction(tiles)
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
              Pavés Promotionnels (2 Tuiles Latérales)
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Gérez les deux cartes d&apos;accroche situées à droite du slider d&apos;accueil.
            </p>
          </div>
        </div>
      </div>

      <StorefrontSubnav />

      {/* ── Tiles Grid ────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {tiles.slice(0, 2).map((tile, idx) => (
          <div
            key={tile.id}
            className="bg-white rounded-2xl border border-[#E9EDF3] p-5 sm:p-6 shadow-xs space-y-5"
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-lg bg-[#EEF3FB] text-[#0B2A5B] font-bold text-xs flex items-center justify-center">
                  #{idx + 1}
                </span>
                <span className="text-xs font-bold uppercase tracking-wider text-[#0B2A5B]">
                  Tuile #{idx + 1} ({idx === 0 ? "Haut" : "Bas"})
                </span>
              </div>

              <button
                type="button"
                onClick={() => updateField(tile.id, "is_active", !tile.is_active)}
                className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                  tile.is_active
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : "bg-slate-100 text-slate-500 border-[#E9EDF3]"
                }`}
              >
                {tile.is_active ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                <span>{tile.is_active ? "Active" : "Désactivée"}</span>
              </button>
            </div>

            {/* Inputs */}
            <div>
              <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                Titre Principal *
              </label>
              <input
                type="text"
                required
                value={tile.title}
                onChange={(e) => updateField(tile.id, "title", e.target.value)}
                placeholder="Ex : Meilleures Offres & Bons Plans"
                className="w-full h-10 px-3 rounded-xl border border-[#E9EDF3] bg-white text-xs text-slate-900 font-semibold focus:outline-hidden focus:border-[#0B2A5B]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                Sous-titre / Description
              </label>
              <input
                type="text"
                value={tile.subtitle ?? ""}
                onChange={(e) => updateField(tile.id, "subtitle", e.target.value)}
                placeholder="Ex : Remises et promotions exclusives sur vos fournitures"
                className="w-full h-10 px-3 rounded-xl border border-[#E9EDF3] bg-white text-xs text-slate-700 focus:outline-hidden focus:border-[#0B2A5B]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Lien de redirection *
                </label>
                <input
                  type="text"
                  required
                  value={tile.link ?? ""}
                  onChange={(e) => updateField(tile.id, "link", e.target.value)}
                  placeholder="Ex : /meilleures-offres"
                  className="w-full h-10 px-3 rounded-xl border border-[#E9EDF3] bg-white text-xs text-slate-700 focus:outline-hidden focus:border-[#0B2A5B]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Libellé du lien
                </label>
                <input
                  type="text"
                  value={tile.link_label ?? ""}
                  onChange={(e) => updateField(tile.id, "link_label", e.target.value)}
                  placeholder="Ex : Voir les offres"
                  className="w-full h-10 px-3 rounded-xl border border-[#E9EDF3] bg-white text-xs text-slate-700 focus:outline-hidden focus:border-[#0B2A5B]"
                />
              </div>
            </div>

            {/* Icon Selector */}
            <div>
              <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-2">
                Icône d&apos;illustration
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {AVAILABLE_ICONS.map((ic) => {
                  const Icon = ic.icon
                  const isSelected = (tile.icon || "Sparkles") === ic.id

                  return (
                    <button
                      key={ic.id}
                      type="button"
                      onClick={() => updateField(tile.id, "icon", ic.id)}
                      className={`flex items-center gap-2 p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                        isSelected
                          ? "bg-[#0B2A5B] text-white border-[#0B2A5B]"
                          : "bg-[#F6F8FC] text-slate-700 border-[#E9EDF3] hover:bg-slate-100"
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="text-[11px] font-semibold truncate">{ic.label.split("/")[0]}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Image Uploader */}
            <div className="pt-2">
              <div className="flex items-center gap-1.5 mb-2">
                <ImageIcon className="w-4 h-4 text-[#0B2A5B]" />
                <span className="text-xs font-bold text-slate-900">
                  Visuel d&apos;arrière-plan (Optionnel)
                </span>
              </div>
              <ImageUploader
                value={tile.image_url || ""}
                onChange={(url) => updateField(tile.id, "image_url", url)}
                recommendedSize="600×400px"
                description="Image de fond subtile (recommandé 600×400px)."
              />
            </div>
          </div>
        ))}
      </div>

      {/* ── Sticky Save Bar ───────────────────────────────────── */}
      {(isDirty || savedSuccess || errorMessage) && (
        <div className="fixed bottom-6 inset-x-4 sm:inset-x-auto sm:right-8 z-40 max-w-lg bg-white/95 backdrop-blur-md border border-[#E9EDF3] rounded-2xl p-4 shadow-xl flex items-center justify-between gap-4 transition-all">
          <div className="min-w-0">
            {savedSuccess && (
              <span className="text-xs font-bold text-emerald-600 flex items-center gap-1.5">
                <Check className="w-4 h-4" /> Tuiles enregistrées et publiées !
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
            <span>{saving ? "Enregistrement..." : "Enregistrer les tuiles"}</span>
          </button>
        </div>
      )}
    </form>
  )
}

"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import {
  ArrowLeft,
  Save,
  Plus,
  Trash2,
  Check,
  Sparkles,
  ChevronUp,
  ChevronDown,
  Clock,
  Sliders,
  Palette,
  Eye,
  EyeOff,
  Image as ImageIcon,
} from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { ImageUploader } from "@/components/admin/ImageUploader"
import { saveHeroSlidesAction, deleteHeroSlideAction } from "@/lib/actions/storefront-actions"
import { StorefrontSubnav } from "@/components/admin/StorefrontSubnav"
import type { HeroSlide } from "@/types"

export default function HeroSlidesAdminPage() {
  const [slides, setSlides] = useState<HeroSlide[]>([])
  const [sliderSettings, setSliderSettings] = useState<{
    autoplay: boolean
    interval: number
    transition: "fondu" | "glissement"
  }>({
    autoplay: true,
    interval: 5,
    transition: "glissement",
  })
  const [isLoading, setIsLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [savedSuccess, setSavedSuccess] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isDirty, setIsDirty] = useState(false)

  async function loadData() {
    setIsLoading(true)
    try {
      const supabase = createClient()
      const [slidesRes, settingsRes] = await Promise.all([
        supabase.from("hero_slides").select("*").order("display_order", { ascending: true }),
        supabase.from("store_settings").select("slider_settings").eq("id", 1).maybeSingle(),
      ])

      if (slidesRes.data) {
        setSlides(slidesRes.data as HeroSlide[])
      }
      if (settingsRes.data && (settingsRes.data as any).slider_settings) {
        setSliderSettings({
          autoplay: (settingsRes.data as any).slider_settings.autoplay ?? true,
          interval: (settingsRes.data as any).slider_settings.interval ?? 5,
          transition: (settingsRes.data as any).slider_settings.transition ?? "glissement",
        })
      }
    } catch (err) {
      console.warn("[hero-slides] Error loading:", err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  function moveSlide(index: number, direction: "up" | "down") {
    if (
      (direction === "up" && index === 0) ||
      (direction === "down" && index === slides.length - 1)
    ) {
      return
    }
    const targetIndex = direction === "up" ? index - 1 : index + 1
    const updated = [...slides]
    const [moved] = updated.splice(index, 1)
    updated.splice(targetIndex, 0, moved)
    setSlides(updated)
    setIsDirty(true)
  }

  function handleAddSlide() {
    const newSlide: HeroSlide = {
      id: crypto.randomUUID(),
      title: "Nouvelle Bannière",
      subtitle: "Description d'accroche mise en avant sur le carrousel.",
      eyebrow: "Offre Spéciale",
      cta_text: "Découvrir la sélection",
      cta_link: "/boutique",
      cta2_text: "Nos promotions",
      cta2_link: "/meilleures-offres",
      image_url: "/storefront.jpg",
      mobile_image_url: null,
      alt_text: "Nouvelle Bannière ProExcel",
      text_color: "clair",
      overlay_opacity: 40,
      background_style: null,
      is_active: true,
      display_order: slides.length + 1,
      starts_at: null,
      ends_at: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
    setSlides((prev) => [...prev, newSlide])
    setIsDirty(true)
  }

  async function handleDeleteSlide(id: string) {
    if (!confirm("Voulez-vous vraiment supprimer cette diapositive ?")) return
    setSlides((prev) => prev.filter((s) => s.id !== id))
    try {
      await deleteHeroSlideAction(id)
      setIsDirty(true)
    } catch (err) {
      console.warn("Delete slide err:", err)
    }
  }

  function updateField<K extends keyof HeroSlide>(id: string, field: K, value: HeroSlide[K]) {
    setSlides((prev) =>
      prev.map((s) => (s.id === id ? { ...s, [field]: value } : s))
    )
    setIsDirty(true)
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setErrorMessage(null)
    try {
      const res = await saveHeroSlidesAction(slides, sliderSettings)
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
              Carrousel d&apos;Accueil &amp; Slides Hero
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Gérez les diapositives, visuels, boutons d&apos;action et paramètres de défilement.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleAddSlide}
            className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl border border-[#E9EDF3] bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold transition-all shadow-2xs cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#0B2A5B]" />
            <span>Ajouter une diapositive</span>
          </button>
        </div>
      </div>

      <StorefrontSubnav />

      {/* ── Slider Settings Card ──────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-[#E9EDF3] p-5 sm:p-6 shadow-xs">
        <div className="flex items-center gap-2 mb-4">
          <Sliders className="w-4 h-4 text-[#0B2A5B]" />
          <h2 className="text-sm font-bold text-slate-900">
            Paramètres du Carrousel
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {/* Autoplay Toggle */}
          <div className="p-4 rounded-xl bg-[#F6F8FC] border border-[#E9EDF3] flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-900">Défilement automatique</p>
              <p className="text-[11px] text-slate-500">Passe à la slide suivante (pause au survol)</p>
            </div>
            <input
              type="checkbox"
              checked={sliderSettings.autoplay}
              onChange={(e) => {
                setSliderSettings((prev) => ({ ...prev, autoplay: e.target.checked }))
                setIsDirty(true)
              }}
              className="w-5 h-5 rounded-md text-[#0B2A5B] focus:ring-[#0B2A5B] cursor-pointer"
            />
          </div>

          {/* Autoplay Interval Slider */}
          <div className="p-4 rounded-xl bg-[#F6F8FC] border border-[#E9EDF3]">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-900">Vitesse d&apos;affichage</span>
              <span className="text-xs font-bold text-[#0B2A5B] bg-white px-2 py-0.5 rounded-md border border-[#E9EDF3]">
                {sliderSettings.interval} secondes
              </span>
            </div>
            <input
              type="range"
              min="3"
              max="12"
              step="1"
              value={sliderSettings.interval}
              onChange={(e) => {
                setSliderSettings((prev) => ({ ...prev, interval: Number(e.target.value) }))
                setIsDirty(true)
              }}
              className="w-full accent-[#0B2A5B] cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400 mt-1">
              <span>Rapide (3s)</span>
              <span>Lent (12s)</span>
            </div>
          </div>

          {/* Transition Type */}
          <div className="p-4 rounded-xl bg-[#F6F8FC] border border-[#E9EDF3]">
            <p className="text-xs font-bold text-slate-900 mb-2">Effet de transition</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setSliderSettings((prev) => ({ ...prev, transition: "glissement" }))
                  setIsDirty(true)
                }}
                className={`h-9 px-3 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${sliderSettings.transition === "glissement"
                    ? "bg-[#0B2A5B] text-white border-[#0B2A5B]"
                    : "bg-white text-slate-600 border-[#E9EDF3] hover:bg-slate-50"
                  }`}
              >
                Glissement
              </button>
              <button
                type="button"
                onClick={() => {
                  setSliderSettings((prev) => ({ ...prev, transition: "fondu" }))
                  setIsDirty(true)
                }}
                className={`h-9 px-3 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${sliderSettings.transition === "fondu"
                    ? "bg-[#0B2A5B] text-white border-[#0B2A5B]"
                    : "bg-white text-slate-600 border-[#E9EDF3] hover:bg-slate-50"
                  }`}
              >
                Fondu
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ── Slides List ───────────────────────────────────────── */}
      <div className="space-y-6">
        {slides.map((slide, idx) => (
          <div
            key={slide.id}
            className="bg-white rounded-2xl border border-[#E9EDF3] p-5 sm:p-6 shadow-xs space-y-6"
          >
            {/* Header: Slide Number, Move & Status Controls */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <span className="w-7 h-7 rounded-lg bg-[#EEF3FB] text-[#0B2A5B] font-bold text-xs flex items-center justify-center">
                  #{idx + 1}
                </span>
                <h3 className="font-bold text-sm text-slate-900">
                  {slide.title || "Diapositive sans titre"}
                </h3>
              </div>

              <div className="flex items-center gap-2">
                {/* Move buttons */}
                <button
                  type="button"
                  onClick={() => moveSlide(idx, "up")}
                  disabled={idx === 0}
                  className="w-8 h-8 rounded-lg border border-[#E9EDF3] hover:bg-slate-50 text-slate-500 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center cursor-pointer"
                >
                  <ChevronUp className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => moveSlide(idx, "down")}
                  disabled={idx === slides.length - 1}
                  className="w-8 h-8 rounded-lg border border-[#E9EDF3] hover:bg-slate-50 text-slate-500 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center cursor-pointer"
                >
                  <ChevronDown className="w-4 h-4" />
                </button>

                {/* Active switch */}
                <button
                  type="button"
                  onClick={() => updateField(slide.id, "is_active", !slide.is_active)}
                  className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${slide.is_active
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-slate-100 text-slate-500 border-[#E9EDF3]"
                    }`}
                >
                  {slide.is_active ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>{slide.is_active ? "Active" : "Désactivée"}</span>
                </button>

                {/* Delete button */}
                <button
                  type="button"
                  onClick={() => handleDeleteSlide(slide.id)}
                  className="w-8 h-8 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 flex items-center justify-center transition-colors cursor-pointer ml-1"
                  aria-label="Supprimer la diapositive"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Grid 1: Text Content */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Surtitre (Badge Eyebrow)
                </label>
                <input
                  type="text"
                  value={slide.eyebrow || ""}
                  onChange={(e) => updateField(slide.id, "eyebrow", e.target.value)}
                  placeholder="Ex : Fournitures & papeterie"
                  className="w-full h-10 px-3 rounded-xl border border-[#E9EDF3] bg-white text-xs text-slate-900 focus:outline-hidden focus:border-[#0B2A5B]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Titre Principal *
                </label>
                <input
                  type="text"
                  required
                  value={slide.title}
                  onChange={(e) => updateField(slide.id, "title", e.target.value)}
                  placeholder="Ex : Tout pour la réussite scolaire"
                  className="w-full h-10 px-3 rounded-xl border border-[#E9EDF3] bg-white text-xs text-slate-900 focus:outline-hidden focus:border-[#0B2A5B]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Sous-titre / Description
                </label>
                <input
                  type="text"
                  value={slide.subtitle || ""}
                  onChange={(e) => updateField(slide.id, "subtitle", e.target.value)}
                  placeholder="Ex : Manuels scolaires certifiés..."
                  className="w-full h-10 px-3 rounded-xl border border-[#E9EDF3] bg-white text-xs text-slate-900 focus:outline-hidden focus:border-[#0B2A5B]"
                />
              </div>
            </div>

            {/* Grid 2: Call to Actions (CTA 1 & CTA 2) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 p-4 rounded-xl bg-[#F6F8FC] border border-[#E9EDF3]">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Bouton 1 (Texte)
                </label>
                <input
                  type="text"
                  value={slide.cta_text || ""}
                  onChange={(e) => updateField(slide.id, "cta_text", e.target.value)}
                  placeholder="Ex : Découvrir la boutique"
                  className="w-full h-9 px-3 rounded-lg border border-[#E9EDF3] bg-white text-xs text-slate-900 focus:outline-hidden focus:border-[#0B2A5B]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Bouton 1 (Lien)
                </label>
                <input
                  type="text"
                  value={slide.cta_link || ""}
                  onChange={(e) => updateField(slide.id, "cta_link", e.target.value)}
                  placeholder="Ex : /boutique"
                  className="w-full h-9 px-3 rounded-lg border border-[#E9EDF3] bg-white text-xs text-slate-900 focus:outline-hidden focus:border-[#0B2A5B]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Bouton 2 (Texte optionnel)
                </label>
                <input
                  type="text"
                  value={slide.cta2_text || ""}
                  onChange={(e) => updateField(slide.id, "cta2_text", e.target.value)}
                  placeholder="Ex : Nos offres"
                  className="w-full h-9 px-3 rounded-lg border border-[#E9EDF3] bg-white text-xs text-slate-900 focus:outline-hidden focus:border-[#0B2A5B]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Bouton 2 (Lien)
                </label>
                <input
                  type="text"
                  value={slide.cta2_link || ""}
                  onChange={(e) => updateField(slide.id, "cta2_link", e.target.value)}
                  placeholder="Ex : /meilleures-offres"
                  className="w-full h-9 px-3 rounded-lg border border-[#E9EDF3] bg-white text-xs text-slate-900 focus:outline-hidden focus:border-[#0B2A5B]"
                />
              </div>
            </div>

            {/* Grid 3: Visual & Styling Controls */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Couleur du texte
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => updateField(slide.id, "text_color", "clair")}
                    className={`h-9 px-3 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${slide.text_color !== "sombre"
                        ? "bg-[#0B2A5B] text-white border-[#0B2A5B]"
                        : "bg-white text-slate-700 border-[#E9EDF3]"
                      }`}
                  >
                    Clair (Blanc)
                  </button>
                  <button
                    type="button"
                    onClick={() => updateField(slide.id, "text_color", "sombre")}
                    className={`h-9 px-3 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${slide.text_color === "sombre"
                        ? "bg-[#0B2A5B] text-white border-[#0B2A5B]"
                        : "bg-white text-slate-700 border-[#E9EDF3]"
                      }`}
                  >
                    Sombre (Foncé)
                  </button>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                    Opacité du calque sombre
                  </label>
                  <span className="text-xs font-bold text-[#0B2A5B]">
                    {slide.overlay_opacity ?? 40}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="90"
                  step="5"
                  value={slide.overlay_opacity ?? 40}
                  onChange={(e) => updateField(slide.id, "overlay_opacity", Number(e.target.value))}
                  className="w-full accent-[#0B2A5B] cursor-pointer mt-2"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Texte alternatif (Accessibilité SEO)
                </label>
                <input
                  type="text"
                  value={slide.alt_text || ""}
                  onChange={(e) => updateField(slide.id, "alt_text", e.target.value)}
                  placeholder="Ex : Bannière rentrée scolaire 2026"
                  className="w-full h-9 px-3 rounded-xl border border-[#E9EDF3] bg-white text-xs text-slate-900 focus:outline-hidden focus:border-[#0B2A5B]"
                />
              </div>
            </div>

            {/* Grid 4: Image Uploaders (Desktop & Mobile) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              <div>
                <div className="flex items-center gap-1.5 mb-2">
                  <ImageIcon className="w-4 h-4 text-[#0B2A5B]" />
                  <span className="text-xs font-bold text-slate-900">
                    Visuel Diapositive Ordinateur / Tablette *
                  </span>
                </div>
                <ImageUploader
                  value={slide.image_url || ""}
                  onChange={(url) => updateField(slide.id, "image_url", url)}
                  recommendedSize="1600×700px"
                  description="Format recommandé : 1600×700 px (JPG/WebP/PNG max 5Mo)."
                />
              </div>

              <div>
                <div className="flex items-center gap-1.5 mb-2">
                  <ImageIcon className="w-4 h-4 text-[#0B2A5B]" />
                  <span className="text-xs font-bold text-slate-900">
                    Visuel Spécifique Mobile (Optionnel)
                  </span>
                </div>
                <ImageUploader
                  value={slide.mobile_image_url || ""}
                  onChange={(url) => updateField(slide.id, "mobile_image_url", url)}
                  recommendedSize="800×800px"
                  description="Format vertical ou carré recommandé : 800×800px (Optionnel)."
                />
              </div>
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
                <Check className="w-4 h-4" /> Bannières enregistrées et publiées !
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
            <span>{saving ? "Enregistrement..." : "Enregistrer les bannières"}</span>
          </button>
        </div>
      )}
    </form>
  )
}

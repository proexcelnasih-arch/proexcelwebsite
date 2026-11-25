"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import {
  Sparkles,
  Sliders,
  Layers,
  Package,
  ArrowRight,
  Eye,
  EyeOff,
  ChevronUp,
  ChevronDown,
  Save,
  Check,
  ExternalLink,
  ShieldCheck,
  MessageCircle,
  HelpCircle,
  Mail,
  SlidersHorizontal,
  Award,
  FileText,
  Palette,
} from "lucide-react"
import { DEFAULT_HOMEPAGE_SECTIONS } from "@/lib/storefront-defaults"
import { saveHomepageSectionsAction } from "@/lib/actions/storefront-actions"
import { createClient } from "@/lib/supabase/client"
import type { HomepageSection } from "@/types"
import { StorefrontSubnav } from "@/components/admin/StorefrontSubnav"

export default function StorefrontOverviewPage() {
  const [sections, setSections] = useState<HomepageSection[]>(DEFAULT_HOMEPAGE_SECTIONS)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [savedSuccess, setSavedSuccess] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isDirty, setIsDirty] = useState(false)
  const [expandedSection, setExpandedSection] = useState<string | null>(null)

  // Sub-modules quick links
  const subModules = [
    {
      title: "Hero Slider & Carrousel",
      description: "Visuels grand format, carrousel d'accueil, textes et boutons d'action.",
      href: "/admin/storefront/hero-slides",
      icon: Sparkles,
      tag: "Carrousel",
    },
    {
      title: "Pavés Promotionnels (2 Tuiles)",
      description: "Cartes d'accroche latérales à droite du grand slider d'accueil.",
      href: "/admin/storefront/promo-tiles",
      icon: Sliders,
      tag: "Encarts",
    },
    {
      title: "Rayons en Vitrine",
      description: "Ordre des catégories, visuels, sous-titres et visibilité sur l'accueil et menu.",
      href: "/admin/storefront/featured-categories",
      icon: Layers,
      tag: "Rayonnage",
    },
    {
      title: "Produits en Vedette",
      description: "Sélectionnez les articles affichés dans Meilleures Ventes, Nouveautés et Offres.",
      href: "/admin/storefront/featured-products",
      icon: Package,
      tag: "Articles",
    },
    {
      title: "Marques Partenaires",
      description: "Logos, ordre et visibilité des marques de référence sur la vitrine.",
      href: "/admin/storefront/brands",
      icon: Award,
      tag: "Marques",
    },
    {
      title: "Bandeau Avantages & Services",
      description: "Les 4 engagements et garanties (livraison, authenticité, paiement).",
      href: "/admin/storefront/benefits",
      icon: ShieldCheck,
      tag: "Services",
    },
    {
      title: "Bannière Liste WhatsApp",
      description: "Accroche, étapes d'envoi de la liste scolaire et bouton WhatsApp.",
      href: "/admin/storefront/whatsapp-banner",
      icon: MessageCircle,
      tag: "WhatsApp",
    },
    {
      title: "Foire Aux Questions (FAQ)",
      description: "Gestion des catégories, questions/réponses et sélection accueil.",
      href: "/admin/faq",
      icon: HelpCircle,
      tag: "Support",
    },
    {
      title: "Pages & Contenu Légal",
      description: "Pages de contact, livraison, retours, CGV et mentions légales.",
      href: "/admin/pages",
      icon: FileText,
      tag: "Pages",
    },
    {
      title: "Pied de page (Footer)",
      description: "Copyright, masquage des brouillons légaux et sections visibles.",
      href: "/admin/storefront/footer",
      icon: Layers,
      tag: "Footer",
    },
    {
      title: "Avis Clients",
      description: "Modérez et validez les commentaires et notes déposés sur les produits.",
      href: "/admin/reviews",
      icon: Award,
      tag: "Avis",
    },
    {
      title: "Apparence & Couleurs",
      description: "Palette chromatique de la vitrine avec vérificateur de contraste WCAG.",
      href: "/admin/settings/appearance",
      icon: Palette,
      tag: "Thème",
    },
  ]

  useEffect(() => {
    async function loadSections() {
      try {
        const supabase = createClient()
        const { data, error } = await (supabase as any)
          .from("homepage_sections")
          .select("*")
          .order("sort_order", { ascending: true })

        if (data && data.length > 0) {
          // Merge with defaults to ensure all 11 sections exist
          const merged = DEFAULT_HOMEPAGE_SECTIONS.map((def) => {
            const found = data.find((d: any) => d.key === def.key)
            return found ? { ...def, ...found } : def
          }).sort((a, b) => a.sort_order - b.sort_order)
          setSections(merged)
        }
      } catch (err) {
        console.warn("[storefront] Load error:", err)
      } finally {
        setLoading(false)
      }
    }
    loadSections()
  }, [])

  function moveSection(index: number, direction: "up" | "down") {
    if (
      (direction === "up" && index === 0) ||
      (direction === "down" && index === sections.length - 1)
    ) {
      return
    }
    const targetIndex = direction === "up" ? index - 1 : index + 1
    const updated = [...sections]
    const [moved] = updated.splice(index, 1)
    updated.splice(targetIndex, 0, moved)

    // Reassign sort_order
    const reordered = updated.map((sec, idx) => ({
      ...sec,
      sort_order: idx + 1,
    }))

    setSections(reordered)
    setIsDirty(true)
  }

  function toggleVisibility(key: string) {
    setSections((prev) =>
      prev.map((s) => (s.key === key ? { ...s, is_visible: !s.is_visible } : s))
    )
    setIsDirty(true)
  }

  function updateSectionField(key: string, field: "eyebrow" | "title" | "subtitle", value: string) {
    setSections((prev) =>
      prev.map((s) => (s.key === key ? { ...s, [field]: value } : s))
    )
    setIsDirty(true)
  }

  async function handleSave() {
    setSaving(true)
    setErrorMessage(null)
    try {
      const res = await saveHomepageSectionsAction(sections)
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
      {/* ── Page Header ───────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold text-[#0F172A] tracking-tight leading-tight">
            Vitrine et CMS
          </h1>
          <p className="text-sm text-[#64748B] mt-1">
            Personnalisez l&apos;ordre des sections, les carrousels, bandeaux et contenus de votre boutique en ligne.
          </p>
        </div>

        <Link
          href="/"
          target="_blank"
          className="inline-flex items-center gap-1.5 h-11 px-4 rounded-[12px] border border-[#E9EDF3] bg-white hover:bg-[#F3F5F9] text-[#0F172A] text-xs font-semibold transition-colors shadow-2xs min-h-[44px]"
        >
          <ExternalLink className="w-4 h-4 text-[#0B2A5B]" />
          <span>Voir la vitrine en direct</span>
        </Link>
      </div>

      {/* ── Secondary Horizontal Subnav ────────────────────────── */}
      <StorefrontSubnav />

      {/* ── Sub-Modules Shortcuts Grid ────────────────────────── */}
      <div>
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
          Éditeurs de modules spécialisés
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {subModules.map((mod) => {
            const Icon = mod.icon
            return (
              <Link
                key={mod.href}
                href={mod.href}
                className="bg-white border border-[#E9EDF3] rounded-2xl p-5 shadow-xs hover:shadow-md hover:border-[#0B2A5B]/40 hover:-translate-y-0.5 transition-all group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 rounded-xl bg-[#EEF3FB] text-[#0B2A5B] flex items-center justify-center group-hover:bg-[#0B2A5B] group-hover:text-white transition-colors">
                      <Icon className="w-5 h-5" strokeWidth={1.75} />
                    </div>
                    <span className="text-[10px] font-bold text-[#0B2A5B] bg-[#EEF3FB] px-2.5 py-0.5 rounded-full">
                      {mod.tag}
                    </span>
                  </div>

                  <h3 className="font-bold text-sm text-slate-900 group-hover:text-[#0B2A5B] transition-colors mb-1">
                    {mod.title}
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">
                    {mod.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-[#0B2A5B]">
                  <span>Configurer</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            )
          })}
        </div>
      </div>

      {/* ── Sections Manager (Drag/Reorder & Visibility) ───────── */}
      <div className="bg-white border border-[#E9EDF3] rounded-2xl shadow-xs overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-[#E9EDF3] bg-[#F6F8FC]/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-[#0B2A5B]" />
              <span>Organisation &amp; Ordre des Sections d&apos;accueil</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Réorganisez l&apos;ordre d&apos;affichage, activez ou masquez les sections, et modifiez leurs titres.
            </p>
          </div>

          <div className="text-xs text-slate-500 font-medium bg-white px-3 py-1.5 rounded-xl border border-[#E9EDF3] self-start sm:self-auto">
            {sections.filter((s) => s.is_visible).length} / {sections.length} sections actives
          </div>
        </div>

        {/* Section Rows */}
        <div className="divide-y divide-slate-100">
          {sections.map((sec, idx) => {
            const isExpanded = expandedSection === sec.key

            return (
              <div
                key={sec.key}
                className={`transition-colors ${sec.is_visible ? "bg-white" : "bg-slate-50/70 opacity-70"}`}
              >
                <div className="p-4 sm:p-5 flex items-center justify-between gap-3">
                  {/* Left: Reorder Controls + Order Number */}
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="w-6 text-center text-xs font-extrabold text-slate-400">
                      {idx + 1}
                    </span>
                    <div className="flex flex-col gap-0.5">
                      <button
                        type="button"
                        onClick={() => moveSection(idx, "up")}
                        disabled={idx === 0}
                        aria-label="Monter la section"
                        className="w-7 h-6 rounded-md border border-[#E9EDF3] hover:bg-slate-100 flex items-center justify-center text-slate-500 disabled:opacity-25 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <ChevronUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveSection(idx, "down")}
                        disabled={idx === sections.length - 1}
                        aria-label="Descendre la section"
                        className="w-7 h-6 rounded-md border border-[#E9EDF3] hover:bg-slate-100 flex items-center justify-center text-slate-500 disabled:opacity-25 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <ChevronDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Middle: Section Name & Status */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-bold text-slate-900 truncate">
                        {sec.name}
                      </h4>
                      <span className="text-[10px] font-mono font-medium text-slate-400 px-1.5 py-0.5 rounded bg-slate-100">
                        {sec.key}
                      </span>
                    </div>
                    {sec.title && (
                      <p className="text-xs text-slate-500 truncate mt-0.5">
                        Titre affiché : <span className="font-semibold text-slate-700">« {sec.title} »</span>
                      </p>
                    )}
                  </div>

                  {/* Right: Visibility Toggle & Expand Button */}
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleVisibility(sec.key)}
                      className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                        sec.is_visible
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                          : "bg-slate-100 text-slate-500 border-[#E9EDF3] hover:bg-slate-200"
                      }`}
                    >
                      {sec.is_visible ? (
                        <>
                          <Eye className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Visible</span>
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Masquée</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setExpandedSection(isExpanded ? null : sec.key)}
                      className="inline-flex items-center justify-center w-8 h-8 rounded-xl border border-[#E9EDF3] hover:bg-slate-100 text-slate-600 transition-colors cursor-pointer"
                      aria-label="Modifier les textes"
                    >
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Collapsible Text Editor */}
                {isExpanded && (
                  <div className="p-4 sm:p-5 pt-0 bg-[#F6F8FC]/60 border-t border-slate-100 grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                        Surtitre (Eyebrow)
                      </label>
                      <input
                        type="text"
                        value={sec.eyebrow || ""}
                        onChange={(e) => updateSectionField(sec.key, "eyebrow", e.target.value)}
                        placeholder="Ex : Nos Univers"
                        className="w-full h-9 px-3 rounded-xl border border-[#E9EDF3] bg-white text-xs text-slate-900 focus:outline-hidden focus:border-[#0B2A5B]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                        Titre principal
                      </label>
                      <input
                        type="text"
                        value={sec.title || ""}
                        onChange={(e) => updateSectionField(sec.key, "title", e.target.value)}
                        placeholder="Ex : Explorez nos rayons"
                        className="w-full h-9 px-3 rounded-xl border border-[#E9EDF3] bg-white text-xs text-slate-900 focus:outline-hidden focus:border-[#0B2A5B]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                        Sous-titre / Description
                      </label>
                      <input
                        type="text"
                        value={sec.subtitle || ""}
                        onChange={(e) => updateSectionField(sec.key, "subtitle", e.target.value)}
                        placeholder="Ex : Tout le nécessaire scolaire..."
                        className="w-full h-9 px-3 rounded-xl border border-[#E9EDF3] bg-white text-xs text-slate-900 focus:outline-hidden focus:border-[#0B2A5B]"
                      />
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* ── Sticky Save Bar ───────────────────────────────────── */}
      {(isDirty || savedSuccess || errorMessage) && (
        <div className="fixed bottom-6 inset-x-4 sm:inset-x-auto sm:right-8 z-40 max-w-lg bg-white/95 backdrop-blur-md border border-[#E9EDF3] rounded-2xl p-4 shadow-xl flex items-center justify-between gap-4 transition-all">
          <div className="min-w-0">
            {savedSuccess && (
              <span className="text-xs font-bold text-emerald-600 flex items-center gap-1.5">
                <Check className="w-4 h-4" /> Modifications enregistrées et publiées !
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
            type="button"
            onClick={handleSave}
            disabled={saving || !isDirty}
            className="inline-flex items-center gap-2 h-10 px-5 rounded-xl bg-[#0B2A5B] hover:bg-[#123B7A] text-white text-xs font-bold transition-all shadow-md disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shrink-0"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? "Enregistrement..." : "Enregistrer l'organisation"}</span>
          </button>
        </div>
      )}
    </div>
  )
}

"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import {
  ArrowLeft,
  Save,
  Check,
  Palette,
  RotateCcw,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  Sliders,
  Eye,
  Info,
} from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { DEFAULT_THEME_SETTINGS } from "@/lib/storefront-defaults"
import { saveThemeSettingsAction } from "@/lib/actions/storefront-actions"
import { SettingsSubnav } from "@/components/admin/SettingsSubnav"
import { isValidHex, checkWcagContrast } from "@/lib/color-utils"
import type { ThemeSettings } from "@/types"

interface PresetPalette {
  id: string
  name: string
  description: string
  colors: {
    primary: string
    accent: string
    background: string
    surface: string
    text: string
    footer: string
  }
}

const PRESET_PALETTES: PresetPalette[] = [
  {
    id: "proexcel-official",
    name: "ProExcel Officiel",
    description: "Marine structurant & Rouge d'action, conforme au Design System",
    colors: {
      primary: "#0B2A5B",
      accent: "#DC2626",
      background: "#FFFFFF",
      surface: "#F6F8FC",
      text: "#0F172A",
      footer: "#071A3D",
    },
  },
  {
    id: "navy-amber",
    name: "Bleu Nuit & Ambre",
    description: "Ambiance sobre et chaleureuse pour librairie premium",
    colors: {
      primary: "#0F2B48",
      accent: "#D97706",
      background: "#FFFFFF",
      surface: "#F8FAFC",
      text: "#0F172A",
      footer: "#0B192C",
    },
  },
  {
    id: "emerald-coral",
    name: "Émeraude & Corail",
    description: "Palette fraîche, créative et dynamique",
    colors: {
      primary: "#065F46",
      accent: "#E11D48",
      background: "#FFFFFF",
      surface: "#F0FDF4",
      text: "#064E3B",
      footer: "#064E3B",
    },
  },
  {
    id: "bordeaux-gold",
    name: "Bordeaux & Or",
    description: "Élégance classique et académique",
    colors: {
      primary: "#881337",
      accent: "#B45309",
      background: "#FFFFFF",
      surface: "#FFF1F2",
      text: "#1C1917",
      footer: "#4C0519",
    },
  },
  {
    id: "slate-azure",
    name: "Ardoise & Azur",
    description: "Style contemporain, épuré et professionnel",
    colors: {
      primary: "#1E293B",
      accent: "#0284C7",
      background: "#FFFFFF",
      surface: "#F8FAFC",
      text: "#0F172A",
      footer: "#0F172A",
    },
  },
]

export default function AppearanceSettingsPage() {
  const [theme, setTheme] = useState<ThemeSettings>(DEFAULT_THEME_SETTINGS)
  const [isLoading, setIsLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [savedSuccess, setSavedSuccess] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isDirty, setIsDirty] = useState(false)
  const [isTableMissing, setIsTableMissing] = useState(false)

  useEffect(() => {
    async function loadTheme() {
      setIsLoading(true)
      try {
        const supabase = createClient()
        const { data, error } = await (supabase as any)
          .from("theme_settings")
          .select("*")
          .eq("is_active", true)
          .order("updated_at", { ascending: false })
          .limit(1)
          .maybeSingle()

        if (error) {
          const msg = error.message || ""
          if (msg.includes("theme_settings") || error.code === "PGRST205" || error.code === "42P01") {
            setIsTableMissing(true)
          }
        } else if (data) {
          setTheme({
            id: data.id,
            primary_color: data.primary_color || DEFAULT_THEME_SETTINGS.primary_color,
            accent_color: data.accent_color || DEFAULT_THEME_SETTINGS.accent_color,
            background_color: data.background_color || DEFAULT_THEME_SETTINGS.background_color,
            section_surface_color: data.section_surface_color || DEFAULT_THEME_SETTINGS.section_surface_color,
            text_color: data.text_color || DEFAULT_THEME_SETTINGS.text_color,
            footer_bg_color: data.footer_bg_color || DEFAULT_THEME_SETTINGS.footer_bg_color,
            advanced_overrides: data.advanced_overrides || {},
            is_active: data.is_active ?? true,
          })
        }
      } catch (err: any) {
        console.warn("[appearance] Error loading theme:", err)
        if (err?.message?.includes("theme_settings")) {
          setIsTableMissing(true)
        }
      } finally {
        setIsLoading(false)
      }
    }
    loadTheme()
  }, [])

  function updateColor(key: keyof ThemeSettings, val: string) {
    const formatted = val.startsWith("#") ? val : `#${val}`
    setTheme((prev) => ({ ...prev, [key]: formatted }))
    setIsDirty(true)
  }

  function applyPreset(preset: PresetPalette) {
    setTheme((prev) => ({
      ...prev,
      primary_color: preset.colors.primary,
      accent_color: preset.colors.accent,
      background_color: preset.colors.background,
      section_surface_color: preset.colors.surface,
      text_color: preset.colors.text,
      footer_bg_color: preset.colors.footer,
    }))
    setIsDirty(true)
  }

  function resetToDefaults() {
    applyPreset(PRESET_PALETTES[0])
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setErrorMessage(null)
    try {
      const res = await saveThemeSettingsAction(theme)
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

  // WCAG Contrast Checks
  const contrastTextOnBg = checkWcagContrast(theme.text_color, theme.background_color)
  const contrastAccentBtn = checkWcagContrast("#FFFFFF", theme.accent_color)
  const contrastPrimaryBtn = checkWcagContrast("#FFFFFF", theme.primary_color)

  const colorFields: {
    key: keyof ThemeSettings
    label: string
    description: string
    value: string
  }[] = [
    {
      key: "primary_color",
      label: "Couleur Principale (Structure)",
      description: "Entêtes, logos, boutons secondaires, badges d'état et navigation.",
      value: theme.primary_color,
    },
    {
      key: "accent_color",
      label: "Couleur d'Action (Accent & Boutons)",
      description: "Boutons de commande, pastilles de promotions et alertes.",
      value: theme.accent_color,
    },
    {
      key: "background_color",
      label: "Arrière-plan de la Boutique",
      description: "Fond général des pages du site.",
      value: theme.background_color,
    },
    {
      key: "section_surface_color",
      label: "Surface des Cartes & Rayons",
      description: "Fond des cartes produits, bannières légères et rayonnage.",
      value: theme.section_surface_color,
    },
    {
      key: "text_color",
      label: "Typographie & Textes",
      description: "Couleur principale des titres, prix et descriptions.",
      value: theme.text_color,
    },
    {
      key: "footer_bg_color",
      label: "Arrière-plan du Pied de page",
      description: "Couleur sombre du bloc footer en bas de page.",
      value: theme.footer_bg_color,
    },
  ]

  return (
    <form onSubmit={handleSave} className="space-y-8 pb-20">
      {/* ── Top Bar ───────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E9EDF3]">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/settings/store"
            className="w-10 h-10 rounded-xl border border-[#E9EDF3] bg-white flex items-center justify-center text-slate-600 hover:bg-slate-50 transition-colors shadow-2xs"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Paramètres d&apos;Apparence &amp; Couleurs
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Personnalisez les couleurs de la vitrine, boutons et éléments visuels avec contrôle WCAG.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={resetToDefaults}
          className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl border border-[#E9EDF3] bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-all shadow-2xs cursor-pointer self-start sm:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
          <span>Réinitialiser aux couleurs officielles</span>
        </button>
      </div>

      <SettingsSubnav />

      {/* ── Table Missing Banner (A3) ─────────────────────────── */}
      {isTableMissing && (
        <div className="p-4 sm:p-5 rounded-2xl bg-amber-50 border border-amber-200/90 flex items-start gap-3.5 shadow-2xs">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-1.5">
            <h3 className="text-xs font-bold text-amber-900 uppercase tracking-wider">
              Table « public.theme_settings » non encore créée dans Supabase
            </h3>
            <p className="text-xs text-amber-800 leading-relaxed">
              Pour activer l&apos;enregistrement des couleurs personnalisées, appliquez la migration{" "}
              <code className="font-mono bg-amber-100 text-amber-900 px-1.5 py-0.5 rounded font-bold">
                022_add_storefront_cms_tables.sql
              </code>{" "}
              dans l&apos;éditeur SQL de Supabase, puis rechargez le cache PostgREST avec{" "}
              <code className="font-mono bg-amber-100 text-amber-900 px-1.5 py-0.5 rounded font-bold">
                NOTIFY pgrst, &apos;reload schema&apos;;
              </code>
              . La vitrine utilise automatiquement les couleurs par défaut du Design System.
            </p>
            <div className="pt-1">
              <Link
                href="/admin/settings/system"
                className="text-xs font-bold text-[#0B2A5B] hover:underline inline-flex items-center gap-1"
              >
                <span>Ouvrir le Diagnostic Système</span>
                <span>&rarr;</span>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* ── Preset Palettes ───────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-[#E9EDF3] p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#0B2A5B]" />
          <h2 className="text-sm font-bold text-slate-900">
            Palettes de Couleurs Recommandées
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {PRESET_PALETTES.map((preset) => {
            const isSelected =
              theme.primary_color.toUpperCase() === preset.colors.primary.toUpperCase() &&
              theme.accent_color.toUpperCase() === preset.colors.accent.toUpperCase()

            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset)}
                className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? "border-[#0B2A5B] bg-[#EEF3FB]/70 shadow-xs ring-2 ring-[#0B2A5B]/20"
                    : "border-[#E9EDF3] bg-[#F6F8FC] hover:bg-white hover:border-slate-300"
                }`}
              >
                <div>
                  <div className="flex items-center gap-1.5 mb-2">
                    <span
                      className="w-4 h-4 rounded-full border border-black/10 shadow-2xs shrink-0"
                      style={{ backgroundColor: preset.colors.primary }}
                    />
                    <span
                      className="w-4 h-4 rounded-full border border-black/10 shadow-2xs shrink-0"
                      style={{ backgroundColor: preset.colors.accent }}
                    />
                    <span
                      className="w-4 h-4 rounded-full border border-black/10 shadow-2xs shrink-0"
                      style={{ backgroundColor: preset.colors.surface }}
                    />
                  </div>
                  <h3 className="text-xs font-bold text-slate-900">{preset.name}</h3>
                  <p className="text-[10px] text-slate-500 leading-tight mt-1">
                    {preset.description}
                  </p>
                </div>

                <div className="mt-3 pt-2 border-t border-[#E9EDF3] flex items-center justify-between text-[10px] font-bold">
                  <span className={isSelected ? "text-[#0B2A5B]" : "text-slate-400"}>
                    {isSelected ? "Active" : "Appliquer"}
                  </span>
                  {isSelected && <Check className="w-3.5 h-3.5 text-[#0B2A5B]" />}
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* ── Main Grid: Color Pickers (Left) & Real-time Live Preview (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

        {/* Left: 7 Columns Color Inputs */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E9EDF3] p-5 sm:p-6 shadow-xs space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <Palette className="w-4 h-4 text-[#0B2A5B]" />
            <h2 className="text-sm font-bold text-slate-900">
              Édition Détaillée des Éléments de Couleur
            </h2>
          </div>

          <div className="space-y-4">
            {colorFields.map((field) => {
              const hexValid = isValidHex(field.value)

              return (
                <div
                  key={field.key}
                  className="p-3.5 rounded-xl bg-[#F6F8FC] border border-[#E9EDF3] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <label className="text-xs font-bold text-slate-900 block">
                      {field.label}
                    </label>
                    <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                      {field.description}
                    </p>
                  </div>

                  {/* Pickers */}
                  <div className="flex items-center gap-2 shrink-0">
                    <input
                      type="color"
                      value={hexValid ? field.value : "#000000"}
                      onChange={(e) => updateColor(field.key, e.target.value)}
                      className="w-10 h-10 rounded-xl border border-[#E9EDF3] bg-white cursor-pointer p-0.5"
                    />

                    <div className="relative">
                      <input
                        type="text"
                        maxLength={7}
                        value={field.value}
                        onChange={(e) => updateColor(field.key, e.target.value)}
                        placeholder="#000000"
                        className={`w-28 h-10 px-3 rounded-xl border text-xs font-mono font-bold uppercase transition-colors ${
                          hexValid
                            ? "border-[#E9EDF3] bg-white text-slate-900 focus:border-[#0B2A5B]"
                            : "border-red-300 bg-red-50 text-red-700"
                        }`}
                      />
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          {/* WCAG Contrast Summary Bar */}
          <div className="pt-4 border-t border-slate-100 space-y-3">
            <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
              <Info className="w-4 h-4 text-[#0B2A5B]" />
              <span>Conformité d&apos;accessibilité WCAG 2.1 (Contraste minimal 4.5:1)</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {/* Text on background */}
              <div className="p-2.5 rounded-xl border border-[#E9EDF3] bg-[#F6F8FC] text-center">
                <p className="text-[10px] text-slate-500 font-medium">Texte / Fond</p>
                <p className="text-xs font-extrabold text-slate-900 mt-0.5">
                  {contrastTextOnBg.ratioFormatted}
                </p>
                <span
                  className={`inline-block text-[9px] font-bold px-2 py-0.5 rounded-full mt-1 ${
                    contrastTextOnBg.isAaNormal
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {contrastTextOnBg.isAaNormal ? "Conforme AA" : "Contraste faible"}
                </span>
              </div>

              {/* Accent button */}
              <div className="p-2.5 rounded-xl border border-[#E9EDF3] bg-[#F6F8FC] text-center">
                <p className="text-[10px] text-slate-500 font-medium">Bouton Action / Blanc</p>
                <p className="text-xs font-extrabold text-slate-900 mt-0.5">
                  {contrastAccentBtn.ratioFormatted}
                </p>
                <span
                  className={`inline-block text-[9px] font-bold px-2 py-0.5 rounded-full mt-1 ${
                    contrastAccentBtn.isAaLarge
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  {contrastAccentBtn.isAaLarge ? "Conforme AA (Bouton)" : "Attention illisible"}
                </span>
              </div>

              {/* Primary button */}
              <div className="p-2.5 rounded-xl border border-[#E9EDF3] bg-[#F6F8FC] text-center">
                <p className="text-[10px] text-slate-500 font-medium">Structure / Blanc</p>
                <p className="text-xs font-extrabold text-slate-900 mt-0.5">
                  {contrastPrimaryBtn.ratioFormatted}
                </p>
                <span
                  className={`inline-block text-[9px] font-bold px-2 py-0.5 rounded-full mt-1 ${
                    contrastPrimaryBtn.isAaLarge
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  {contrastPrimaryBtn.isAaLarge ? "Conforme AA" : "Contraste faible"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: 5 Columns Real-time Live Preview */}
        <div className="lg:col-span-5 sticky top-6 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Eye className="w-4 h-4 text-[#0B2A5B]" />
              <span>Aperçu Réactif en Direct</span>
            </span>
            <span className="text-[10px] font-semibold text-slate-400">
              Mise à jour instantanée
            </span>
          </div>

          {/* Simulated Storefront Card */}
          <div
            className="rounded-3xl border border-[#E9EDF3] shadow-md overflow-hidden transition-all duration-300"
            style={{ backgroundColor: theme.background_color }}
          >
            {/* 1. Mini Header */}
            <div
              className="p-3.5 flex items-center justify-between border-b"
              style={{ backgroundColor: theme.primary_color, color: "#FFFFFF" }}
            >
              <div className="flex items-center gap-2">
                <span className="font-display font-bold text-sm tracking-tight">ProExcel</span>
                <span className="text-[10px] bg-white/20 px-1.5 py-0.5 rounded">Vitrine</span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="text-[11px] opacity-90">Boutique</span>
                <span className="text-[11px] opacity-90">Rayons</span>
              </div>
            </div>

            {/* 2. Mini Content Area */}
            <div className="p-5 space-y-4">
              <div>
                <span
                  className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md inline-block mb-1.5"
                  style={{ backgroundColor: theme.accent_color, color: "#FFFFFF" }}
                >
                  Offre Spéciale
                </span>
                <h4
                  className="font-display font-bold text-base leading-snug"
                  style={{ color: theme.text_color }}
                >
                  Tout pour la réussite scolaire
                </h4>
                <p
                  className="text-xs mt-1 leading-relaxed opacity-80"
                  style={{ color: theme.text_color }}
                >
                  Manuels conformes et papeterie de marque livrés partout au Maroc.
                </p>
              </div>

              {/* Action Buttons Sample */}
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  className="h-9 px-4 rounded-full text-xs font-bold uppercase tracking-wider shadow-xs cursor-default"
                  style={{ backgroundColor: theme.accent_color, color: "#FFFFFF" }}
                >
                  Commander
                </button>
                <button
                  type="button"
                  className="h-9 px-4 rounded-full text-xs font-bold uppercase tracking-wider border cursor-default"
                  style={{
                    backgroundColor: "transparent",
                    color: theme.primary_color,
                    borderColor: theme.primary_color,
                  }}
                >
                  Découvrir
                </button>
              </div>

              {/* Sample Product / Category Card */}
              <div
                className="p-3.5 rounded-2xl border shadow-2xs space-y-2"
                style={{
                  backgroundColor: theme.section_surface_color,
                  borderColor: "#E9EDF3",
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold" style={{ color: theme.text_color }}>
                    Cahier Clairefontaine 96p
                  </span>
                  <span
                    className="text-xs font-extrabold"
                    style={{ color: theme.accent_color }}
                  >
                    28,00 DH
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                  <div
                    className="h-full rounded-full w-2/3"
                    style={{ backgroundColor: theme.primary_color }}
                  />
                </div>
              </div>
            </div>

            {/* 3. Mini Footer */}
            <div
              className="p-3 text-center text-[10px] font-medium"
              style={{ backgroundColor: theme.footer_bg_color, color: "#FFFFFF" }}
            >
              © 2026 ProExcel Store — Paiement à la livraison
            </div>
          </div>
        </div>
      </div>

      {/* ── Sticky Save Bar ───────────────────────────────────── */}
      {(isDirty || savedSuccess || errorMessage) && (
        <div className="fixed bottom-6 inset-x-4 sm:inset-x-auto sm:right-8 z-40 max-w-lg bg-white/95 backdrop-blur-md border border-[#E9EDF3] rounded-2xl p-4 shadow-xl flex items-center justify-between gap-4 transition-all">
          <div className="min-w-0">
            {savedSuccess && (
              <span className="text-xs font-bold text-emerald-600 flex items-center gap-1.5">
                <Check className="w-4 h-4" /> Couleurs du thème enregistrées et appliquées !
              </span>
            )}
            {errorMessage && (
              <span className="text-xs font-bold text-red-600">
                {errorMessage}
              </span>
            )}
            {isDirty && !savedSuccess && !errorMessage && !isTableMissing && (
              <span className="text-xs font-bold text-slate-700">
                Couleurs modifiées non enregistrées
              </span>
            )}
            {isTableMissing && (
              <span className="text-xs font-bold text-amber-700">
                Enregistrement bloqué (migration 022 requise)
              </span>
            )}
          </div>

          <button
            type="submit"
            disabled={saving || !isDirty || isTableMissing}
            className="inline-flex items-center gap-2 h-10 px-5 rounded-xl bg-[#0B2A5B] hover:bg-[#123B7A] text-white text-xs font-bold transition-all shadow-md disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shrink-0"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? "Enregistrement..." : isTableMissing ? "Migration requise" : "Appliquer les couleurs"}</span>
          </button>
        </div>
      )}
    </form>
  )
}


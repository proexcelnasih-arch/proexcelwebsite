"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import {
  ArrowLeft,
  Save,
  Check,
  MessageCircle,
  Camera,
  Smartphone,
  ExternalLink,
} from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { saveWhatsAppBannerAction } from "@/lib/actions/storefront-actions"
import { StorefrontSubnav } from "@/components/admin/StorefrontSubnav"
import { whatsappNumber } from "@/lib/site-config"

export default function WhatsAppBannerAdminPage() {
  const [formData, setFormData] = useState({
    eyebrow: "Service express sans recherche",
    title: "Vous avez déjà une liste scolaire manuscrite ou imprimée ?",
    subtitle: "Inutile de chercher chaque article un par un. Notre équipe prépare votre panier complet pour vous.",
    step1: "Prenez votre liste de fournitures en photo avec votre téléphone.",
    step2: "Envoyez-la sur notre WhatsApp, nous préparons votre commande en 1h !",
    button_text: "Envoyer ma liste sur WhatsApp",
    whatsapp_number: whatsappNumber || "212661234567",
  })

  const [isLoading, setIsLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [savedSuccess, setSavedSuccess] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isDirty, setIsDirty] = useState(false)

  useEffect(() => {
    async function loadData() {
      setIsLoading(true)
      try {
        const supabase = createClient()
        const { data } = await (supabase as any)
          .from("homepage_sections")
          .select("*")
          .eq("key", "whatsapp_banner")
          .maybeSingle()

        if (data) {
          setFormData({
            eyebrow: data.eyebrow || "Service express sans recherche",
            title: data.title || "Vous avez déjà une liste scolaire manuscrite ou imprimée ?",
            subtitle: data.subtitle || "Inutile de chercher chaque article un par un. Notre équipe prépare votre panier complet pour vous.",
            step1: data.config?.step1 || "Prenez votre liste de fournitures en photo avec votre téléphone.",
            step2: data.config?.step2 || "Envoyez-la sur notre WhatsApp, nous préparons votre commande en 1h !",
            button_text: data.config?.button_text || "Envoyer ma liste sur WhatsApp",
            whatsapp_number: data.config?.whatsapp_number || whatsappNumber || "212661234567",
          })
        }
      } catch (err) {
        console.warn("[whatsapp-banner] Error loading:", err)
      } finally {
        setIsLoading(false)
      }
    }
    loadData()
  }, [])

  function handleChange(field: keyof typeof formData, value: string) {
    setFormData((prev) => ({ ...prev, [field]: value }))
    setIsDirty(true)
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setErrorMessage(null)
    try {
      const res = await saveWhatsAppBannerAction(formData)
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

  const cleanWa = formData.whatsapp_number.replace(/[^0-9]/g, "")
  const testWaUrl = `https://wa.me/${cleanWa}?text=Test%20ProExcel`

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
              Bannière Dépôt de Liste Scolaire (WhatsApp)
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Gérez le texte d&apos;accroche, les deux étapes et le bouton WhatsApp de la bannière d&apos;accueil.
            </p>
          </div>
        </div>

        <a
          href={testWaUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl border border-[#E9EDF3] bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors shadow-2xs self-start sm:self-auto"
        >
          <ExternalLink className="w-4 h-4 text-[#25D366]" />
          <span>Tester le lien WhatsApp</span>
        </a>
      </div>

      <StorefrontSubnav />

      {/* ── Settings Card ─────────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-[#E9EDF3] p-5 sm:p-6 shadow-xs space-y-6">
        <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <MessageCircle className="w-4 h-4 text-[#25D366]" />
          <span>Contenu de la Bannière</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
              Badge Surtitre (Eyebrow)
            </label>
            <input
              type="text"
              value={formData.eyebrow}
              onChange={(e) => handleChange("eyebrow", e.target.value)}
              placeholder="Ex : Service express sans recherche"
              className="w-full h-10 px-3 rounded-xl border border-[#E9EDF3] bg-white text-xs text-slate-900 focus:outline-hidden focus:border-[#0B2A5B]"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
              Numéro WhatsApp de réception
            </label>
            <input
              type="text"
              value={formData.whatsapp_number}
              onChange={(e) => handleChange("whatsapp_number", e.target.value)}
              placeholder="Ex : 212661234567"
              className="w-full h-10 px-3 rounded-xl border border-[#E9EDF3] bg-white text-xs text-slate-900 font-mono focus:outline-hidden focus:border-[#0B2A5B]"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
            Titre Principal *
          </label>
          <input
            type="text"
            required
            value={formData.title}
            onChange={(e) => handleChange("title", e.target.value)}
            placeholder="Ex : Vous avez déjà une liste scolaire manuscrite ou imprimée ?"
            className="w-full h-10 px-3 rounded-xl border border-[#E9EDF3] bg-white text-xs text-slate-900 font-semibold focus:outline-hidden focus:border-[#0B2A5B]"
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
            Sous-titre / Explication
          </label>
          <input
            type="text"
            value={formData.subtitle}
            onChange={(e) => handleChange("subtitle", e.target.value)}
            placeholder="Ex : Inutile de chercher chaque article un par un. Notre équipe prépare votre panier complet pour vous."
            className="w-full h-10 px-3 rounded-xl border border-[#E9EDF3] bg-white text-xs text-slate-700 focus:outline-hidden focus:border-[#0B2A5B]"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 p-4 rounded-xl bg-[#F6F8FC] border border-[#E9EDF3]">
          <div>
            <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
              Étape 1 (Prise de photo)
            </label>
            <input
              type="text"
              value={formData.step1}
              onChange={(e) => handleChange("step1", e.target.value)}
              placeholder="Ex : Prenez votre liste de fournitures en photo avec votre téléphone."
              className="w-full h-10 px-3 rounded-xl border border-[#E9EDF3] bg-white text-xs text-slate-700 focus:outline-hidden focus:border-[#0B2A5B]"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
              Étape 2 (Envoi et délai)
            </label>
            <input
              type="text"
              value={formData.step2}
              onChange={(e) => handleChange("step2", e.target.value)}
              placeholder="Ex : Envoyez-la sur notre WhatsApp, nous préparons votre commande en 1h !"
              className="w-full h-10 px-3 rounded-xl border border-[#E9EDF3] bg-white text-xs text-slate-700 focus:outline-hidden focus:border-[#0B2A5B]"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
            Libellé du Bouton d&apos;Action
          </label>
          <input
            type="text"
            value={formData.button_text}
            onChange={(e) => handleChange("button_text", e.target.value)}
            placeholder="Ex : Envoyer ma liste sur WhatsApp"
            className="w-full h-10 px-3 rounded-xl border border-[#E9EDF3] bg-white text-xs text-slate-900 font-semibold focus:outline-hidden focus:border-[#0B2A5B]"
          />
        </div>
      </div>

      {/* ── Live Preview Card ─────────────────────────────────── */}
      <div className="space-y-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Aperçu visuel en direct sur la vitrine
        </h3>
        <div className="rounded-2xl bg-gradient-to-r from-[#071A3D] via-[#0B2A5B] to-[#123B7A] text-white p-6 sm:p-8 shadow-md border border-[#0B2A5B]">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
            <div className="max-w-2xl text-center lg:text-left">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-white text-[11px] font-extrabold uppercase tracking-wider mb-3 border border-white/15">
                <Camera className="w-3.5 h-3.5" />
                {formData.eyebrow}
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-bold leading-tight mb-2">
                {formData.title}
              </h2>
              <p className="text-xs sm:text-sm text-white/90 leading-relaxed mb-4">
                {formData.subtitle}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-left">
                <div className="flex items-start gap-3 bg-black/20 rounded-xl p-3 border border-white/10">
                  <span className="w-6 h-6 rounded-full bg-white text-[#0B2A5B] font-bold text-xs flex items-center justify-center shrink-0">
                    1
                  </span>
                  <span className="text-xs text-white/90 leading-snug">
                    {formData.step1}
                  </span>
                </div>
                <div className="flex items-start gap-3 bg-black/20 rounded-xl p-3 border border-white/10">
                  <span className="w-6 h-6 rounded-full bg-white text-[#0B2A5B] font-bold text-xs flex items-center justify-center shrink-0">
                    2
                  </span>
                  <span className="text-xs text-white/90 leading-snug">
                    {formData.step2}
                  </span>
                </div>
              </div>
            </div>

            <div className="shrink-0 w-full lg:w-auto">
              <div
                className="inline-flex items-center justify-center gap-3 h-12 px-6 rounded-full bg-white text-[#0B2A5B] font-extrabold text-xs uppercase tracking-wider shadow-lg"
              >
                <MessageCircle className="w-4 h-4 text-[#25D366]" />
                <span>{formData.button_text}</span>
              </div>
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
                <Check className="w-4 h-4" /> Bannière WhatsApp enregistrée et publiée !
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
            <span>{saving ? "Enregistrement..." : "Enregistrer la bannière"}</span>
          </button>
        </div>
      )}
    </form>
  )
}


"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, Save, Check, Layout, ShieldAlert, Share2, Phone, Loader2, AlertCircle } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { saveFooterConfigAction } from "@/lib/actions/storefront-actions"
import { StorefrontSubnav } from "@/components/admin/StorefrontSubnav"
import { DEFAULT_FOOTER_CONFIG } from "@/lib/storefront-defaults"

export default function FooterManagerPage() {
  const router = useRouter()

  const [copyrightText, setCopyrightText] = useState(DEFAULT_FOOTER_CONFIG.copyright_text)
  const [hideUnpublishedLegal, setHideUnpublishedLegal] = useState(DEFAULT_FOOTER_CONFIG.hide_unpublished_legal)
  const [showSocials, setShowSocials] = useState(DEFAULT_FOOTER_CONFIG.show_socials)
  const [showContactCard, setShowContactCard] = useState(DEFAULT_FOOTER_CONFIG.show_contact_card)

  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [savedSuccess, setSavedSuccess] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  useEffect(() => {
    async function loadConfig() {
      setIsLoading(true)
      try {
        const supabase = createClient()
        const { data } = await supabase
          .from("store_settings")
          .select("footer_config")
          .eq("id", 1)
          .maybeSingle()

        if (data && (data as any).footer_config) {
          const cfg = (data as any).footer_config
          if (typeof cfg.copyright_text === "string") setCopyrightText(cfg.copyright_text)
          if (typeof cfg.hide_unpublished_legal === "boolean") setHideUnpublishedLegal(cfg.hide_unpublished_legal)
          if (typeof cfg.show_socials === "boolean") setShowSocials(cfg.show_socials)
          if (typeof cfg.show_contact_card === "boolean") setShowContactCard(cfg.show_contact_card)
        }
      } catch (err) {
        console.warn("[footer-manager] Error loading config:", err)
      } finally {
        setIsLoading(false)
      }
    }
    loadConfig()
  }, [])

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setIsSaving(true)
    setErrorMessage(null)

    try {
      await saveFooterConfigAction({
        copyright_text: copyrightText.trim(),
        hide_unpublished_legal: hideUnpublishedLegal,
        show_socials: showSocials,
        show_contact_card: showContactCard,
      })

      setSavedSuccess(true)
      setTimeout(() => setSavedSuccess(false), 2500)
      router.refresh()
    } catch (err: any) {
      console.error("[footer-manager] Save error:", err)
      setErrorMessage(err?.message || "Erreur lors de l'enregistrement.")
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-3xl">
      {/* ── Top Bar ───────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E9EDF3]">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/storefront"
            className="p-2 rounded-xl border border-[#E9EDF3] bg-white text-slate-600 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Pied de Page (Footer)</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Gestion des mentions légales, droits d&apos;auteur et affichage des sections du footer.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {savedSuccess && (
            <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
              <Check className="w-4 h-4" /> Enregistré !
            </span>
          )}

          {errorMessage && (
            <span className="text-xs font-bold text-red-600 flex items-center gap-1">
              <AlertCircle className="w-4 h-4" /> {errorMessage}
            </span>
          )}

          <button
            type="submit"
            disabled={isSaving || isLoading}
            className="inline-flex items-center gap-2 h-10 px-5 rounded-xl bg-[#0B2A5B] hover:bg-[#123B7A] text-white text-xs font-bold shadow-xs transition-all cursor-pointer disabled:opacity-50"
          >
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Enregistrement…</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Enregistrer</span>
              </>
            )}
          </button>
        </div>
      </div>

      <StorefrontSubnav />

      {isLoading ? (
        <div className="flex items-center justify-center p-12 bg-white border border-[#E9EDF3] rounded-2xl">
          <Loader2 className="w-6 h-6 animate-spin text-[#0B2A5B]" />
        </div>
      ) : (
        <div className="bg-white border border-[#E9EDF3] rounded-2xl p-6 shadow-xs space-y-6">
          {/* Copyright section */}
          <div className="space-y-2 pb-5 border-b border-[#F1F5F9]">
            <label className="text-xs font-bold text-slate-700 block">
              Notice de copyright &amp; Droits réservés
            </label>
            <input
              type="text"
              value={copyrightText}
              onChange={(e) => setCopyrightText(e.target.value)}
              placeholder="Tous droits réservés."
              className="w-full h-10 px-3.5 rounded-xl border border-[#E9EDF3] text-xs font-medium text-slate-800 outline-none focus:border-[#0B2A5B]"
            />
            <p className="text-[11px] text-slate-500">
              Affiché tout en bas du site avec l&apos;année courante et le nom de la boutique.
            </p>
          </div>

          {/* Legal links rule (Amendment C) */}
          <div className="p-4 rounded-xl bg-[#F6F8FC] border border-[#E9EDF3] space-y-3">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-900 flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-[#0B2A5B]" />
                  Masquage strict des pages légales en brouillon
                </span>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  Conformément aux directives légales, les liens vers les CGV, Mentions Légales et Politique de Confidentialité sont automatiquement masqués dans le footer tant qu&apos;ils sont marqués comme « Brouillon » dans le gestionnaire de pages.
                </p>
              </div>
              <input
                type="checkbox"
                checked={hideUnpublishedLegal}
                onChange={(e) => setHideUnpublishedLegal(e.target.checked)}
                className="w-4 h-4 rounded text-[#0B2A5B] focus:ring-[#0B2A5B] mt-1"
              />
            </div>
            <div className="pt-2 border-t border-[#E9EDF3] flex items-center justify-between text-xs">
              <span className="text-slate-500">Gérer les contenus des pages légales :</span>
              <Link href="/admin/pages" className="font-bold text-[#0B2A5B] hover:underline">
                Ouvrir les Pages &rarr;
              </Link>
            </div>
          </div>

          {/* Blocks toggles */}
          <div className="space-y-4 pt-2">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Sections visibles dans le pied de page
            </h3>

            <div className="flex items-center justify-between p-3.5 rounded-xl border border-[#E9EDF3]">
              <div className="flex items-center gap-3">
                <Share2 className="w-4 h-4 text-slate-400" />
                <div>
                  <h4 className="text-xs font-bold text-slate-800">Boutons des réseaux sociaux</h4>
                  <p className="text-[11px] text-slate-500">Affiche les liens Instagram, Facebook, TikTok et WhatsApp</p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={showSocials}
                onChange={(e) => setShowSocials(e.target.checked)}
                className="w-4 h-4 rounded text-[#0B2A5B] focus:ring-[#0B2A5B]"
              />
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-xl border border-[#E9EDF3]">
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-slate-400" />
                <div>
                  <h4 className="text-xs font-bold text-slate-800">Encart Assistance &amp; Contact rapide</h4>
                  <p className="text-[11px] text-slate-500">Affiche les encadrés « Téléphone » et « Discuter sur WhatsApp » dans la 5ème colonne</p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={showContactCard}
                onChange={(e) => setShowContactCard(e.target.checked)}
                className="w-4 h-4 rounded text-[#0B2A5B] focus:ring-[#0B2A5B]"
              />
            </div>
          </div>
        </div>
      )}
    </form>
  )
}


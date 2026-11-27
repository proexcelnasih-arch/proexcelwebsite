"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Save, Check, Share2, Globe, MessageCircle, Loader2, AlertCircle } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { saveSocialSettingsAction } from "@/lib/actions/storefront-actions"
import { recordAdminAuditAction } from "@/lib/admin/audit"
import { SettingsSubnav } from "@/components/admin/SettingsSubnav"

export default function SocialSettingsPage() {
  const router = useRouter()

  const [instagram, setInstagram] = useState("")
  const [facebook, setFacebook] = useState("")
  const [whatsappNumber, setWhatsappNumber] = useState("")
  const [tiktok, setTiktok] = useState("")
  const [youtube, setYoutube] = useState("")
  const [linkedin, setLinkedin] = useState("")

  const [savedSuccess, setSavedSuccess] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  useEffect(() => {
    async function loadSocialSettings() {
      setIsLoading(true)
      try {
        const supabase = createClient()
        const { data } = await supabase
          .from("store_settings")
          .select("*")
          .eq("id", 1)
          .maybeSingle()

        if (data) {
          const links =
            typeof data.social_links === "object" && data.social_links !== null && !Array.isArray(data.social_links)
              ? (data.social_links as Record<string, string>)
              : {}
          setInstagram(links.instagram || "https://instagram.com/proexcel.store")
          setFacebook(links.facebook || "https://facebook.com/proexcel.store")
          setWhatsappNumber(links.whatsapp || (data as any).whatsapp_number || data.contact_phone || "+212 661-234567")
          setTiktok(links.tiktok || "https://tiktok.com/@proexcel.store")
          setYoutube(links.youtube || "")
          setLinkedin(links.linkedin || "")
        }
      } catch (err: any) {
        console.warn("[social-settings] Error loading:", err)
      } finally {
        setIsLoading(false)
      }
    }
    loadSocialSettings()
  }, [])

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setIsSaving(true)
    setErrorMessage(null)

    try {
      const socialLinks = {
        instagram: instagram.trim(),
        facebook: facebook.trim(),
        whatsapp: whatsappNumber.trim(),
        tiktok: tiktok.trim(),
        youtube: youtube.trim(),
        linkedin: linkedin.trim(),
      }

      await saveSocialSettingsAction({
        social_links: socialLinks,
      })

      recordAdminAuditAction({
        action: "settings.update_social",
        targetTable: "store_settings",
        details: { social_links: socialLinks },
      }).catch((auditErr) => console.warn("[admin-audit] Log failed:", auditErr))

      setSavedSuccess(true)
      setTimeout(() => setSavedSuccess(false), 2500)
      router.refresh()
    } catch (err: any) {
      console.error("[social-settings] Error saving:", err)
      setErrorMessage(err?.message || "Erreur lors de l'enregistrement.")
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-3xl">
      {/* ── Top Bar ───────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E9EDF3]">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0F172A]">Réseaux Sociaux &amp; Canaux Directs</h1>
          <p className="text-xs text-[#64748B] mt-0.5">
            Liens affichés dans le pied de page, les boutons de contact et le chat direct WhatsApp.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {savedSuccess && (
            <span className="text-xs font-bold text-[#16A34A] flex items-center gap-1">
              <Check className="w-4 h-4" /> Enregistré !
            </span>
          )}

          {errorMessage && (
            <span className="text-xs font-bold text-[#DC2626] flex items-center gap-1">
              <AlertCircle className="w-4 h-4" /> {errorMessage}
            </span>
          )}

          <button
            type="submit"
            disabled={isSaving || isLoading}
            className="inline-flex items-center gap-2 h-11 sm:h-10 px-5 rounded-[12px] bg-[#0B2A5B] hover:bg-[#123B7A] text-white text-xs font-bold shadow-xs transition-all cursor-pointer disabled:opacity-50 min-h-[44px]"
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

      <SettingsSubnav />

      {isLoading ? (
        <div className="flex items-center justify-center p-12 bg-white border border-[#E9EDF3] rounded-2xl">
          <Loader2 className="w-6 h-6 animate-spin text-[#0B2A5B]" />
        </div>
      ) : (
        <div className="bg-white border border-[#E9EDF3] rounded-2xl p-6 shadow-xs space-y-5">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Share2 className="w-4 h-4 text-[#0B2A5B]" />
            Comptes officiels
          </h2>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <span className="text-emerald-500 font-bold">WhatsApp</span> (Canal prioritaire)
              </label>
              <input
                type="text"
                required
                value={whatsappNumber}
                onChange={(e) => setWhatsappNumber(e.target.value)}
                placeholder="+212 661-234567"
                className="w-full h-10 px-3.5 rounded-xl border border-[#E9EDF3] text-xs font-bold text-slate-900 outline-none focus:border-[#0B2A5B]"
              />
              <p className="text-[11px] text-slate-500">
                Numéro utilisé pour la réception des listes scolaires et le bouton de chat flottant.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Instagram</label>
                <input
                  type="url"
                  value={instagram}
                  onChange={(e) => setInstagram(e.target.value)}
                  placeholder="https://instagram.com/proexcel.store"
                  className="w-full h-10 px-3.5 rounded-xl border border-[#E9EDF3] text-xs text-slate-800 outline-none focus:border-[#0B2A5B]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Facebook</label>
                <input
                  type="url"
                  value={facebook}
                  onChange={(e) => setFacebook(e.target.value)}
                  placeholder="https://facebook.com/proexcel.store"
                  className="w-full h-10 px-3.5 rounded-xl border border-[#E9EDF3] text-xs text-slate-800 outline-none focus:border-[#0B2A5B]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">TikTok</label>
                <input
                  type="url"
                  value={tiktok}
                  onChange={(e) => setTiktok(e.target.value)}
                  placeholder="https://tiktok.com/@proexcel.store"
                  className="w-full h-10 px-3.5 rounded-xl border border-[#E9EDF3] text-xs text-slate-800 outline-none focus:border-[#0B2A5B]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">YouTube</label>
                <input
                  type="url"
                  value={youtube}
                  onChange={(e) => setYoutube(e.target.value)}
                  placeholder="https://youtube.com/@proexcel"
                  className="w-full h-10 px-3.5 rounded-xl border border-[#E9EDF3] text-xs text-slate-800 outline-none focus:border-[#0B2A5B]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">LinkedIn</label>
                <input
                  type="url"
                  value={linkedin}
                  onChange={(e) => setLinkedin(e.target.value)}
                  placeholder="https://linkedin.com/company/proexcel"
                  className="w-full h-10 px-3.5 rounded-xl border border-[#E9EDF3] text-xs text-slate-800 outline-none focus:border-[#0B2A5B]"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </form>
  )
}

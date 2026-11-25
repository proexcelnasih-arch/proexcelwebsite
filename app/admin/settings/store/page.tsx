"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Save, Check, Building2, Phone, Mail, MapPin, Loader2, AlertCircle, Clock, MessageCircle } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { ImageUploader } from "@/components/admin/ImageUploader"
import { saveGeneralStoreSettingsAction } from "@/lib/actions/storefront-actions"
import { recordAdminAuditAction } from "@/lib/admin/audit"
import { SettingsSubnav } from "@/components/admin/SettingsSubnav"

export default function StoreSettingsPage() {
  const router = useRouter()

  const [storeName, setStoreName] = useState("Papeterie Pro Excel")
  const [tagline, setTagline] = useState("Fournitures Scolaires, de Bureau & Librairie")
  const [logoUrl, setLogoUrl] = useState<string | null>("/logo.png")
  const [email, setEmail] = useState("contact@proexcel.store")
  const [phone, setPhone] = useState("+212 522-123456")
  const [whatsapp, setWhatsapp] = useState("+212 661-234567")
  const [address, setAddress] = useState("Boulevard Al Massira Al Khadra, Casablanca, Maroc")
  const [openingHours, setOpeningHours] = useState("Du Lundi au Samedi : 09h00 - 19h30")
  const [priceIncludesVat, setPriceIncludesVat] = useState(true)

  const [savedSuccess, setSavedSuccess] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  useEffect(() => {
    async function loadSettings() {
      setIsLoading(true)
      try {
        const supabase = createClient()
        const { data } = await supabase
          .from("store_settings")
          .select("*")
          .eq("id", 1)
          .maybeSingle()

        if (data) {
          if (data.store_name) setStoreName(data.store_name)
          if (data.description) setTagline(data.description)
          if (data.logo_url) setLogoUrl(data.logo_url)
          if (data.contact_email) setEmail(data.contact_email)
          if (data.contact_phone) setPhone(data.contact_phone)
          if ((data as any).whatsapp_number) setWhatsapp((data as any).whatsapp_number)
          else if ((data.social_links as any)?.whatsapp) setWhatsapp((data.social_links as any).whatsapp)
          if (data.address) setAddress(data.address)
          if ((data as any).opening_hours) setOpeningHours((data as any).opening_hours)
          if (typeof (data as any).price_includes_vat === "boolean") {
            setPriceIncludesVat((data as any).price_includes_vat)
          }
        }
      } catch (err) {
        console.warn("[store-settings] Error loading:", err)
      } finally {
        setIsLoading(false)
      }
    }
    loadSettings()
  }, [])

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setIsSaving(true)
    setErrorMessage(null)

    try {
      await saveGeneralStoreSettingsAction({
        store_name: storeName,
        description: tagline,
        logo_url: logoUrl,
        contact_email: email,
        contact_phone: phone,
        whatsapp_number: whatsapp,
        address: address,
        opening_hours: openingHours,
        price_includes_vat: priceIncludesVat,
      })

      recordAdminAuditAction({
        action: "settings.update_store",
        targetTable: "store_settings",
        details: { store_name: storeName, contact_email: email, contact_phone: phone },
      }).catch((auditErr) => console.warn("[admin-audit] Log failed:", auditErr))

      setSavedSuccess(true)
      setTimeout(() => setSavedSuccess(false), 2500)
      router.refresh()
    } catch (err: any) {
      console.error("[store-settings] Save error:", err)
      setErrorMessage(err?.message || "Erreur lors de l'enregistrement.")
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-4xl">
      {/* ── Top Bar ───────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E9EDF3]">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0F172A]">Paramètres de la Boutique</h1>
          <p className="text-xs text-[#64748B] mt-0.5">
            Identité commerciale, logo officiel et coordonnées de contact affichées sur tout le site.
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
        <div className="space-y-6">
          {/* Card 1: Logo & Visual Identity */}
          <div className="bg-white border border-[#E9EDF3] rounded-2xl p-6 shadow-xs space-y-5">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-[#0B2A5B]" />
              Identité de marque &amp; Logo
            </h2>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 block">
                Logo principal (Navbar &amp; Footer)
              </label>
              <ImageUploader
                value={logoUrl}
                onChange={(url) => setLogoUrl(url)}
                recommendedSize="280 x 80 px (PNG transparent)"
                description="Image au format PNG, WebP ou SVG. Utilisée dans l'en-tête et le pied de page."
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Nom commercial</label>
                <input
                  type="text"
                  required
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-xl border border-[#E9EDF3] text-xs font-bold text-slate-900 outline-none focus:border-[#0B2A5B]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Slogan / Description courte</label>
                <input
                  type="text"
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-xl border border-[#E9EDF3] text-xs text-slate-700 outline-none focus:border-[#0B2A5B]"
                />
              </div>
            </div>

            {/* VAT Checkbox */}
            <div className="pt-2">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={priceIncludesVat}
                  onChange={(e) => setPriceIncludesVat(e.target.checked)}
                  className="w-4 h-4 rounded text-[#0B2A5B] focus:ring-[#0B2A5B]"
                />
                <span className="text-xs font-semibold text-slate-700">
                  Tous les prix affichés sur le site sont TTC (TVA marocaine incluse)
                </span>
              </label>
            </div>
          </div>

          {/* Card 2: Contact Channels & Addresses */}
          <div className="bg-white border border-[#E9EDF3] rounded-2xl p-6 shadow-xs space-y-5">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Phone className="w-4 h-4 text-[#0B2A5B]" />
              Coordonnées &amp; Service Client
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  Téléphone appel direct
                </label>
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-xl border border-[#E9EDF3] text-xs font-medium text-slate-800 outline-none focus:border-[#0B2A5B]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <MessageCircle className="w-3.5 h-3.5 text-emerald-500" />
                  Numéro WhatsApp
                </label>
                <input
                  type="text"
                  required
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="+212 6XX-XXXXXX"
                  className="w-full h-10 px-3.5 rounded-xl border border-[#E9EDF3] text-xs font-medium text-slate-800 outline-none focus:border-[#0B2A5B]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  Email de contact
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-xl border border-[#E9EDF3] text-xs font-medium text-slate-800 outline-none focus:border-[#0B2A5B]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  Adresse du magasin / Siège
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-xl border border-[#E9EDF3] text-xs text-slate-700 outline-none focus:border-[#0B2A5B]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  Horaires d&apos;ouverture
                </label>
                <input
                  type="text"
                  value={openingHours}
                  onChange={(e) => setOpeningHours(e.target.value)}
                  placeholder="Du Lundi au Samedi : 09h00 - 19h30"
                  className="w-full h-10 px-3.5 rounded-xl border border-[#E9EDF3] text-xs text-slate-700 outline-none focus:border-[#0B2A5B]"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </form>
  )
}

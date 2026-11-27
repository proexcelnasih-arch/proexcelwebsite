"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Save, Check, Truck, RotateCcw, Plus, Trash2, Loader2, AlertCircle, Clock, ShieldCheck, DollarSign } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { saveDeliveryAndReturnSettingsAction } from "@/lib/actions/storefront-actions"
import { recordAdminAuditAction } from "@/lib/admin/audit"
import { SettingsSubnav } from "@/components/admin/SettingsSubnav"

interface DeliveryZone {
  name: string
  delay: string
  price: number
}

export default function DeliverySettingsPage() {
  const router = useRouter()

  const [freeShippingThreshold, setFreeShippingThreshold] = useState(299)
  const [standardRate, setStandardRate] = useState(35)
  const [codEnabled, setCodEnabled] = useState(true)
  const [deliveryDelayText, setDeliveryDelayText] = useState("24/48h")

  const [returnWindowDays, setReturnWindowDays] = useState(7)
  const [refundDelayText, setRefundDelayText] = useState("sous 48h ouvrées")
  const [returnShippingPolicy, setReturnShippingPolicy] = useState(
    "Erreur de référence de notre part ou article défectueux : frais de retour 100% à notre charge."
  )

  const [cities, setCities] = useState<DeliveryZone[]>([
    { name: "Casablanca & Environs", delay: "24h ouvrées", price: 25 },
    { name: "Grandes Villes (Rabat, Marrakech, Tanger, Fès...)", delay: "24h à 48h", price: 35 },
    { name: "Autres Villes du Royaume", delay: "48h à 72h", price: 35 },
  ])

  const [savedSuccess, setSavedSuccess] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  useEffect(() => {
    async function loadDeliverySettings() {
      setIsLoading(true)
      try {
        const supabase = createClient()
        const { data } = await supabase
          .from("store_settings")
          .select("*")
          .eq("id", 1)
          .maybeSingle()

        if (data) {
          if (typeof data.free_shipping_threshold === "number") {
            setFreeShippingThreshold(data.free_shipping_threshold)
          }
          if (typeof (data as any).shipping_fee === "number") {
            setStandardRate((data as any).shipping_fee)
          }
          if (typeof data.cod_enabled === "boolean") {
            setCodEnabled(data.cod_enabled)
          }
          if ((data as any).delivery_delay_text) {
            setDeliveryDelayText((data as any).delivery_delay_text)
          }
          if (typeof (data as any).return_window_days === "number") {
            setReturnWindowDays((data as any).return_window_days)
          }
          if ((data as any).refund_delay_text) {
            setRefundDelayText((data as any).refund_delay_text)
          }
          if ((data as any).return_shipping_policy) {
            setReturnShippingPolicy((data as any).return_shipping_policy)
          }
          if (Array.isArray(data.delivery_zones) && data.delivery_zones.length > 0) {
            const validZones = (data.delivery_zones as unknown[]).filter(
              (z): z is { name: string; delay: string; price: number } =>
                typeof z === "object" && z !== null && "name" in z && "price" in z
            )
            if (validZones.length > 0) {
              setCities(validZones)
              if (validZones[0]?.price !== undefined) {
                setStandardRate(validZones[1]?.price ?? validZones[0].price)
              }
            }
          }
        }
      } catch (err: any) {
        console.warn("[delivery-settings] Error loading:", err)
      } finally {
        setIsLoading(false)
      }
    }
    loadDeliverySettings()
  }, [])

  function handleAddZone() {
    setCities((prev) => [
      ...prev,
      { name: "Nouvelle zone géographique", delay: "24h à 48h", price: 35 },
    ])
  }

  function handleRemoveZone(idx: number) {
    setCities((prev) => prev.filter((_, i) => i !== idx))
  }

  function handleUpdateZone(idx: number, field: keyof DeliveryZone, value: any) {
    setCities((prev) =>
      prev.map((zone, i) => (i === idx ? { ...zone, [field]: value } : zone))
    )
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setIsSaving(true)
    setErrorMessage(null)

    try {
      await saveDeliveryAndReturnSettingsAction({
        free_shipping_threshold: Number(freeShippingThreshold),
        shipping_fee: Number(standardRate),
        cod_enabled: codEnabled,
        delivery_delay_text: deliveryDelayText,
        delivery_zones: cities,
        return_window_days: Number(returnWindowDays),
        refund_delay_text: refundDelayText,
        return_shipping_policy: returnShippingPolicy,
      })

      recordAdminAuditAction({
        action: "settings.update_delivery",
        targetTable: "store_settings",
        details: { freeShippingThreshold, codEnabled, zonesCount: cities.length, returnWindowDays },
      }).catch((auditErr) => console.warn("[admin-audit] Log failed:", auditErr))

      setSavedSuccess(true)
      setTimeout(() => setSavedSuccess(false), 2500)
      router.refresh()
    } catch (err: any) {
      console.error("[delivery-settings] Save error:", err)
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
          <h1 className="text-xl sm:text-2xl font-bold text-[#0F172A]">
            Paramètres de Livraison &amp; Retours
          </h1>
          <p className="text-xs text-[#64748B] mt-0.5">
            Tarifs d&apos;expédition, seuils de gratuité, zones au Maroc et conditions de retours.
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
          {/* Card 1: Tarifs & Modalités de livraison */}
          <div className="bg-white border border-[#E9EDF3] rounded-2xl p-6 shadow-xs space-y-5">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Truck className="w-4 h-4 text-[#0B2A5B]" />
              Tarifs &amp; Modalités d&apos;expédition
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  Seuil de gratuité (DH)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    required
                    value={freeShippingThreshold}
                    onChange={(e) => setFreeShippingThreshold(Number(e.target.value))}
                    className="w-full h-10 pl-3.5 pr-10 rounded-xl border border-[#E9EDF3] text-xs font-bold text-slate-900 outline-none focus:border-[#0B2A5B]"
                  />
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                    DH
                  </span>
                </div>
                <p className="text-[11px] text-slate-500">Livraison offerte dès ce montant</p>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  Frais de livraison standard (DH)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    required
                    value={standardRate}
                    onChange={(e) => setStandardRate(Number(e.target.value))}
                    className="w-full h-10 pl-3.5 pr-10 rounded-xl border border-[#E9EDF3] text-xs font-bold text-slate-900 outline-none focus:border-[#0B2A5B]"
                  />
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                    DH
                  </span>
                </div>
                <p className="text-[11px] text-slate-500">Tarif par défaut sous le seuil</p>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  Délai moyen de livraison
                </label>
                <input
                  type="text"
                  required
                  value={deliveryDelayText}
                  onChange={(e) => setDeliveryDelayText(e.target.value)}
                  placeholder="24/48h"
                  className="w-full h-10 px-3.5 rounded-xl border border-[#E9EDF3] text-xs font-bold text-slate-900 outline-none focus:border-[#0B2A5B]"
                />
                <p className="text-[11px] text-slate-500">Affiché sur les bandeaux et fiches</p>
              </div>
            </div>

            <div className="pt-2">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={codEnabled}
                  onChange={(e) => setCodEnabled(e.target.checked)}
                  className="w-4 h-4 rounded text-[#0B2A5B] focus:ring-[#0B2A5B]"
                />
                <span className="text-xs font-semibold text-slate-700">
                  Activer le Paiement en espèces à la livraison (Cash on Delivery)
                </span>
              </label>
            </div>
          </div>

          {/* Card 2: Zones de livraison dynamiques */}
          <div className="bg-white border border-[#E9EDF3] rounded-2xl p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#0B2A5B]" />
                  Zones desservies &amp; Délais par région
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Ces informations alimentent automatiquement la page « Livraison » du site.
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddZone}
                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[#EEF3FB] text-[#0B2A5B] hover:bg-[#E0EBF9] text-xs font-bold transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Ajouter une zone</span>
              </button>
            </div>

            <div className="space-y-3">
              {cities.map((zone, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl border border-[#E9EDF3] bg-[#F6F8FC] flex flex-col sm:flex-row items-center gap-3"
                >
                  <div className="w-full sm:w-1/2 space-y-1">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                      Nom / Villes de la zone
                    </span>
                    <input
                      type="text"
                      value={zone.name}
                      onChange={(e) => handleUpdateZone(idx, "name", e.target.value)}
                      className="w-full h-8 px-2.5 rounded-lg border border-[#E9EDF3] bg-white text-xs font-semibold text-slate-800 outline-none focus:border-[#0B2A5B]"
                    />
                  </div>

                  <div className="w-full sm:w-1/3 space-y-1">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                      Délai indicatif
                    </span>
                    <input
                      type="text"
                      value={zone.delay}
                      onChange={(e) => handleUpdateZone(idx, "delay", e.target.value)}
                      className="w-full h-8 px-2.5 rounded-lg border border-[#E9EDF3] bg-white text-xs text-slate-700 outline-none focus:border-[#0B2A5B]"
                    />
                  </div>

                  <div className="w-full sm:w-28 space-y-1">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                      Tarif (DH)
                    </span>
                    <input
                      type="number"
                      min="0"
                      value={zone.price}
                      onChange={(e) => handleUpdateZone(idx, "price", Number(e.target.value))}
                      className="w-full h-8 px-2.5 rounded-lg border border-[#E9EDF3] bg-white text-xs font-bold text-[#0B2A5B] outline-none focus:border-[#0B2A5B]"
                    />
                  </div>

                  <div className="sm:self-end pt-1 sm:pt-0">
                    <button
                      type="button"
                      onClick={() => handleRemoveZone(idx)}
                      disabled={cities.length <= 1}
                      className="p-2 rounded-lg text-slate-400 hover:text-[#DC2626] hover:bg-[#FEF2F2] transition-colors disabled:opacity-30 cursor-pointer"
                      title="Supprimer cette zone"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Card 3: Politique de retours & remboursements */}
          <div className="bg-white border border-[#E9EDF3] rounded-2xl p-6 shadow-xs space-y-5">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <RotateCcw className="w-4 h-4 text-[#0B2A5B]" />
              Politique de Retours &amp; Remboursements
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  Délai légal de retour (jours ouvrables)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="1"
                    max="60"
                    required
                    value={returnWindowDays}
                    onChange={(e) => setReturnWindowDays(Number(e.target.value))}
                    className="w-full h-10 pl-3.5 pr-14 rounded-xl border border-[#E9EDF3] text-xs font-bold text-slate-900 outline-none focus:border-[#0B2A5B]"
                  />
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                    jours
                  </span>
                </div>
                <p className="text-[11px] text-slate-500">Généralement 7 jours au Maroc</p>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  Délai moyen de remboursement
                </label>
                <input
                  type="text"
                  required
                  value={refundDelayText}
                  onChange={(e) => setRefundDelayText(e.target.value)}
                  placeholder="sous 48h ouvrées"
                  className="w-full h-10 px-3.5 rounded-xl border border-[#E9EDF3] text-xs text-slate-800 outline-none focus:border-[#0B2A5B]"
                />
                <p className="text-[11px] text-slate-500">Mentionné sur la page « Retours »</p>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">
                Politique des frais de retour
              </label>
              <textarea
                rows={2}
                value={returnShippingPolicy}
                onChange={(e) => setReturnShippingPolicy(e.target.value)}
                className="w-full p-3 rounded-xl border border-[#E9EDF3] text-xs text-slate-800 outline-none focus:border-[#0B2A5B] resize-none"
              />
              <p className="text-[11px] text-slate-500">
                Règle appliquée lors des retours pour non-conformité ou convenance personnelle.
              </p>
            </div>
          </div>
        </div>
      )}
    </form>
  )
}

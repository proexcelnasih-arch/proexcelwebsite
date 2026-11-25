"use client"

import { useState, useEffect } from "react"
import { Save, Check, ShoppingCart, ShieldAlert, Loader2 } from "lucide-react"
import { recordAdminAuditAction } from "@/lib/admin/audit"
import { SettingsSubnav } from "@/components/admin/SettingsSubnav"

export default function OrderSettingsPage() {
  const [prefix, setPrefix] = useState("PE-2026-")
  const [defaultStatus, setDefaultStatus] = useState("pending")
  const [allowGuestCheckout, setAllowGuestCheckout] = useState(true)
  const [autoEmailNotify, setAutoEmailNotify] = useState(true)
  const [savedSuccess, setSavedSuccess] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    try {
      const stored = localStorage.getItem("proexcel_order_settings")
      if (stored) {
        const parsed = JSON.parse(stored)
        if (parsed.prefix) setPrefix(parsed.prefix)
        if (parsed.defaultStatus) setDefaultStatus(parsed.defaultStatus)
        if (typeof parsed.allowGuestCheckout === "boolean") setAllowGuestCheckout(parsed.allowGuestCheckout)
        if (typeof parsed.autoEmailNotify === "boolean") setAutoEmailNotify(parsed.autoEmailNotify)
      }
    } catch {
      // fallback to defaults
    } finally {
      setIsLoading(false)
    }
  }, [])

  function handleSave(e: React.FormEvent) {
    e.preventDefault()
    try {
      const payload = { prefix, defaultStatus, allowGuestCheckout, autoEmailNotify }
      localStorage.setItem("proexcel_order_settings", JSON.stringify(payload))
      
      recordAdminAuditAction({
        action: "settings.update_orders",
        targetTable: "store_settings",
        details: payload,
      }).catch((err) => console.warn("[admin-audit] Order settings log failed:", err))

      setSavedSuccess(true)
      setTimeout(() => setSavedSuccess(false), 2500)
    } catch (err) {
      console.warn("Error saving order settings:", err)
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* ── Top Bar ───────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E9EDF3]">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0F172A]">Paramètres des Commandes</h1>
          <p className="text-xs text-[#64748B] mt-0.5">
            Format de numérotation, statut par défaut et options de commande invité.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {savedSuccess && (
            <span className="text-xs font-bold text-[#16A34A] flex items-center gap-1">
              <Check className="w-4 h-4" /> Enregistré !
            </span>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex items-center gap-2 h-11 sm:h-10 px-5 rounded-[12px] bg-[#0B2A5B] hover:bg-[#123B7A] text-white text-xs font-bold shadow-xs transition-all cursor-pointer disabled:opacity-50 min-h-[44px]"
          >
            <Save className="w-4 h-4" />
            <span>Enregistrer</span>
          </button>
        </div>
      </div>

      <SettingsSubnav />

      {/* ── Settings Form Body ────────────────────────────────── */}
      <div className="bg-white border border-[#E9EDF3] rounded-[20px] p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_12px_32px_-16px_rgba(15,23,42,0.08)] space-y-5 max-w-2xl">
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-700">Préfixe du Numéro de Commande</label>
          <input
            type="text"
            value={prefix}
            onChange={(e) => setPrefix(e.target.value)}
            className="w-full h-10 px-3.5 rounded-xl border border-[#E9EDF3] text-xs font-mono font-bold text-slate-900 outline-none focus:border-[#0B2A5B]"
          />
          <p className="text-[11px] text-slate-400">Exemple de résultat généré : {prefix}1050</p>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-700">Statut Initial à la Validation</label>
          <select
            value={defaultStatus}
            onChange={(e) => setDefaultStatus(e.target.value)}
            className="w-full h-10 px-3 rounded-xl border border-[#E9EDF3] text-xs font-bold text-slate-800 bg-white outline-none focus:border-[#0B2A5B]"
          >
            <option value="pending">En attente de confirmation téléphonique (Recommandé)</option>
            <option value="confirmed">Confirmée automatiquement</option>
          </select>
        </div>

        <div className="space-y-3 pt-2">
          <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100 cursor-pointer">
            <div>
              <span className="text-xs font-bold text-slate-800 block">Commande Invité Express</span>
              <span className="text-[11px] text-slate-500">Permettre aux acheteurs de commander sans créer de compte</span>
            </div>
            <input
              type="checkbox"
              checked={allowGuestCheckout}
              onChange={(e) => setAllowGuestCheckout(e.target.checked)}
              className="w-4 h-4 rounded text-[#0B2A5B] focus:ring-[#0B2A5B] accent-[#0B2A5B]"
            />
          </label>

          <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100 cursor-pointer">
            <div>
              <span className="text-xs font-bold text-slate-800 block">Notification Email Client</span>
              <span className="text-[11px] text-slate-500">Envoyer un récapitulatif de commande automatique au client</span>
            </div>
            <input
              type="checkbox"
              checked={autoEmailNotify}
              onChange={(e) => setAutoEmailNotify(e.target.checked)}
              className="w-4 h-4 rounded text-[#0B2A5B] focus:ring-[#0B2A5B] accent-[#0B2A5B]"
            />
          </label>
        </div>
      </div>
    </form>
  )
}

"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import {
  ArrowLeft,
  Save,
  Plus,
  Trash2,
  Check,
  ChevronUp,
  ChevronDown,
  Eye,
  EyeOff,
  ShieldCheck,
  Truck,
  Banknote,
  CheckCircle,
  CreditCard,
  Headphones,
  RotateCcw,
  Sparkles,
  Clock,
  Award,
} from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { DEFAULT_SERVICE_ITEMS } from "@/lib/storefront-defaults"
import { saveServiceItemsAction, deleteServiceItemAction } from "@/lib/actions/storefront-actions"
import { StorefrontSubnav } from "@/components/admin/StorefrontSubnav"
import type { ServiceItem } from "@/types"

const AVAILABLE_ICONS = [
  { id: "Truck", label: "Camion / Livraison", icon: Truck },
  { id: "ShieldCheck", label: "Bouclier / Garantie", icon: ShieldCheck },
  { id: "Banknote", label: "Billet / Paiement COD", icon: Banknote },
  { id: "CheckCircle", label: "Coche / Authentique", icon: CheckCircle },
  { id: "CreditCard", label: "Carte Bancaire", icon: CreditCard },
  { id: "Headphones", label: "Casque / Support Client", icon: Headphones },
  { id: "RotateCcw", label: "Flèche / Retours faciles", icon: RotateCcw },
  { id: "Sparkles", label: "Étoiles / Qualité", icon: Sparkles },
  { id: "Clock", label: "Horloge / Rapidité", icon: Clock },
  { id: "Award", label: "Médaille / Certifié", icon: Award },
]

export default function BenefitsAdminPage() {
  const [items, setItems] = useState<ServiceItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [savedSuccess, setSavedSuccess] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isDirty, setIsDirty] = useState(false)

  async function loadItems() {
    setIsLoading(true)
    try {
      const supabase = createClient()
      const { data } = await (supabase as any)
        .from("service_items")
        .select("*")
        .order("display_order", { ascending: true })

      if (data && data.length > 0) {
        setItems(data as ServiceItem[])
      } else {
        setItems(DEFAULT_SERVICE_ITEMS)
      }
    } catch (err) {
      console.warn("[benefits] Error loading:", err)
      setItems(DEFAULT_SERVICE_ITEMS)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadItems()
  }, [])

  function moveItem(index: number, direction: "up" | "down") {
    if (
      (direction === "up" && index === 0) ||
      (direction === "down" && index === items.length - 1)
    ) {
      return
    }
    const targetIndex = direction === "up" ? index - 1 : index + 1
    const updated = [...items]
    const [moved] = updated.splice(index, 1)
    updated.splice(targetIndex, 0, moved)
    setItems(updated)
    setIsDirty(true)
  }

  function handleAddItem() {
    const newItem: ServiceItem = {
      id: crypto.randomUUID(),
      icon: "ShieldCheck",
      title: "Nouvel Avantage",
      subtitle: "Description courte de l'engagement",
      display_order: items.length + 1,
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
    setItems((prev) => [...prev, newItem])
    setIsDirty(true)
  }

  async function handleDeleteItem(id: string) {
    if (!confirm("Voulez-vous vraiment supprimer cet avantage ?")) return
    setItems((prev) => prev.filter((i) => i.id !== id))
    try {
      if (!id.startsWith("srv-")) {
        await deleteServiceItemAction(id)
      }
      setIsDirty(true)
    } catch (err) {
      console.warn("Delete item err:", err)
    }
  }

  function updateField<K extends keyof ServiceItem>(id: string, field: K, value: ServiceItem[K]) {
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, [field]: value } : i))
    )
    setIsDirty(true)
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setErrorMessage(null)
    try {
      const res = await saveServiceItemsAction(items)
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
              Bandeau Avantages &amp; Engagements (Services)
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Gérez les 4 garanties affichées sous la bannière d&apos;accueil (Livraison, Authenticité, Paiement...).
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleAddItem}
          className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl border border-[#E9EDF3] bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold transition-all shadow-2xs cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 text-[#0B2A5B]" />
          <span>Ajouter un engagement</span>
        </button>
      </div>

      <StorefrontSubnav />

      {/* ── Items List ────────────────────────────────────────── */}
      <div className="space-y-4">
        {items.map((item, idx) => (
          <div
            key={item.id}
            className="bg-white rounded-2xl border border-[#E9EDF3] p-5 shadow-xs space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <span className="w-7 h-7 rounded-lg bg-[#EEF3FB] text-[#0B2A5B] font-bold text-xs flex items-center justify-center">
                  #{idx + 1}
                </span>
                <span className="text-xs font-bold uppercase tracking-wider text-[#0B2A5B]">
                  Engagement #{idx + 1}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => moveItem(idx, "up")}
                  disabled={idx === 0}
                  className="w-8 h-8 rounded-lg border border-[#E9EDF3] hover:bg-slate-50 text-slate-500 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center cursor-pointer"
                >
                  <ChevronUp className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => moveItem(idx, "down")}
                  disabled={idx === items.length - 1}
                  className="w-8 h-8 rounded-lg border border-[#E9EDF3] hover:bg-slate-50 text-slate-500 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center cursor-pointer"
                >
                  <ChevronDown className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => updateField(item.id, "is_active", !item.is_active)}
                  className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                    item.is_active
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-slate-100 text-slate-500 border-[#E9EDF3]"
                  }`}
                >
                  {item.is_active ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>{item.is_active ? "Actif" : "Désactivé"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleDeleteItem(item.id)}
                  className="w-8 h-8 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 flex items-center justify-center transition-colors cursor-pointer ml-1"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Titre principal *
                </label>
                <input
                  type="text"
                  required
                  value={item.title}
                  onChange={(e) => updateField(item.id, "title", e.target.value)}
                  placeholder="Ex : Livraison partout au Maroc"
                  className="w-full h-10 px-3 rounded-xl border border-[#E9EDF3] bg-white text-xs text-slate-900 font-semibold focus:outline-hidden focus:border-[#0B2A5B]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Sous-titre / Détail
                </label>
                <input
                  type="text"
                  value={item.subtitle || ""}
                  onChange={(e) => updateField(item.id, "subtitle", e.target.value)}
                  placeholder="Ex : À domicile en 24h à 48h"
                  className="w-full h-10 px-3 rounded-xl border border-[#E9EDF3] bg-white text-xs text-slate-700 focus:outline-hidden focus:border-[#0B2A5B]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-2">
                Icône d&apos;illustration
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {AVAILABLE_ICONS.map((ic) => {
                  const Icon = ic.icon
                  const isSelected = (item.icon || "ShieldCheck") === ic.id

                  return (
                    <button
                      key={ic.id}
                      type="button"
                      onClick={() => updateField(item.id, "icon", ic.id)}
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
          </div>
        ))}
      </div>

      {/* ── Sticky Save Bar ───────────────────────────────────── */}
      {(isDirty || savedSuccess || errorMessage) && (
        <div className="fixed bottom-6 inset-x-4 sm:inset-x-auto sm:right-8 z-40 max-w-lg bg-white/95 backdrop-blur-md border border-[#E9EDF3] rounded-2xl p-4 shadow-xl flex items-center justify-between gap-4 transition-all">
          <div className="min-w-0">
            {savedSuccess && (
              <span className="text-xs font-bold text-emerald-600 flex items-center gap-1.5">
                <Check className="w-4 h-4" /> Engagements enregistrés et publiés !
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
            <span>{saving ? "Enregistrement..." : "Enregistrer les engagements"}</span>
          </button>
        </div>
      )}
    </form>
  )
}

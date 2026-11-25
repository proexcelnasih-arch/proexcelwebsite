"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import {
  HelpCircle,
  Plus,
  Search,
  Edit2,
  Trash2,
  Check,
  AlertCircle,
  Home,
  Layers,
  ArrowUpDown,
  Loader2,
  Eye,
  EyeOff,
  X,
  Save,
} from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import {
  saveFaqCategoryAction,
  deleteFaqCategoryAction,
  saveFaqItemAction,
  deleteFaqItemAction,
} from "@/lib/actions/storefront-actions"
import { DEFAULT_FAQ_CATEGORIES } from "@/lib/storefront-defaults"
import { StorefrontSubnav } from "@/components/admin/StorefrontSubnav"
import type { FaqCategory, FaqItem } from "@/types"

export default function AdminFaqPage() {
  const router = useRouter()

  const [activeTab, setActiveTab] = useState<"questions" | "categories">("questions")
  const [categories, setCategories] = useState<FaqCategory[]>([])
  const [items, setItems] = useState<FaqItem[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>("all")

  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  // Item Modal State
  const [isItemModalOpen, setIsItemModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<Partial<FaqItem> | null>(null)

  // Category Modal State
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<Partial<FaqCategory> | null>(null)

  async function loadData() {
    setIsLoading(true)
    try {
      const supabase = createClient()
      const [{ data: dbCats }, { data: dbItems }] = await Promise.all([
        (supabase as any).from("faq_categories").select("*").order("display_order", { ascending: true }),
        (supabase as any).from("faq_items").select("*").order("display_order", { ascending: true }),
      ])

      if (dbCats && dbCats.length > 0) {
        setCategories(dbCats)
      } else {
        // Fallback to default categories
        setCategories(
          DEFAULT_FAQ_CATEGORIES.map((c) => ({
            id: c.id,
            name: c.name,
            slug: c.slug,
            icon: c.icon || "HelpCircle",
            display_order: c.display_order,
            is_active: c.is_active,
          }))
        )
      }

      if (dbItems && dbItems.length > 0) {
        setItems(dbItems)
      } else {
        // Fallback to flattened default items
        const flatItems: FaqItem[] = []
        for (const cat of DEFAULT_FAQ_CATEGORIES) {
          flatItems.push(...cat.items)
        }
        setItems(flatItems)
      }
    } catch (err: any) {
      console.warn("[admin-faq] Error loading data:", err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  function showNotification(msg: string) {
    setSuccessMessage(msg)
    setTimeout(() => setSuccessMessage(null), 2500)
  }

  // ── Items Handlers ──────────────────────────────────────────
  function openNewItemModal() {
    setEditingItem({
      category_id: categories[0]?.id || null,
      question: "",
      answer: "",
      show_on_home: false,
      is_active: true,
      display_order: items.length + 1,
    })
    setIsItemModalOpen(true)
  }

  function openEditItemModal(item: FaqItem) {
    setEditingItem({ ...item })
    setIsItemModalOpen(true)
  }

  async function handleSaveItem(e: React.FormEvent) {
    e.preventDefault()
    if (!editingItem || !editingItem.question || !editingItem.answer) return

    setIsSaving(true)
    setErrorMessage(null)
    try {
      await saveFaqItemAction({
        id: editingItem.id,
        category_id: editingItem.category_id,
        question: editingItem.question,
        answer: editingItem.answer,
        show_on_home: editingItem.show_on_home ?? false,
        display_order: editingItem.display_order ?? 0,
        is_active: editingItem.is_active ?? true,
      })
      setIsItemModalOpen(false)
      showNotification("Question enregistrée avec succès !")
      await loadData()
      router.refresh()
    } catch (err: any) {
      setErrorMessage(err.message || "Erreur lors de l'enregistrement.")
    } finally {
      setIsSaving(false)
    }
  }

  async function handleDeleteItem(id: string) {
    if (!confirm("Voulez-vous vraiment supprimer cette question ?")) return
    try {
      await deleteFaqItemAction(id)
      showNotification("Question supprimée.")
      await loadData()
      router.refresh()
    } catch (err: any) {
      alert("Erreur lors de la suppression: " + err.message)
    }
  }

  // ── Category Handlers ────────────────────────────────────────
  function openNewCategoryModal() {
    setEditingCategory({
      name: "",
      slug: "",
      icon: "HelpCircle",
      is_active: true,
      display_order: categories.length + 1,
    })
    setIsCategoryModalOpen(true)
  }

  function openEditCategoryModal(cat: FaqCategory) {
    setEditingCategory({ ...cat })
    setIsCategoryModalOpen(true)
  }

  async function handleSaveCategory(e: React.FormEvent) {
    e.preventDefault()
    if (!editingCategory || !editingCategory.name) return

    setIsSaving(true)
    setErrorMessage(null)
    try {
      await saveFaqCategoryAction({
        id: editingCategory.id,
        name: editingCategory.name,
        slug: editingCategory.slug || editingCategory.name,
        icon: editingCategory.icon || "HelpCircle",
        display_order: editingCategory.display_order ?? 0,
        is_active: editingCategory.is_active ?? true,
      })
      setIsCategoryModalOpen(false)
      showNotification("Catégorie enregistrée !")
      await loadData()
      router.refresh()
    } catch (err: any) {
      setErrorMessage(err.message || "Erreur lors de l'enregistrement.")
    } finally {
      setIsSaving(false)
    }
  }

  async function handleDeleteCategory(id: string) {
    if (!confirm("Supprimer cette catégorie FAQ ? Les questions associées ne seront plus regroupées.")) return
    try {
      await deleteFaqCategoryAction(id)
      showNotification("Catégorie supprimée.")
      await loadData()
      router.refresh()
    } catch (err: any) {
      alert("Erreur: " + err.message)
    }
  }

  // Filter items
  const filteredItems = items.filter((it) => {
    if (selectedCategoryFilter !== "all" && it.category_id !== selectedCategoryFilter) {
      return false
    }
    if (searchQuery.trim().length > 0) {
      const q = searchQuery.toLowerCase()
      return it.question.toLowerCase().includes(q) || it.answer.toLowerCase().includes(q)
    }
    return true
  })

  return (
    <div className="space-y-6 max-w-6xl pb-12">
      {/* ── Top Bar ───────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E9EDF3]">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-[#0B2A5B]" />
            Foire Aux Questions (FAQ)
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Gérez les questions-réponses du centre d&apos;aide et sélectionnez celles affichées sur la page d&apos;accueil.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {successMessage && (
            <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
              <Check className="w-4 h-4" /> {successMessage}
            </span>
          )}

          {activeTab === "questions" ? (
            <button
              type="button"
              onClick={openNewItemModal}
              className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-[#0B2A5B] hover:bg-[#123B7A] text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Ajouter une question</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={openNewCategoryModal}
              className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-[#0B2A5B] hover:bg-[#123B7A] text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Ajouter une catégorie</span>
            </button>
          )}
        </div>
      </div>

      <StorefrontSubnav />

      {/* ── Navigation Tabs ────────────────────────────────────── */}
      <div className="flex items-center gap-2 border-b border-[#E9EDF3]">
        <button
          type="button"
          onClick={() => setActiveTab("questions")}
          className={`pb-3 px-3 text-xs font-bold border-b-2 transition-all cursor-pointer ${
            activeTab === "questions"
              ? "border-[#0B2A5B] text-[#0B2A5B]"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          Questions &amp; Réponses ({items.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("categories")}
          className={`pb-3 px-3 text-xs font-bold border-b-2 transition-all cursor-pointer ${
            activeTab === "categories"
              ? "border-[#0B2A5B] text-[#0B2A5B]"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          Catégories de questions ({categories.length})
        </button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center p-12 bg-white border border-[#E9EDF3] rounded-2xl">
          <Loader2 className="w-6 h-6 animate-spin text-[#0B2A5B]" />
        </div>
      ) : activeTab === "questions" ? (
        /* ── Questions View ───────────────────────────────────── */
        <div className="space-y-4">
          {/* Filters Bar */}
          <div className="bg-white p-3.5 rounded-2xl border border-[#E9EDF3] flex flex-col sm:flex-row items-center justify-between gap-3 shadow-2xs">
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher une question..."
                className="w-full h-9 pl-9 pr-3 rounded-xl border border-[#E9EDF3] text-xs outline-none focus:border-[#0B2A5B]"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <span className="text-xs text-slate-500 font-medium shrink-0">Catégorie :</span>
              <select
                value={selectedCategoryFilter}
                onChange={(e) => setSelectedCategoryFilter(e.target.value)}
                className="h-9 px-3 rounded-xl border border-[#E9EDF3] text-xs font-semibold text-slate-700 outline-none focus:border-[#0B2A5B] bg-white cursor-pointer"
              >
                <option value="all">Toutes les catégories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Questions Table / Cards */}
          <div className="bg-white border border-[#E9EDF3] rounded-2xl overflow-hidden shadow-xs">
            {filteredItems.length === 0 ? (
              <div className="p-12 text-center text-slate-400 text-xs">
                Aucune question trouvée correspondant à vos critères.
              </div>
            ) : (
              <div className="divide-y divide-[#E9EDF3]">
                {filteredItems.map((item) => {
                  const cat = categories.find((c) => c.id === item.category_id)
                  return (
                    <div
                      key={item.id}
                      className="p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:bg-[#F6F8FC] transition-colors"
                    >
                      <div className="space-y-1.5 flex-1 min-w-0 pr-4">
                        <div className="flex flex-wrap items-center gap-2">
                          {cat && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#EEF3FB] text-[#0B2A5B]">
                              {cat.name}
                            </span>
                          )}
                          {item.show_on_home && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                              <Home className="w-2.5 h-2.5" />
                              Page d&apos;accueil
                            </span>
                          )}
                          {!item.is_active && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-500">
                              Masqué
                            </span>
                          )}
                        </div>

                        <h3 className="font-bold text-sm text-slate-900 leading-snug">
                          {item.question}
                        </h3>
                        <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                          {item.answer}
                        </p>
                      </div>

                      <div className="flex items-center gap-1 shrink-0 self-end sm:self-center">
                        <button
                          type="button"
                          onClick={() => openEditItemModal(item)}
                          className="p-2 rounded-xl text-slate-500 hover:text-[#0B2A5B] hover:bg-[#EEF3FB] transition-colors cursor-pointer"
                          title="Modifier"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteItem(item.id)}
                          className="p-2 rounded-xl text-slate-400 hover:text-[#DC2626] hover:bg-[#FEF2F2] transition-colors cursor-pointer"
                          title="Supprimer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* ── Categories View ─────────────────────────────────── */
        <div className="bg-white border border-[#E9EDF3] rounded-2xl overflow-hidden shadow-xs">
          <div className="divide-y divide-[#E9EDF3]">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="p-4 sm:p-5 flex items-center justify-between gap-4 hover:bg-[#F6F8FC] transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#EEF3FB] text-[#0B2A5B] flex items-center justify-center font-bold text-xs">
                    {cat.slug.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-slate-900">{cat.name}</h3>
                    <p className="text-xs text-slate-400">
                      Slug: <code className="text-slate-600 bg-slate-100 px-1 py-0.5 rounded">{cat.slug}</code> • Icône: {cat.icon || "HelpCircle"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEditCategoryModal(cat)}
                    className="p-2 rounded-xl text-slate-500 hover:text-[#0B2A5B] hover:bg-[#EEF3FB] transition-colors cursor-pointer"
                    title="Modifier"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteCategory(cat.id)}
                    className="p-2 rounded-xl text-slate-400 hover:text-[#DC2626] hover:bg-[#FEF2F2] transition-colors cursor-pointer"
                    title="Supprimer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Modal Question Editor ──────────────────────────────── */}
      {isItemModalOpen && editingItem && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#E9EDF3] shadow-xl max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#E9EDF3]">
              <h2 className="text-base font-bold text-slate-900">
                {editingItem.id ? "Modifier la question" : "Nouvelle question FAQ"}
              </h2>
              <button
                type="button"
                onClick={() => setIsItemModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveItem} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Catégorie</label>
                <select
                  value={editingItem.category_id || ""}
                  onChange={(e) => setEditingItem({ ...editingItem, category_id: e.target.value || null })}
                  className="w-full h-10 px-3 rounded-xl border border-[#E9EDF3] text-xs font-semibold text-slate-800 outline-none focus:border-[#0B2A5B]"
                >
                  <option value="">(Aucune catégorie)</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Question</label>
                <input
                  type="text"
                  required
                  value={editingItem.question || ""}
                  onChange={(e) => setEditingItem({ ...editingItem, question: e.target.value })}
                  placeholder="ex : Quels sont vos délais de livraison ?"
                  className="w-full h-10 px-3.5 rounded-xl border border-[#E9EDF3] text-xs font-semibold text-slate-900 outline-none focus:border-[#0B2A5B]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Réponse détaillée</label>
                <textarea
                  required
                  rows={4}
                  value={editingItem.answer || ""}
                  onChange={(e) => setEditingItem({ ...editingItem, answer: e.target.value })}
                  placeholder="Rédigez la réponse complète ici..."
                  className="w-full p-3 rounded-xl border border-[#E9EDF3] text-xs text-slate-800 outline-none focus:border-[#0B2A5B] resize-none"
                />
              </div>

              <div className="pt-2 space-y-2 border-t border-[#E9EDF3]">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingItem.show_on_home ?? false}
                    onChange={(e) => setEditingItem({ ...editingItem, show_on_home: e.target.checked })}
                    className="w-4 h-4 rounded text-[#0B2A5B] focus:ring-[#0B2A5B]"
                  />
                  <span className="text-xs font-semibold text-slate-800">
                    Afficher également dans la section FAQ de la page d&apos;accueil
                  </span>
                </label>

                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingItem.is_active ?? true}
                    onChange={(e) => setEditingItem({ ...editingItem, is_active: e.target.checked })}
                    className="w-4 h-4 rounded text-[#0B2A5B] focus:ring-[#0B2A5B]"
                  />
                  <span className="text-xs font-semibold text-slate-800">
                    Question active et visible sur le site
                  </span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E9EDF3]">
                <button
                  type="button"
                  onClick={() => setIsItemModalOpen(false)}
                  className="h-9 px-4 rounded-xl border border-[#E9EDF3] text-xs font-bold text-slate-600 hover:bg-slate-50"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="h-9 px-5 rounded-xl bg-[#0B2A5B] hover:bg-[#123B7A] text-white text-xs font-bold disabled:opacity-50"
                >
                  {isSaving ? "Enregistrement…" : "Enregistrer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Modal Category Editor ──────────────────────────────── */}
      {isCategoryModalOpen && editingCategory && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#E9EDF3] shadow-xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E9EDF3]">
              <h2 className="text-base font-bold text-slate-900">
                {editingCategory.id ? "Modifier la catégorie" : "Nouvelle catégorie FAQ"}
              </h2>
              <button
                type="button"
                onClick={() => setIsCategoryModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveCategory} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Nom de la catégorie</label>
                <input
                  type="text"
                  required
                  value={editingCategory.name || ""}
                  onChange={(e) => setEditingCategory({ ...editingCategory, name: e.target.value })}
                  placeholder="ex : Commandes & Retours"
                  className="w-full h-10 px-3.5 rounded-xl border border-[#E9EDF3] text-xs font-semibold text-slate-900 outline-none focus:border-[#0B2A5B]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Nom de l&apos;icône (Lucide)</label>
                <select
                  value={editingCategory.icon || "HelpCircle"}
                  onChange={(e) => setEditingCategory({ ...editingCategory, icon: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl border border-[#E9EDF3] text-xs font-semibold text-slate-800 outline-none focus:border-[#0B2A5B]"
                >
                  <option value="HelpCircle">HelpCircle (Par défaut)</option>
                  <option value="ShoppingCart">ShoppingCart (Commandes)</option>
                  <option value="CreditCard">CreditCard (Paiement)</option>
                  <option value="Truck">Truck (Livraison)</option>
                  <option value="RotateCcw">RotateCcw (Retours)</option>
                  <option value="ShieldCheck">ShieldCheck (Garanties)</option>
                  <option value="User">User (Compte)</option>
                  <option value="BookOpen">BookOpen (Livres / Produits)</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E9EDF3]">
                <button
                  type="button"
                  onClick={() => setIsCategoryModalOpen(false)}
                  className="h-9 px-4 rounded-xl border border-[#E9EDF3] text-xs font-bold text-slate-600 hover:bg-slate-50"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="h-9 px-5 rounded-xl bg-[#0B2A5B] hover:bg-[#123B7A] text-white text-xs font-bold disabled:opacity-50"
                >
                  {isSaving ? "Enregistrement…" : "Enregistrer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}


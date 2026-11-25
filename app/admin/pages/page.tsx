"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import {
  FileText,
  Edit2,
  Check,
  AlertCircle,
  ExternalLink,
  Plus,
  Loader2,
  X,
  Save,
  CheckCircle2,
  Clock,
  Sparkles,
} from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { saveStaticPageAction } from "@/lib/actions/storefront-actions"
import { DEFAULT_STATIC_PAGES } from "@/lib/storefront-defaults"
import { StorefrontSubnav } from "@/components/admin/StorefrontSubnav"
import type { StaticPage } from "@/types"

export default function AdminPagesPage() {
  const router = useRouter()

  const [pages, setPages] = useState<StaticPage[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  // Edit Modal State
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingPage, setEditingPage] = useState<Partial<StaticPage> | null>(null)
  const [bodyText, setBodyText] = useState("")

  async function loadPages() {
    setIsLoading(true)
    try {
      const supabase = createClient()
      const { data } = await (supabase as any)
        .from("static_pages")
        .select("*")
        .order("created_at", { ascending: true })

      if (data && data.length > 0) {
        // Merge with any defaults that might not be in DB
        const merged: StaticPage[] = [...data]
        for (const [key, def] of Object.entries(DEFAULT_STATIC_PAGES)) {
          if (!merged.some((p) => p.slug === key)) {
            merged.push(def)
          }
        }
        setPages(merged)
      } else {
        setPages(Object.values(DEFAULT_STATIC_PAGES))
      }
    } catch (err: any) {
      console.warn("[admin-pages] Error loading pages:", err)
      setPages(Object.values(DEFAULT_STATIC_PAGES))
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadPages()
  }, [])

  function showNotification(msg: string) {
    setSuccessMessage(msg)
    setTimeout(() => setSuccessMessage(null), 2500)
  }

  function openEditModal(page: StaticPage) {
    setEditingPage({ ...page })
    // Flatten blocks to readable text
    let text = ""
    if (page.blocks && page.blocks.length > 0) {
      text = page.blocks
        .map((b: any) => b.data?.text || b.data?.content || "")
        .filter(Boolean)
        .join("\n\n")
    }
    setBodyText(text)
    setIsModalOpen(true)
  }

  function openNewModal() {
    setEditingPage({
      slug: "",
      title: "",
      intro: "",
      is_published: false,
      seo_title: "",
      seo_description: "",
      blocks: [],
    })
    setBodyText("")
    setIsModalOpen(true)
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    if (!editingPage || !editingPage.title || !editingPage.slug) return

    setIsSaving(true)
    setErrorMessage(null)

    try {
      const blocks = bodyText.trim().length > 0
        ? [
            {
              type: "rich_text",
              data: { content: bodyText.trim() },
            },
          ]
        : []

      await saveStaticPageAction({
        id: editingPage.id,
        slug: editingPage.slug,
        title: editingPage.title,
        intro: editingPage.intro,
        blocks: blocks,
        seo_title: editingPage.seo_title,
        seo_description: editingPage.seo_description,
        is_published: editingPage.is_published ?? false,
      })

      setIsModalOpen(false)
      showNotification("Page enregistrée avec succès !")
      await loadPages()
      router.refresh()
    } catch (err: any) {
      setErrorMessage(err.message || "Erreur lors de l'enregistrement.")
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="space-y-6 max-w-6xl pb-12">
      {/* ── Top Bar ───────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E9EDF3]">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <FileText className="w-5 h-5 text-[#0B2A5B]" />
            Pages &amp; Contenu du Site
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Gérez les pages institutionnelles (Contact, FAQ, Livraison, Retours, À propos) et les mentions légales.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {successMessage && (
            <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
              <Check className="w-4 h-4" /> {successMessage}
            </span>
          )}

          <button
            type="button"
            onClick={openNewModal}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-[#0B2A5B] hover:bg-[#123B7A] text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Ajouter une page</span>
          </button>
        </div>
      </div>

      <StorefrontSubnav />

      {isLoading ? (
        <div className="flex items-center justify-center p-12 bg-white border border-[#E9EDF3] rounded-2xl">
          <Loader2 className="w-6 h-6 animate-spin text-[#0B2A5B]" />
        </div>
      ) : (
        <div className="bg-white border border-[#E9EDF3] rounded-2xl overflow-hidden shadow-xs">
          <div className="divide-y divide-[#E9EDF3]">
            {pages.map((page) => (
              <div
                key={page.slug}
                className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:bg-[#F6F8FC] transition-colors"
              >
                <div className="space-y-1.5 flex-1 min-w-0 pr-4">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-slate-900">{page.title}</span>
                    {page.is_published ? (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                        <CheckCircle2 className="w-2.5 h-2.5" />
                        Publié
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 flex items-center gap-1">
                        <Clock className="w-2.5 h-2.5" />
                        Brouillon (non indexé)
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-500 line-clamp-1">
                    {page.intro || "Aucune description introductive."}
                  </p>

                  <div className="flex items-center gap-2 text-[11px] text-slate-400">
                    <span>URL :</span>
                    <code className="text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded">
                      /{page.slug}
                    </code>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  {page.is_published && (
                    <Link
                      href={`/${page.slug}`}
                      target="_blank"
                      className="p-2 rounded-xl text-slate-400 hover:text-[#0B2A5B] hover:bg-[#EEF3FB] transition-colors"
                      title="Voir sur le site"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </Link>
                  )}

                  <button
                    type="button"
                    onClick={() => openEditModal(page)}
                    className="inline-flex items-center gap-1.5 h-8 px-3 rounded-xl border border-[#E9EDF3] bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
                  >
                    <Edit2 className="w-3.5 h-3.5 text-slate-500" />
                    <span>Modifier</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Modal Page Editor ──────────────────────────────────── */}
      {isModalOpen && editingPage && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#E9EDF3] shadow-xl max-w-2xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#E9EDF3]">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  {editingPage.id ? `Édition : ${editingPage.title}` : "Nouvelle page de contenu"}
                </h2>
                <p className="text-xs text-slate-500">
                  Modifiez le titre, l&apos;introduction et le statut de publication.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {errorMessage && (
              <div className="p-3 rounded-xl bg-[#FEF2F2] border border-[#DC2626]/20 text-xs text-[#DC2626] flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Titre de la page</label>
                  <input
                    type="text"
                    required
                    value={editingPage.title || ""}
                    onChange={(e) => setEditingPage({ ...editingPage, title: e.target.value })}
                    className="w-full h-10 px-3.5 rounded-xl border border-[#E9EDF3] text-xs font-semibold text-slate-900 outline-none focus:border-[#0B2A5B]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Identifiant URL (slug)</label>
                  <input
                    type="text"
                    required
                    value={editingPage.slug || ""}
                    onChange={(e) => setEditingPage({ ...editingPage, slug: e.target.value })}
                    placeholder="ex : mentions-legales"
                    className="w-full h-10 px-3.5 rounded-xl border border-[#E9EDF3] text-xs font-mono text-slate-800 outline-none focus:border-[#0B2A5B]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Phrase d&apos;accroche / Intro</label>
                <textarea
                  rows={2}
                  value={editingPage.intro || ""}
                  onChange={(e) => setEditingPage({ ...editingPage, intro: e.target.value })}
                  placeholder="Bref résumé ou introduction affiché sous le titre..."
                  className="w-full p-3 rounded-xl border border-[#E9EDF3] text-xs text-slate-800 outline-none focus:border-[#0B2A5B] resize-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Contenu principal (texte / paragraphes)</label>
                <textarea
                  rows={6}
                  value={bodyText}
                  onChange={(e) => setBodyText(e.target.value)}
                  placeholder="Rédigez le texte de la page. Les sauts de ligne créent des paragraphes distincts."
                  className="w-full p-3 rounded-xl border border-[#E9EDF3] text-xs text-slate-800 outline-none focus:border-[#0B2A5B]"
                />
              </div>

              {/* SEO Group */}
              <div className="p-3.5 rounded-xl bg-[#F6F8FC] border border-[#E9EDF3] space-y-3">
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                  Référencement Naturel (SEO)
                </h3>
                <div className="space-y-2">
                  <input
                    type="text"
                    value={editingPage.seo_title || ""}
                    onChange={(e) => setEditingPage({ ...editingPage, seo_title: e.target.value })}
                    placeholder="Titre balise <title> (ex : Mentions Légales — ProExcel)"
                    className="w-full h-8 px-3 rounded-lg border border-[#E9EDF3] bg-white text-xs outline-none focus:border-[#0B2A5B]"
                  />
                  <input
                    type="text"
                    value={editingPage.seo_description || ""}
                    onChange={(e) => setEditingPage({ ...editingPage, seo_description: e.target.value })}
                    placeholder="Meta description (150 caractères recommandés)"
                    className="w-full h-8 px-3 rounded-lg border border-[#E9EDF3] bg-white text-xs outline-none focus:border-[#0B2A5B]"
                  />
                </div>
              </div>

              {/* Publication Switch */}
              <div className="pt-2 border-t border-[#E9EDF3]">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingPage.is_published ?? false}
                    onChange={(e) => setEditingPage({ ...editingPage, is_published: e.target.checked })}
                    className="w-4 h-4 rounded text-[#0B2A5B] focus:ring-[#0B2A5B]"
                  />
                  <div>
                    <span className="text-xs font-bold text-slate-900 block">
                      Publier cette page sur le site
                    </span>
                    <span className="text-[11px] text-slate-500">
                      Tant que la page est en brouillon, elle renvoie une erreur 404 et son lien est masqué dans le footer (Directive Amendement C).
                    </span>
                  </div>
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E9EDF3]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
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


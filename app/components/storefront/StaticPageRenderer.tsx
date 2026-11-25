import { notFound } from "next/navigation"
import { Breadcrumb } from "@/components/ui/Breadcrumb"
import { FileText } from "lucide-react"
import type { StaticPage } from "@/types"

export function StaticPageRenderer({ page }: { page: StaticPage | null }) {
  if (!page || !page.is_published) {
    notFound()
  }

  return (
    <div className="bg-[var(--color-background)] min-h-screen py-6 lg:py-10 text-[#0F172A]">
      <div className="container-site max-w-4xl">
        <Breadcrumb items={[{ label: "Accueil", href: "/" }, { label: page.title }]} />

        {/* Hero Header */}
        <div className="text-center mt-6 mb-12 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EEF3FB] text-[#0B2A5B] text-xs font-bold uppercase tracking-wider mb-3">
            <FileText className="w-4 h-4" />
            <span>Document d&apos;information</span>
          </div>
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-slate-900 tracking-tight">
            {page.title}
          </h1>
          {page.intro && (
            <p className="text-sm sm:text-base text-slate-600 mt-2 max-w-xl mx-auto leading-relaxed">
              {page.intro}
            </p>
          )}
        </div>

        {/* Content Body */}
        <div className="bg-white rounded-3xl border border-[#E2E8F0] p-6 sm:p-10 shadow-xs space-y-6">
          {page.blocks && page.blocks.length > 0 ? (
            page.blocks.map((block: any, idx: number) => {
              if (block.type === "heading") {
                return (
                  <h2 key={idx} className="font-display font-bold text-xl text-slate-900 pt-4 first:pt-0">
                    {block.data?.text || block.data?.heading}
                  </h2>
                )
              }
              if (block.type === "rich_text") {
                return (
                  <div
                    key={idx}
                    className="text-sm text-slate-700 leading-relaxed space-y-3"
                  >
                    <p className="whitespace-pre-line">{block.data?.text || block.data?.content}</p>
                  </div>
                )
              }
              if (block.type === "lists") {
                const items = Array.isArray(block.data?.items) ? block.data.items : []
                return (
                  <ul key={idx} className="space-y-2 text-sm text-slate-700">
                    {items.map((it: string, i: number) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-[#0B2A5B] font-bold">•</span>
                        <span>{it}</span>
                      </li>
                    ))}
                  </ul>
                )
              }
              return null
            })
          ) : (
            <div className="py-8 text-center text-slate-500 text-sm">
              <p>{page.intro || "Ce document est actuellement en cours de mise à jour."}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}


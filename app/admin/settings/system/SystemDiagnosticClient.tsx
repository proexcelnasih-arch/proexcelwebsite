"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import {
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Terminal,
  Database,
  Copy,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
} from "lucide-react"
import { SettingsSubnav } from "@/components/admin/SettingsSubnav"
import type { DiagnosticProbe, DiagnosticArea } from "./page"
import { cn } from "@/lib/utils"

const AREAS: DiagnosticArea[] = ["Catalogue", "Vitrine", "Contenu", "Réglages", "Commandes"]

export function SystemDiagnosticClient({ probes }: { probes: DiagnosticProbe[] }) {
  const router = useRouter()
  const missingCount = probes.filter((p) => !p.isOk).length
  const okCount = probes.filter((p) => p.isOk).length
  const totalCount = probes.length
  const percentOk = Math.round((okCount / totalCount) * 100)

  // Default tab: "missing" if any missing, otherwise "all"
  const [filter, setFilter] = useState<"all" | "missing" | "ok">(missingCount > 0 ? "missing" : "all")
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [copiedCode, setCopiedCode] = useState(false)
  const [isProcedureOpen, setIsProcedureOpen] = useState(missingCount > 0)

  // Collapsible areas state (all expanded by default)
  const [collapsedAreas, setCollapsedAreas] = useState<Record<string, boolean>>({})

  function toggleArea(area: string) {
    setCollapsedAreas((prev) => ({ ...prev, [area]: !prev[area] }))
  }

  function handleRefresh() {
    setIsRefreshing(true)
    router.refresh()
    setTimeout(() => setIsRefreshing(false), 800)
  }

  function copyReloadCommand() {
    navigator.clipboard.writeText("NOTIFY pgrst, 'reload schema';")
    setCopiedCode(true)
    setTimeout(() => setCopiedCode(false), 2000)
  }

  // Filter probes
  const filteredProbes = probes.filter((p) => {
    if (filter === "missing") return !p.isOk
    if (filter === "ok") return p.isOk
    return true
  })

  // SVG Progress Ring calculations
  const radius = 38
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (circumference * percentOk) / 100

  return (
    <div className="space-y-6 max-w-[1400px] mx-auto pb-12 antialiased">
      {/* ── 1. Page Header ────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-[28px] font-bold text-[#0F172A] tracking-tight leading-none">
              Diagnostic système
            </h1>
            <span
              className={cn(
                "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold",
                missingCount === 0
                  ? "bg-[#ECFDF3] text-[#16A34A]"
                  : "bg-[#FFF7E6] text-[#D97706]"
              )}
            >
              <span
                className={cn(
                  "w-1.5 h-1.5 rounded-full",
                  missingCount === 0 ? "bg-[#16A34A]" : "bg-[#D97706]"
                )}
              />
              {missingCount === 0 ? "Synchronisé" : `${missingCount} en attente`}
            </span>
          </div>
          <p className="text-sm text-[#64748B] mt-1.5">
            Sonde en temps réel la présence et l&apos;intégrité de toutes les tables et colonnes Supabase.
          </p>
        </div>

        {/* Refresh action: icon-only with tooltip */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="w-10 h-10 rounded-[12px] border border-[#E9EDF3] bg-white hover:bg-[#F3F5F9] text-[#64748B] hover:text-[#0F172A] flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40"
            title="Actualiser le diagnostic"
            aria-label="Actualiser le diagnostic"
          >
            <RefreshCw className={cn("w-4 h-4", isRefreshing && "animate-spin text-[#0B2A5B]")} />
          </button>
        </div>
      </div>

      {/* ── 2. Secondary Horizontal Subnav ────────────────────────── */}
      <SettingsSubnav />

      {/* ── 3. Summary Card with Progress Ring ────────────────────── */}
      <div className="bg-white rounded-[20px] border border-[#E9EDF3] p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_12px_32px_-16px_rgba(15,23,42,0.08)] flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-6">
          {/* SVG Progress Ring */}
          <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 96 96">
              <circle
                cx="48"
                cy="48"
                r={radius}
                className="stroke-[#E9EDF3]"
                strokeWidth="7"
                fill="none"
              />
              <circle
                cx="48"
                cy="48"
                r={radius}
                className={cn(
                  "transition-all duration-700 ease-out",
                  missingCount === 0 ? "stroke-[#16A34A]" : "stroke-[#0B2A5B]"
                )}
                strokeWidth="7"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                fill="none"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-xl font-bold text-[#0F172A] leading-none">
                {percentOk}%
              </span>
              <span className="text-[10px] text-[#64748B] mt-0.5">Schéma</span>
            </div>
          </div>

          {/* Metrics summary */}
          <div>
            <h2 className="text-lg font-bold text-[#0F172A]">
              {okCount} / {totalCount} opérationnels
            </h2>
            <p className="text-xs text-[#64748B] mt-1 max-w-md">
              {missingCount === 0
                ? "L'intégralité du schéma Supabase correspond au code. Aucun composant n'utilise de données statiques de secours."
                : `${missingCount} élément(s) manquent dans la base de données. Les fonctionnalités correspondantes utilisent des données statiques sans bloquer la vitrine.`}
            </p>
          </div>
        </div>

        {/* Counter Pills */}
        <div className="flex items-center gap-3 w-full md:w-auto justify-end">
          <div className="px-4 py-2.5 rounded-[14px] bg-[#ECFDF3] border border-emerald-100 flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
            <div>
              <div className="text-[11px] font-medium text-[#16A34A]">Opérationnels</div>
              <div className="text-base font-bold text-[#16A34A] leading-tight">{okCount}</div>
            </div>
          </div>

          <div
            className={cn(
              "px-4 py-2.5 rounded-[14px] border flex items-center gap-2.5",
              missingCount > 0
                ? "bg-[#FFF7E6] border-amber-200 text-[#D97706]"
                : "bg-[#F3F5F9] border-[#E9EDF3] text-[#64748B]"
            )}
          >
            <AlertTriangle className={cn("w-4 h-4", missingCount > 0 ? "text-[#D97706]" : "text-[#64748B]")} />
            <div>
              <div className="text-[11px] font-medium">Manquants</div>
              <div className="text-base font-bold leading-tight">{missingCount}</div>
            </div>
          </div>
        </div>
      </div>

      {/* ── 4. Collapsible Activation Procedure Card ──────────────── */}
      <div className="bg-white rounded-[20px] border border-[#E9EDF3] overflow-hidden shadow-xs">
        <button
          type="button"
          onClick={() => setIsProcedureOpen((prev) => !prev)}
          className="w-full p-4 sm:px-6 sm:py-4 flex items-center justify-between text-left hover:bg-[#F3F5F9]/50 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <Terminal className="w-4 h-4 text-[#0B2A5B]" />
            <span className="text-sm font-semibold text-[#0F172A]">
              Procédure d&apos;activation des tables et colonnes
            </span>
            {missingCount > 0 && (
              <span className="text-[11px] font-semibold text-[#D97706] bg-[#FFF7E6] px-2 py-0.5 rounded-full">
                Action requise
              </span>
            )}
          </div>
          {isProcedureOpen ? (
            <ChevronUp className="w-4 h-4 text-[#64748B]" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#64748B]" />
          )}
        </button>

        {isProcedureOpen && (
          <div className="px-6 pb-6 pt-2 border-t border-[#E9EDF3] space-y-4">
            <ol className="text-xs text-[#64748B] list-decimal list-inside space-y-2 leading-relaxed">
              <li>
                Ouvrez l&apos;éditeur SQL de votre projet Supabase.
              </li>
              <li>
                Exécutez le fichier de migration correspondant aux éléments manquants (ex : <code className="bg-[#F3F5F9] text-[#0F172A] px-1.5 py-0.5 rounded-[6px] font-mono text-[11px]">022_add_storefront_cms_tables.sql</code>).
              </li>
              <li>
                Rechargez le cache PostgREST avec la commande ci-dessous :
              </li>
            </ol>

            <div className="flex items-center justify-between gap-3 p-3 rounded-[12px] bg-[#0F172A] text-white font-mono text-xs">
              <code>NOTIFY pgrst, &apos;reload schema&apos;;</code>
              <button
                type="button"
                onClick={copyReloadCommand}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] bg-white/10 hover:bg-white/20 text-white text-xs font-sans font-medium transition-colors cursor-pointer"
              >
                {copiedCode ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#16A34A]" />
                    <span>Copié</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copier</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── 5. Filter Tabs ────────────────────────────────────────── */}
      <div className="flex items-center gap-2">
        {(
          [
            { id: "missing", label: `Manquants (${missingCount})` },
            { id: "ok", label: `Opérationnels (${okCount})` },
            { id: "all", label: `Tous (${totalCount})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={cn(
              "px-3.5 py-2 rounded-[12px] text-xs font-semibold transition-all cursor-pointer",
              filter === tab.id
                ? "bg-[#0B2A5B] text-white shadow-xs"
                : "bg-white border border-[#E9EDF3] text-[#64748B] hover:text-[#0F172A] hover:bg-[#F3F5F9]"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── 6. Grouped Checks by Area (Catalogue, Vitrine, Contenu, Réglages, Commandes) ── */}
      <div className="space-y-4">
        {AREAS.map((area) => {
          const areaProbes = filteredProbes.filter((p) => p.area === area)
          if (areaProbes.length === 0) return null

          const allAreaProbes = probes.filter((p) => p.area === area)
          const areaOkCount = allAreaProbes.filter((p) => p.isOk).length
          const isCollapsed = collapsedAreas[area] ?? false

          return (
            <div
              key={area}
              className="bg-white rounded-[20px] border border-[#E9EDF3] overflow-hidden shadow-xs"
            >
              {/* Collapsible Area Header */}
              <button
                type="button"
                onClick={() => toggleArea(area)}
                className="w-full px-5 py-3.5 bg-[#F8FAFC] border-b border-[#E9EDF3] flex items-center justify-between text-left hover:bg-[#F3F5F9] transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  {isCollapsed ? (
                    <ChevronRight className="w-4 h-4 text-[#64748B]" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-[#64748B]" />
                  )}
                  <span className="text-sm font-bold text-[#0F172A]">{area}</span>
                  <span className="text-xs text-[#64748B]">
                    ({areaOkCount}/{allAreaProbes.length} opérationnels)
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {areaOkCount === allAreaProbes.length ? (
                    <span className="text-[11px] font-semibold text-[#16A34A] bg-[#ECFDF3] px-2 py-0.5 rounded-full">
                      OK
                    </span>
                  ) : (
                    <span className="text-[11px] font-semibold text-[#D97706] bg-[#FFF7E6] px-2 py-0.5 rounded-full">
                      {allAreaProbes.length - areaOkCount} manquant(s)
                    </span>
                  )}
                </div>
              </button>

              {/* Area Probe Items (Compact Rows) */}
              {!isCollapsed && (
                <div className="divide-y divide-[#E9EDF3]">
                  {areaProbes.map((probe) => (
                    <div
                      key={probe.id}
                      className="px-5 py-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 hover:bg-[#EEF3FB]/30 transition-colors"
                    >
                      <div className="space-y-0.5 flex-1 min-w-0 pr-4">
                        <div className="flex items-center gap-2.5 flex-wrap">
                          {/* Status Dot */}
                          <span
                            className={cn(
                              "w-2 h-2 rounded-full shrink-0",
                              probe.isOk ? "bg-[#16A34A]" : "bg-[#D97706]"
                            )}
                          />
                          <span className="text-sm font-semibold text-[#0F172A]">
                            {probe.label}
                          </span>
                          <span className="font-mono text-[11px] text-[#64748B] bg-[#F3F5F9] px-2 py-0.5 rounded-[6px]">
                            {probe.table}
                          </span>
                        </div>

                        <div className="text-[11px] font-mono text-[#64748B] line-clamp-1">
                          Colonnes : {probe.columns}
                        </div>

                        {!probe.isOk && probe.errorMessage && (
                          <div className="text-[11px] text-[#DC2626] font-sans mt-0.5">
                            Cause : {probe.errorMessage}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                        <span className="text-[11px] font-mono text-[#64748B]">
                          {probe.migrationFile}
                        </span>
                        <span
                          className={cn(
                            "inline-flex items-center px-2 py-0.5 rounded-[6px] text-[11px] font-semibold",
                            probe.isOk
                              ? "bg-[#ECFDF3] text-[#16A34A]"
                              : "bg-[#FFF7E6] text-[#D97706]"
                          )}
                        >
                          {probe.isOk ? "OK" : "Manquant"}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )
        })}

        {filteredProbes.length === 0 && (
          <div className="p-8 text-center bg-white rounded-[20px] border border-[#E9EDF3]">
            <p className="text-sm font-medium text-[#64748B]">
              Aucun élément dans cette vue.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

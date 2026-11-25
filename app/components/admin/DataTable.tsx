"use client"

import { useState, useMemo } from "react"
import {
  Search,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Download,
  CheckSquare,
  Square,
  SlidersHorizontal,
  Plus,
} from "lucide-react"
import { cn } from "@/lib/utils"

export interface Column<T> {
  key: string
  header: string
  sortable?: boolean
  className?: string
  width?: string
  render?: (item: T) => React.ReactNode
}

export interface FilterTab {
  id: string
  label: string
  count?: number
}

interface DataTableProps<T> {
  data: T[]
  columns: Column<T>[]
  searchPlaceholder?: string
  searchKeys?: (keyof T)[]
  filterTabs?: FilterTab[]
  activeTab?: string
  onTabChange?: (tabId: string) => void
  pageSize?: number
  actionButton?: {
    label: string
    href?: string
    onClick?: () => void
    icon?: React.ComponentType<{ className?: string }>
  }
  exportable?: boolean
  onExport?: () => void
  selectable?: boolean
  selectedIds?: string[]
  onSelectionChange?: (ids: string[]) => void
  getItemId?: (item: T) => string
  emptyMessage?: string
  emptySubtext?: string
  loading?: boolean
  onRowClick?: (item: T) => void
  toolbarSlot?: React.ReactNode
}

export function DataTable<T extends Record<string, any>>({
  data,
  columns,
  searchPlaceholder = "Rechercher…",
  searchKeys = [],
  filterTabs,
  activeTab,
  onTabChange,
  pageSize: initialPageSize = 12,
  actionButton,
  exportable = false,
  onExport,
  selectable = false,
  selectedIds = [],
  onSelectionChange,
  getItemId = (item) => item.id,
  emptyMessage = "Aucun enregistrement trouvé",
  emptySubtext = "Essayez de modifier vos filtres ou termes de recherche.",
  loading = false,
  onRowClick,
  toolbarSlot,
}: DataTableProps<T>) {
  const [search, setSearch] = useState("")
  const [sortKey, setSortKey] = useState<string | null>(null)
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc")
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(initialPageSize)

  // 1. Filtering
  const filteredData = useMemo(() => {
    if (!search.trim()) return data
    const q = search.toLowerCase().trim()
    return data.filter((item) => {
      if (searchKeys.length > 0) {
        return searchKeys.some((key) => {
          const val = item[key]
          return val !== undefined && val !== null && String(val).toLowerCase().includes(q)
        })
      }
      return Object.values(item).some((val) =>
        val !== undefined && val !== null && String(val).toLowerCase().includes(q)
      )
    })
  }, [data, search, searchKeys])

  // 2. Sorting
  const sortedData = useMemo(() => {
    if (!sortKey) return filteredData
    return [...filteredData].sort((a, b) => {
      const valA = a[sortKey]
      const valB = b[sortKey]
      if (valA === valB) return 0
      if (valA === undefined || valA === null) return 1
      if (valB === undefined || valB === null) return -1
      const comparison = valA < valB ? -1 : 1
      return sortDirection === "asc" ? comparison : -comparison
    })
  }, [filteredData, sortKey, sortDirection])

  // 3. Pagination
  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize))
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * pageSize
    return sortedData.slice(start, start + pageSize)
  }, [sortedData, currentPage, pageSize])

  function handleSort(key: string) {
    if (sortKey === key) {
      if (sortDirection === "asc") {
        setSortDirection("desc")
      } else {
        setSortKey(null)
        setSortDirection("asc")
      }
    } else {
      setSortKey(key)
      setSortDirection("asc")
    }
  }

  function handleSelectAll() {
    if (!onSelectionChange) return
    const pageIds = paginatedData.map((item) => getItemId(item))
    const isAllSelected = pageIds.every((id) => selectedIds.includes(id))
    if (isAllSelected) {
      onSelectionChange(selectedIds.filter((id) => !pageIds.includes(id)))
    } else {
      const newSelected = Array.from(new Set([...selectedIds, ...pageIds]))
      onSelectionChange(newSelected)
    }
  }

  function handleSelectOne(id: string) {
    if (!onSelectionChange) return
    if (selectedIds.includes(id)) {
      onSelectionChange(selectedIds.filter((i) => i !== id))
    } else {
      onSelectionChange([...selectedIds, id])
    }
  }

  const isAllSelected =
    paginatedData.length > 0 &&
    paginatedData.every((item) => selectedIds.includes(getItemId(item)))

  return (
    <div className="bg-white border border-[#E9EDF3] rounded-[20px] shadow-[0_1px_2px_rgba(15,23,42,0.04),0_12px_32px_-16px_rgba(15,23,42,0.08)] overflow-hidden flex flex-col">
      {/* ── Monolithic Integrated Toolbar ──────────────────────── */}
      <div className="p-4 sm:p-5 border-b border-[#E9EDF3] flex flex-col gap-3.5 bg-white">
        {/* Filter Tabs (when provided) */}
        {filterTabs && filterTabs.length > 0 && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {filterTabs.map((tab) => {
              const active = activeTab === tab.id
              const isZero = tab.count === 0 && !active
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onTabChange?.(tab.id)}
                  disabled={isZero}
                  className={cn(
                    "flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer min-h-[36px]",
                    active
                      ? "bg-[#0B2A5B] text-white shadow-xs"
                      : isZero
                      ? "bg-[#F3F5F9]/60 text-[#64748B]/40 cursor-default"
                      : "bg-[#F3F5F9] text-[#64748B] hover:bg-[#EEF3FB] hover:text-[#0F172A]"
                  )}
                >
                  <span>{tab.label}</span>
                  {tab.count !== undefined && (
                    <span
                      className={cn(
                        "text-[10px] px-1.5 py-0.2 rounded-full font-bold",
                        active ? "bg-white/20 text-white" : "bg-[#E9EDF3] text-[#0F172A]"
                      )}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        )}

        {/* Search, Custom Slot & Actions on ONE row */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 flex-1 max-w-xl">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={1.75}
              />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                  setCurrentPage(1)
                }}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                className="w-full h-10 pl-10 pr-4 rounded-[12px] bg-[#F3F5F9] border border-[#E9EDF3] text-xs text-[#0F172A] placeholder:text-[#64748B] outline-none focus:bg-white focus:border-[#0B2A5B] focus:ring-2 focus:ring-[#0B2A5B]/10 transition-all"
              />
            </div>

            {/* Optional toolbar slot (e.g. category dropdown or date range) */}
            {toolbarSlot && <div className="shrink-0">{toolbarSlot}</div>}
          </div>

          <div className="flex items-center gap-2 justify-end shrink-0">
            {exportable && (
              <button
                type="button"
                onClick={onExport}
                className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-[12px] border border-[#E9EDF3] bg-white hover:bg-[#F3F5F9] text-[#0F172A] text-xs font-semibold transition-colors cursor-pointer min-h-[40px]"
              >
                <Download className="w-3.5 h-3.5 text-[#64748B]" strokeWidth={2} />
                <span>Exporter</span>
              </button>
            )}

            {actionButton &&
              (actionButton.href ? (
                <a
                  href={actionButton.href}
                  className="inline-flex items-center gap-1.5 h-10 px-4 rounded-[12px] bg-[#0B2A5B] hover:bg-[#123B7A] text-white text-xs font-semibold shadow-xs transition-all min-h-[40px]"
                >
                  {actionButton.icon ? (
                    <actionButton.icon className="w-3.5 h-3.5" />
                  ) : (
                    <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
                  )}
                  <span>{actionButton.label}</span>
                </a>
              ) : (
                <button
                  type="button"
                  onClick={actionButton.onClick}
                  className="inline-flex items-center gap-1.5 h-10 px-4 rounded-[12px] bg-[#0B2A5B] hover:bg-[#123B7A] text-white text-xs font-semibold shadow-xs transition-all cursor-pointer min-h-[40px]"
                >
                  {actionButton.icon ? (
                    <actionButton.icon className="w-3.5 h-3.5" />
                  ) : (
                    <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
                  )}
                  <span>{actionButton.label}</span>
                </button>
              ))}
          </div>
        </div>
      </div>

      {/* ── Mobile View (< 768px): Quiet Cards ─────────────────── */}
      <div className="block md:hidden p-3 space-y-3 bg-[#F3F5F9]/30">
        {loading ? (
          Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="p-4 rounded-[16px] bg-white border border-[#E9EDF3] animate-pulse space-y-2.5">
              <div className="h-4 bg-[#E9EDF3] rounded w-1/3" />
              <div className="h-3 bg-[#E9EDF3] rounded w-2/3" />
            </div>
          ))
        ) : paginatedData.length > 0 ? (
          paginatedData.map((item) => {
            const id = getItemId(item)
            return (
              <div
                key={id}
                onClick={() => onRowClick?.(item)}
                className="p-4 rounded-[16px] border border-[#E9EDF3] bg-white transition-all space-y-2.5 cursor-pointer shadow-2xs hover:border-[#0B2A5B]/30"
              >
                {columns.map((col) => (
                  <div key={col.key} className="flex items-center justify-between text-xs py-0.5">
                    <span className="text-[#64748B] font-medium">{col.header}</span>
                    <span className="font-semibold text-[#0F172A] text-right">
                      {col.render ? col.render(item) : item[col.key]}
                    </span>
                  </div>
                ))}
              </div>
            )
          })
        ) : (
          <div className="p-8 text-center text-xs text-[#64748B]">
            {emptyMessage}
          </div>
        )}
      </div>

      {/* ── Desktop View (>= 768px): Quiet Monolithic Table ───── */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#E9EDF3] bg-[#F8FAFC]/80 text-[12px] font-medium text-[#64748B] tracking-wider uppercase sticky top-0 z-10">
              {selectable && (
                <th className="py-3 px-4 w-12 text-center">
                  <button
                    type="button"
                    onClick={handleSelectAll}
                    className="text-[#64748B] hover:text-[#0B2A5B] transition-colors cursor-pointer"
                    aria-label="Tout sélectionner"
                  >
                    {isAllSelected ? (
                      <CheckSquare className="w-4 h-4 text-[#0B2A5B]" />
                    ) : (
                      <Square className="w-4 h-4" />
                    )}
                  </button>
                </th>
              )}

              {columns.map((col, idx) => (
                <th
                  key={col.key}
                  style={col.width ? { width: col.width } : undefined}
                  className={cn(
                    "py-3 px-4 select-none",
                    idx === 0 ? "w-auto" : "",
                    col.sortable && "cursor-pointer hover:text-[#0F172A] transition-colors",
                    col.className
                  )}
                  onClick={() => col.sortable && handleSort(col.key)}
                >
                  <div className={cn("inline-flex items-center gap-1.5", col.className?.includes("text-right") && "justify-end w-full")}>
                    <span>{col.header}</span>
                    {col.sortable && (
                      <span className="text-[#64748B]">
                        {sortKey === col.key ? (
                          sortDirection === "asc" ? (
                            <ArrowUp className="w-3.5 h-3.5 text-[#0B2A5B]" />
                          ) : (
                            <ArrowDown className="w-3.5 h-3.5 text-[#0B2A5B]" />
                          )
                        ) : (
                          <ArrowUpDown className="w-3 h-3 opacity-40 hover:opacity-100 transition-opacity" />
                        )}
                      </span>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-[#E9EDF3] text-xs text-[#0F172A]">
            {loading ? (
              Array.from({ length: 5 }).map((_, idx) => (
                <tr key={idx} className="animate-pulse h-[68px]">
                  {selectable && <td className="p-4 w-12"><div className="w-4 h-4 bg-[#E9EDF3] rounded" /></td>}
                  {columns.map((c) => (
                    <td key={c.key} className="p-4">
                      <div className="h-4 bg-[#E9EDF3] rounded w-2/3" />
                    </td>
                  ))}
                </tr>
              ))
            ) : paginatedData.length > 0 ? (
              paginatedData.map((item) => {
                const id = getItemId(item)
                const isSelected = selectedIds.includes(id)

                return (
                  <tr
                    key={id}
                    onClick={() => onRowClick?.(item)}
                    className={cn(
                      "h-[68px] hover:bg-[#EEF3FB]/40 transition-colors",
                      onRowClick && "cursor-pointer",
                      isSelected && "bg-[#EEF3FB]/40"
                    )}
                  >
                    {selectable && (
                      <td className="p-4 w-12 text-center">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            handleSelectOne(id)
                          }}
                          className="text-[#64748B] hover:text-[#0F172A] transition-colors cursor-pointer"
                          aria-label={`Sélectionner ligne ${id}`}
                        >
                          {isSelected ? (
                            <CheckSquare className="w-4 h-4 text-[#0B2A5B]" />
                          ) : (
                            <Square className="w-4 h-4" />
                          )}
                        </button>
                      </td>
                    )}

                    {columns.map((col) => (
                      <td key={col.key} className={cn("p-4", col.className)}>
                        {col.render ? col.render(item) : item[col.key]}
                      </td>
                    ))}
                  </tr>
                )
              })
            ) : (
              <tr>
                <td
                  colSpan={columns.length + (selectable ? 1 : 0)}
                  className="p-12 text-center"
                >
                  <div className="flex flex-col items-center justify-center max-w-sm mx-auto">
                    <div className="w-12 h-12 rounded-[14px] bg-[#F3F5F9] border border-[#E9EDF3] flex items-center justify-center text-[#64748B] mb-3 shadow-2xs">
                      <SlidersHorizontal className="w-5 h-5" strokeWidth={1.5} />
                    </div>
                    <p className="text-sm font-bold text-[#0F172A] mb-1">{emptyMessage}</p>
                    <p className="text-xs text-[#64748B]">{emptySubtext}</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* ── Compact Pagination Footer ─────────────────────────── */}
      <div className="p-4 border-t border-[#E9EDF3] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#64748B] bg-[#F8FAFC]/60">
        <div className="flex items-center gap-3">
          <span>
            Affichage de{" "}
            <span className="font-semibold text-[#0F172A]">
              {sortedData.length === 0 ? 0 : (currentPage - 1) * pageSize + 1}
            </span>{" "}
            à{" "}
            <span className="font-semibold text-[#0F172A]">
              {Math.min(currentPage * pageSize, sortedData.length)}
            </span>{" "}
            sur <span className="font-semibold text-[#0F172A]">{sortedData.length}</span>
          </span>

          {/* Per Page Selector */}
          <div className="hidden sm:flex items-center gap-1.5 border-l border-[#E9EDF3] pl-3">
            <span className="text-[11px] text-[#64748B]">Lignes par page :</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value))
                setCurrentPage(1)
              }}
              className="h-7 px-2 rounded-[8px] border border-[#E9EDF3] bg-white text-xs font-semibold text-[#0F172A] outline-none focus:border-[#0B2A5B] cursor-pointer"
            >
              {[12, 24, 48, 100].map((sz) => (
                <option key={sz} value={sz}>
                  {sz}
                </option>
              ))}
            </select>
          </div>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center gap-1.5 w-full sm:w-auto justify-between sm:justify-end">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="h-8 px-3 rounded-[10px] border border-[#E9EDF3] bg-white flex items-center justify-center text-[#0F172A] disabled:opacity-30 disabled:cursor-not-allowed hover:bg-[#F3F5F9] transition-colors cursor-pointer min-w-[36px]"
              aria-label="Page précédente"
            >
              <ChevronLeft className="w-4 h-4 mr-1 sm:mr-0" />
              <span className="sm:hidden font-semibold">Précédent</span>
            </button>

            <div className="hidden sm:flex items-center gap-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1).slice(0, 7).map((page) => (
                <button
                  key={page}
                  type="button"
                  onClick={() => setCurrentPage(page)}
                  className={cn(
                    "w-8 h-8 rounded-[10px] text-xs font-semibold transition-all cursor-pointer",
                    currentPage === page
                      ? "bg-[#0B2A5B] text-white shadow-2xs"
                      : "border border-[#E9EDF3] bg-white text-[#0F172A] hover:bg-[#F3F5F9]"
                  )}
                >
                  {page}
                </button>
              ))}
            </div>

            <span className="sm:hidden font-bold text-[#0F172A]">
              {currentPage} / {totalPages}
            </span>

            <button
              type="button"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="h-8 px-3 rounded-[10px] border border-[#E9EDF3] bg-white flex items-center justify-center text-[#0F172A] disabled:opacity-30 disabled:cursor-not-allowed hover:bg-[#F3F5F9] transition-colors cursor-pointer min-w-[36px]"
              aria-label="Page suivante"
            >
              <span className="sm:hidden font-semibold">Suivant</span>
              <ChevronRight className="w-4 h-4 ml-1 sm:ml-0" />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

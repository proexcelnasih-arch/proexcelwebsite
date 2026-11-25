"use client"

import { Search } from "lucide-react"
import { cn } from "@/lib/utils"

interface ToolbarProps {
  search?: string
  onSearchChange?: (val: string) => void
  searchPlaceholder?: string
  filterSlot?: React.ReactNode
  actionSlot?: React.ReactNode
  className?: string
}

export function Toolbar({
  search,
  onSearchChange,
  searchPlaceholder = "Rechercher…",
  filterSlot,
  actionSlot,
  className,
}: ToolbarProps) {
  return (
    <div
      className={cn(
        "flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-4 bg-white rounded-[20px] border border-[#E9EDF3] shadow-[0_1px_2px_rgba(15,23,42,0.04),0_12px_32px_-16px_rgba(15,23,42,0.08)] mb-4",
        className
      )}
    >
      <div className="flex items-center gap-3 flex-1 min-w-0">
        {onSearchChange !== undefined && (
          <div className="relative flex-1 max-w-md">
            <Search
              className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={1.75}
            />
            <input
              type="text"
              value={search ?? ""}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full h-11 sm:h-10 pl-10 pr-4 rounded-[12px] bg-[#F3F5F9] border border-[#E9EDF3] text-base sm:text-xs text-[#0F172A] placeholder:text-[#64748B] outline-none focus:bg-white focus:border-[#0B2A5B] focus:ring-2 focus:ring-[#0B2A5B]/10 transition-all"
            />
          </div>
        )}

        {filterSlot && <div className="shrink-0">{filterSlot}</div>}
      </div>

      {actionSlot && (
        <div className="flex items-center gap-2 shrink-0 justify-end">
          {actionSlot}
        </div>
      )}
    </div>
  )
}


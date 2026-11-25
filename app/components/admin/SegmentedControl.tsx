"use client"

import { cn } from "@/lib/utils"

export interface SegmentedOption {
  id: string
  label: string
  count?: number
}

interface SegmentedControlProps {
  options: SegmentedOption[]
  value: string
  onChange: (value: string) => void
  size?: "sm" | "md"
  className?: string
}

export function SegmentedControl({
  options,
  value,
  onChange,
  size = "md",
  className,
}: SegmentedControlProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center p-1 rounded-xl bg-slate-100/90 border border-[#E9EDF3] gap-1",
        className
      )}
      role="tablist"
    >
      {options.map((opt) => {
        const isSelected = value === opt.id
        return (
          <button
            key={opt.id}
            type="button"
            role="tab"
            aria-selected={isSelected}
            onClick={() => onChange(opt.id)}
            className={cn(
              "flex items-center gap-1.5 rounded-lg font-semibold transition-all duration-150 cursor-pointer select-none",
              size === "sm" ? "px-2.5 py-1 text-xs" : "px-3.5 py-1.5 text-xs",
              isSelected
                ? "bg-[#0B2A5B] text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 hover:bg-white/60"
            )}
          >
            <span>{opt.label}</span>
            {opt.count !== undefined && (
              <span
                className={cn(
                  "text-[10px] px-1.5 py-0.2 rounded-full font-bold",
                  isSelected
                    ? "bg-white/20 text-white"
                    : "bg-slate-200 text-slate-700"
                )}
              >
                {opt.count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}


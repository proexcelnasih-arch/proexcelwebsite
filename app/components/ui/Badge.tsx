"use client"

import { cn } from "@/lib/utils"
import React from "react"

// ── Badge ─────────────────────────────────────────────────────
type BadgeVariant = "new" | "sale" | "bestseller" | "featured" | "outofstock" | "default" | "accent" | "info"

interface BadgeProps {
  variant?: BadgeVariant
  className?: string
  children: React.ReactNode
}

const badgeVariantStyles: Record<BadgeVariant, string> = {
  new: "bg-[#EEF3FB] text-[#0B2A5B] font-bold border border-[#E2E8F0]",
  sale: "bg-[#DC2626] text-white font-bold",
  info: "bg-[#EEF3FB] text-[#0B2A5B] font-semibold border border-[#E2E8F0]",
  bestseller: "bg-[#0B2A5B] text-white font-bold",
  featured: "bg-emerald-600 text-white font-bold",
  outofstock: "bg-slate-200 text-slate-700",
  default: "bg-[#F6F8FC] text-[#475569] border border-[#E2E8F0]",
  accent: "bg-[#0B2A5B] text-white font-bold",
}

function Badge({ variant = "default", className, children }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2 py-0.5 text-[11px] font-semibold tracking-wide uppercase rounded-[var(--radius-sm)]",
        badgeVariantStyles[variant],
        className
      )}
    >
      {children}
    </span>
  )
}

// ── Status Badge ──────────────────────────────────────────────
interface StatusBadgeProps {
  status: string
  className?: string
}

const statusStyles: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800",
  confirmed: "bg-blue-100 text-blue-800",
  preparing: "bg-purple-100 text-purple-800",
  shipped: "bg-indigo-100 text-indigo-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
  paid: "bg-green-100 text-green-800",
  refunded: "bg-orange-100 text-orange-800",
  active: "bg-green-100 text-green-800",
  inactive: "bg-gray-100 text-gray-600",
  instock: "bg-green-100 text-green-800",
  lowstock: "bg-amber-100 text-amber-800",
  outofstock: "bg-red-100 text-red-800",
}

function StatusBadge({ status, className }: StatusBadgeProps) {
  const key = status.toLowerCase().replace(/\s+/g, "")
  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 text-xs font-medium rounded-full capitalize",
        statusStyles[key] ?? "bg-gray-100 text-gray-600",
        className
      )}
    >
      {status}
    </span>
  )
}

export { Badge, StatusBadge }
export type { BadgeProps, BadgeVariant }

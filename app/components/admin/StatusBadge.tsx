import { cn } from "@/lib/utils"

export type StatusType =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "in_stock"
  | "low_stock"
  | "out_of_stock"
  | "active"
  | "inactive"
  | "approved"
  | "rejected"

interface StatusBadgeProps {
  status: StatusType | string
  label?: string
  className?: string
  variant?: "dot" | "pill"
}

const STATUS_CONFIG: Record<
  string,
  { label: string; bg: string; text: string; dot: string; border: string }
> = {
  // Orders
  pending: {
    label: "En attente",
    bg: "bg-[#FFF7E6]",
    text: "text-[#D97706]",
    border: "border-[#D97706]/30",
    dot: "bg-[#D97706]",
  },
  confirmed: {
    label: "Confirmée",
    bg: "bg-[#EFF6FF]",
    text: "text-[#2563EB]",
    border: "border-[#2563EB]/30",
    dot: "bg-[#2563EB]",
  },
  processing: {
    label: "En préparation",
    bg: "bg-[#EFF6FF]",
    text: "text-[#2563EB]",
    border: "border-[#2563EB]/30",
    dot: "bg-[#2563EB]",
  },
  shipped: {
    label: "Expédiée",
    bg: "bg-[#EFF6FF]",
    text: "text-[#2563EB]",
    border: "border-[#2563EB]/30",
    dot: "bg-[#2563EB]",
  },
  delivered: {
    label: "Livrée",
    bg: "bg-[#ECFDF3]",
    text: "text-[#16A34A]",
    border: "border-[#16A34A]/30",
    dot: "bg-[#16A34A]",
  },
  cancelled: {
    label: "Annulée",
    bg: "bg-[#FEF2F2]",
    text: "text-[#DC2626]",
    border: "border-[#DC2626]/30",
    dot: "bg-[#DC2626]",
  },

  // Inventory
  in_stock: {
    label: "En stock",
    bg: "bg-[#ECFDF3]",
    text: "text-[#16A34A]",
    border: "border-[#16A34A]/30",
    dot: "bg-[#16A34A]",
  },
  low_stock: {
    label: "Stock faible",
    bg: "bg-[#FFF7E6]",
    text: "text-[#D97706]",
    border: "border-[#D97706]/30",
    dot: "bg-[#D97706]",
  },
  out_of_stock: {
    label: "Rupture",
    bg: "bg-[#FEF2F2]",
    text: "text-[#DC2626]",
    border: "border-[#DC2626]/30",
    dot: "bg-[#DC2626]",
  },

  // Generic / Moderation
  active: {
    label: "Actif",
    bg: "bg-[#ECFDF3]",
    text: "text-[#16A34A]",
    border: "border-[#16A34A]/30",
    dot: "bg-[#16A34A]",
  },
  inactive: {
    label: "Inactif",
    bg: "bg-[#F1F5F9]",
    text: "text-[#64748B]",
    border: "border-[#E9EDF3]",
    dot: "bg-[#94A3B8]",
  },
  approved: {
    label: "Approuvé",
    bg: "bg-[#ECFDF3]",
    text: "text-[#16A34A]",
    border: "border-[#16A34A]/30",
    dot: "bg-[#16A34A]",
  },
  rejected: {
    label: "Rejeté",
    bg: "bg-[#FEF2F2]",
    text: "text-[#DC2626]",
    border: "border-[#DC2626]/30",
    dot: "bg-[#DC2626]",
  },
}

export function StatusBadge({ status, label, className, variant = "pill" }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status.toLowerCase()] ?? {
    label: status,
    bg: "bg-[#F1F5F9]",
    text: "text-[#0F172A]",
    border: "border-[#E9EDF3]",
    dot: "bg-[#64748B]",
  }

  if (variant === "dot") {
    return (
      <span className={cn("inline-flex items-center gap-1.5 text-xs font-medium", config.text, className)}>
        <span className={cn("w-1.5 h-1.5 rounded-full shrink-0", config.dot)} aria-hidden="true" />
        <span>{label ?? config.label}</span>
      </span>
    )
  }

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border tracking-tight transition-colors",
        config.bg,
        config.text,
        config.border,
        className
      )}
    >
      <span className={cn("w-1.5 h-1.5 rounded-full shrink-0", config.dot)} aria-hidden="true" />
      <span>{label ?? config.label}</span>
    </span>
  )
}

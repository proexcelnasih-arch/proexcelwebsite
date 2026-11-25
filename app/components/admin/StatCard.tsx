import { TrendingUp, TrendingDown, LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

interface StatCardProps {
  title: string
  value: string | number
  change?: number // Percentage change. If undefined or null, delta pill is omitted
  showChange?: boolean
  period?: string // e.g. "vs mois dernier"
  icon: LucideIcon
  subtitle?: string
  className?: string
}

export function StatCard({
  title,
  value,
  change,
  showChange = true,
  period = "vs mois dernier",
  icon: Icon,
  subtitle,
  className,
}: StatCardProps) {
  // Delta pill shown ONLY if computable (not null / undefined)
  const hasValidTrend = change !== undefined && change !== null && showChange
  const isPositive = hasValidTrend ? change >= 0 : false

  return (
    <div
      className={cn(
        "bg-white border border-[#E9EDF3] rounded-[20px] p-4 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_12px_32px_-16px_rgba(15,23,42,0.10)] hover:shadow-md transition-all duration-200 flex flex-col justify-between group",
        className
      )}
    >
      {/* Top Row: Icon inside soft navy tile & Delta Pill */}
      <div className="flex items-center justify-between mb-4">
        <div className="w-11 h-11 rounded-[12px] bg-[#EEF3FB] text-[#0B2A5B] flex items-center justify-center shrink-0 group-hover:bg-[#0B2A5B] group-hover:text-white transition-colors duration-200 shadow-2xs">
          <Icon className="w-5 h-5" strokeWidth={1.75} />
        </div>

        {/* Delta pill vs previous period ONLY if data exists */}
        {hasValidTrend && (
          <div
            className={cn(
              "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold tracking-tight",
              isPositive
                ? "bg-[#ECFDF3] text-[#16A34A] border border-[#16A34A]/20"
                : "bg-[#FEF2F2] text-[#DC2626] border border-[#DC2626]/20"
            )}
          >
            {isPositive ? (
              <TrendingUp className="w-3.5 h-3.5" strokeWidth={2} />
            ) : (
              <TrendingDown className="w-3.5 h-3.5" strokeWidth={2} />
            )}
            <span>
              {isPositive ? `+${change.toFixed(1)}%` : `${change.toFixed(1)}%`}
            </span>
          </div>
        )}
      </div>

      {/* Main Metric Value: 28-32px Bold Tabular */}
      <div>
        <p className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] tabular-nums leading-none mb-1.5">
          {value}
        </p>

        {/* Label: 13px muted */}
        <p className="text-[13px] text-[#64748B] font-medium leading-tight">
          {title}
        </p>

        {subtitle ? (
          <p className="text-[11px] text-[#64748B]/80 mt-1 leading-snug">{subtitle}</p>
        ) : hasValidTrend && period ? (
          <p className="text-[11px] text-[#64748B]/80 mt-1 leading-snug">{period}</p>
        ) : null}
      </div>
    </div>
  )
}

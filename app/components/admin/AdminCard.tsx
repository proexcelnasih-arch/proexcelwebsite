import React from "react"
import { cn } from "@/lib/utils"

interface AdminCardProps {
  title?: string
  subtitle?: string
  action?: React.ReactNode
  children: React.ReactNode
  className?: string
  headerClassName?: string
  noPadding?: boolean
}

export function AdminCard({
  title,
  subtitle,
  action,
  children,
  className,
  headerClassName,
  noPadding = false,
}: AdminCardProps) {
  const hasHeader = Boolean(title || subtitle || action)

  return (
    <div
      className={cn(
        "bg-white rounded-[20px] border border-[#E9EDF3] shadow-[0_1px_2px_rgba(15,23,42,0.04),0_12px_32px_-16px_rgba(15,23,42,0.10)] flex flex-col overflow-hidden transition-all duration-200",
        className
      )}
    >
      {hasHeader && (
        <div
          className={cn(
            "flex items-center justify-between gap-3 px-4 py-4 sm:px-6 sm:py-4.5 border-b border-[#E9EDF3] bg-white",
            headerClassName
          )}
        >
          <div className="min-w-0">
            {title && (
              <h3 className="font-bold text-[17px] text-[#0F172A] tracking-tight truncate">
                {title}
              </h3>
            )}
            {subtitle && (
              <p className="text-[12px] sm:text-[13px] text-[#64748B] mt-0.5 truncate">
                {subtitle}
              </p>
            )}
          </div>

          {action && <div className="shrink-0 flex items-center">{action}</div>}
        </div>
      )}

      <div className={cn(!noPadding && "p-4 sm:p-6", "flex-1")}>
        {children}
      </div>
    </div>
  )
}

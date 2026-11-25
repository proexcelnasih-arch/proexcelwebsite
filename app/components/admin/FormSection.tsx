"use client"

import { cn } from "@/lib/utils"

interface FormSectionProps {
  title: string
  description?: string
  children: React.ReactNode
  className?: string
  cardClassName?: string
}

export function FormSection({
  title,
  description,
  children,
  className,
  cardClassName,
}: FormSectionProps) {
  return (
    <div className={cn("space-y-4", className)}>
      <div>
        <h3 className="text-sm sm:text-base font-bold text-slate-900 tracking-tight">
          {title}
        </h3>
        {description && (
          <p className="text-xs text-slate-500 mt-0.5">{description}</p>
        )}
      </div>

      <div
        className={cn(
          "bg-white rounded-[20px] border border-[#E9EDF3] p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_12px_32px_-16px_rgba(15,23,42,0.08)]",
          cardClassName
        )}
      >
        {children}
      </div>
    </div>
  )
}


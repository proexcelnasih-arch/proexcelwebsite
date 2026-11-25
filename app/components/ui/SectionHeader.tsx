import Link from "next/link"
import { ArrowRight } from "lucide-react"

export interface SectionHeaderProps {
  id?: string
  eyebrow?: string
  title: string
  subtitle?: string
  href?: string
  linkLabel?: string
  className?: string
}

export function SectionHeader({
  id,
  eyebrow,
  title,
  subtitle,
  href,
  linkLabel = "Voir tout",
  className = "",
}: SectionHeaderProps) {
  return (
    <div className={`flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6 sm:mb-8 ${className}`}>
      <div>
        {eyebrow && (
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#0B2A5B] mb-1.5">
            {eyebrow}
          </p>
        )}
        <h2 id={id} className="text-2xl sm:text-3xl font-display font-bold text-[#0F172A] tracking-tight">
          {title}
        </h2>
        {subtitle && (
          <p className="text-xs sm:text-sm text-[#475569] mt-1 max-w-xl">
            {subtitle}
          </p>
        )}
      </div>
      {href && (
        <Link
          href={href}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#DC2626] hover:text-[#B91C1C] hover:gap-2 transition-all shrink-0"
        >
          <span>{linkLabel}</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      )}
    </div>
  )
}

export default SectionHeader


"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { NAV_CATEGORIES } from "@/lib/navigation"

// ── Category Navigation Bar (Desktop single-line, evenly spaced) ────
export function CategoryNav() {
  const pathname = usePathname()

  const links = [
    { href: "/", label: "Accueil" },
    { href: "/boutique", label: "Boutique" },
    { href: "/category/livres-scolaires", label: "Livres Scolaires" },
    { href: "/category/papeterie", label: "Papeterie" },
    { href: "/category/fournitures-scolaires", label: "Fournitures" },
    { href: "/category/bureau", label: "Bureau" },
    { href: "/meilleures-offres", label: "Promotions", isPromo: true },
  ]

  return (
    <nav
      className="bg-white border-b border-[#E2E8F0] hidden lg:block sticky top-[var(--height-navbar)] z-[calc(var(--z-navbar)-1)] shadow-2xs"
      aria-label="Navigation secondaire"
    >
      <div className="container-site h-12">
        <div className="flex items-center justify-between gap-4 xl:gap-8 h-full overflow-x-auto whitespace-nowrap scrollbar-none">
          {/* Nav Links: All on ONE line, whitespace-nowrap, evenly spaced */}
          <div className="flex items-center justify-between w-full py-1">
            {links.map((link) => {
              const isActive = pathname === link.href
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "px-3 py-1 text-sm font-medium tracking-tight whitespace-nowrap transition-all relative",
                    link.isPromo
                      ? "text-[#DC2626] font-bold hover:text-[#B91C1C]"
                      : isActive
                      ? "text-[#0B2A5B] font-bold border-b-2 border-[#DC2626] pb-0.5"
                      : "text-[#0B2A5B]/85 hover:text-[#0B2A5B]"
                  )}
                >
                  {link.label}
                </Link>
              )
            })}
          </div>
        </div>
      </div>
    </nav>
  )
}

// ── Mobile Category Strip (horizontal scroll) ─────────────────
export function MobileCategoryStrip() {
  const pathname = usePathname()

  return (
    <nav
      className="lg:hidden bg-white border-b border-[var(--color-border)]"
      aria-label="Catégories"
    >
      <div className="scroll-x px-4 py-2.5 flex gap-2">
        {NAV_CATEGORIES.map((cat) => {
          const isActive =
            pathname === `/category/${cat.slug}` ||
            pathname.startsWith(`/category/${cat.slug}/`)
          return (
            <Link
              key={cat.id}
              href={`/category/${cat.slug}`}
              className={cn(
                "flex-shrink-0 px-3.5 py-1.5 text-xs font-semibold rounded-full border transition-all whitespace-nowrap",
                isActive
                  ? "bg-[#DC2626] text-white border-[#DC2626]"
                  : "bg-white text-slate-700 border-slate-200 hover:border-[#DC2626] hover:text-[#DC2626]"
              )}
            >
              {cat.name}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}

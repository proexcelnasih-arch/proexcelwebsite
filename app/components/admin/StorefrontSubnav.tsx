"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  Sparkles,
  Sliders,
  Layers,
  Package,
  Award,
  ShieldCheck,
  MessageCircle,
  FileText,
  HelpCircle,
  Star,
  LayoutGrid,
} from "lucide-react"

const NAV_ITEMS = [
  { label: "Vue d'ensemble", href: "/admin/storefront", icon: LayoutGrid },
  { label: "Carrousel", href: "/admin/storefront/hero-slides", icon: Sparkles },
  { label: "Pavés promo", href: "/admin/storefront/promo-tiles", icon: Sliders },
  { label: "Rayons", href: "/admin/storefront/featured-categories", icon: Layers },
  { label: "Produits vedettes", href: "/admin/storefront/featured-products", icon: Package },
  { label: "Marques", href: "/admin/storefront/brands", icon: Award },
  { label: "Avantages", href: "/admin/storefront/benefits", icon: ShieldCheck },
  { label: "WhatsApp", href: "/admin/storefront/whatsapp-banner", icon: MessageCircle },
  { label: "Pied de page", href: "/admin/storefront/footer", icon: Layers },
  { label: "Pages", href: "/admin/pages", icon: FileText },
  { label: "FAQ", href: "/admin/faq", icon: HelpCircle },
  { label: "Avis", href: "/admin/reviews", icon: Star },
]

export function StorefrontSubnav() {
  const pathname = usePathname()

  return (
    <div className="w-full border-b border-[#E9EDF3] bg-white -mt-2 mb-6">
      <div className="flex items-center gap-1 overflow-x-auto py-2.5 px-1 scrollbar-thin">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href
          const Icon = item.icon
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all duration-150 shrink-0 min-h-[36px]",
                isActive
                  ? "bg-[#0B2A5B] text-white shadow-2xs font-semibold"
                  : "text-[#64748B] hover:text-[#0F172A] hover:bg-[#F3F5F9]"
              )}
            >
              <Icon className="w-3.5 h-3.5" strokeWidth={isActive ? 2 : 1.75} />
              <span>{item.label}</span>
            </Link>
          )
        })}
      </div>
    </div>
  )
}

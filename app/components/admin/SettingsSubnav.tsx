"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  LayoutGrid,
  Store,
  Truck,
  ShoppingBag,
  Share2,
  Palette,
  Activity,
} from "lucide-react"

const SETTINGS_ITEMS = [
  { label: "Vue d'ensemble", href: "/admin/settings", icon: LayoutGrid },
  { label: "Boutique", href: "/admin/settings/store", icon: Store },
  { label: "Livraison & Retours", href: "/admin/settings/delivery", icon: Truck },
  { label: "Commandes", href: "/admin/settings/orders", icon: ShoppingBag },
  { label: "Réseaux sociaux", href: "/admin/settings/social", icon: Share2 },
  { label: "Apparence", href: "/admin/settings/appearance", icon: Palette },
  { label: "Diagnostic système", href: "/admin/settings/system", icon: Activity },
]

export function SettingsSubnav() {
  const pathname = usePathname()

  return (
    <div className="w-full border-b border-[#E9EDF3] bg-white -mt-2 mb-6">
      <div className="flex items-center gap-1 overflow-x-auto py-2.5 px-1 scrollbar-thin">
        {SETTINGS_ITEMS.map((item) => {
          const isActive = pathname === item.href || (item.href === "/admin/settings/appearance" && pathname === "/admin/settings/apparence")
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

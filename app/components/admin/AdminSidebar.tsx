"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import Image from "next/image"
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Layers,
  Boxes,
  Users,
  Tag,
  Palette,
  Settings,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  LogOut,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { createClient } from "@/lib/supabase/client"

interface AdminSidebarProps {
  collapsed?: boolean
  onToggleCollapse?: () => void
  onCloseMobile?: () => void
  logoUrl?: string | null
}

export function AdminSidebar({
  collapsed = false,
  onToggleCollapse,
  onCloseMobile,
  logoUrl,
}: AdminSidebarProps) {
  const pathname = usePathname()
  const [pendingOrdersCount, setPendingOrdersCount] = useState<number>(0)
  const [userName, setUserName] = useState("Admin")

  // Load real pending orders count and admin identity
  useEffect(() => {
    try {
      const supabase = createClient()
      supabase
        .from("orders")
        .select("id", { count: "exact", head: true })
        .eq("status", "pending")
        .then(({ count }) => {
          if (typeof count === "number") {
            setPendingOrdersCount(count)
          }
        })

      supabase.auth.getUser().then(({ data }) => {
        if (data?.user) {
          setUserName(
            data.user.user_metadata?.first_name ||
              data.user.user_metadata?.full_name?.split(" ")[0] ||
              data.user.email?.split("@")[0] ||
              "Admin"
          )
        }
      })
    } catch {
      // ignore
    }
  }, [])

  async function handleLogout() {
    try {
      document.cookie = "proexcel_admin_session=; path=/; max-age=0;"
      const supabase = createClient()
      await supabase.auth.signOut()
    } catch {
      // ignore
    }
    window.location.href = "/login"
  }

  // Active status detection
  function isItemActive(href: string) {
    if (href === "/admin") return pathname === "/admin"
    if (href === "/admin/orders") return pathname.startsWith("/admin/orders")
    if (href === "/admin/products") return pathname.startsWith("/admin/products")
    if (href === "/admin/categories") return pathname.startsWith("/admin/categories")
    if (href === "/admin/inventory") return pathname.startsWith("/admin/inventory")
    if (href === "/admin/customers") return pathname.startsWith("/admin/customers")
    if (href === "/admin/coupons") return pathname.startsWith("/admin/coupons")
    if (href === "/admin/storefront") {
      return (
        pathname.startsWith("/admin/storefront") ||
        pathname.startsWith("/admin/pages") ||
        pathname.startsWith("/admin/faq") ||
        pathname.startsWith("/admin/reviews") ||
        pathname.startsWith("/admin/brands")
      )
    }
    if (href === "/admin/settings") return pathname.startsWith("/admin/settings")
    return pathname === href
  }

  const MAIN_ITEMS = [
    { label: "Vue d'ensemble", href: "/admin", icon: LayoutDashboard },
    {
      label: "Commandes",
      href: "/admin/orders",
      icon: ShoppingCart,
      badge: pendingOrdersCount > 0 ? pendingOrdersCount : undefined,
    },
    { label: "Produits", href: "/admin/products", icon: Package },
    { label: "Catégories", href: "/admin/categories", icon: Layers },
    { label: "Stock et inventaire", href: "/admin/inventory", icon: Boxes },
    { label: "Clients", href: "/admin/customers", icon: Users },
    { label: "Marketing et coupons", href: "/admin/coupons", icon: Tag },
  ]

  const STOREFRONT_ITEMS = [
    { label: "Vitrine et CMS", href: "/admin/storefront", icon: Palette },
  ]

  const SETTINGS_ITEMS = [
    { label: "Paramètres", href: "/admin/settings", icon: Settings },
  ]

  return (
    <aside
      className={cn(
        "bg-white border-r border-[#E9EDF3] flex flex-col h-screen sticky top-0 transition-all duration-200 z-30 select-none",
        collapsed ? "w-[88px]" : "w-[280px]"
      )}
      aria-label="Barre latérale d'administration"
    >
      {/* ── Brand Header (72px high) ─────────────────────────── */}
      <div className="h-[72px] border-b border-[#E9EDF3] flex items-center justify-between px-5 shrink-0 bg-white">
        <Link
          href="/admin"
          className="flex items-center gap-3 overflow-hidden group min-w-0"
          aria-label="ProExcel Accueil Administration"
        >
          <div className="w-10 h-10 rounded-[12px] bg-white border border-[#E9EDF3] p-1.5 flex items-center justify-center shrink-0 shadow-2xs group-hover:border-[#0B2A5B]/30 transition-all">
            <Image
              src={logoUrl || "/logo.png"}
              alt="ProExcel Logo"
              width={32}
              height={32}
              className="w-7 h-7 object-contain"
              priority
            />
          </div>

          {!collapsed && (
            <div className="flex flex-col min-w-0">
              <div className="flex items-center">
                <span className="font-extrabold text-[17px] text-[#0F172A] tracking-tight leading-none truncate">
                  ProExcel
                </span>
                <span className="text-[#DC2626] font-extrabold text-[17px] leading-none">.</span>
              </div>
              <span className="text-[11px] font-semibold text-[#64748B] mt-1 leading-none">
                Espace Admin
              </span>
            </div>
          )}
        </Link>

        {onToggleCollapse && (
          <button
            type="button"
            onClick={onToggleCollapse}
            className="hidden lg:flex w-8 h-8 rounded-[10px] border border-[#E9EDF3] bg-white items-center justify-center text-[#64748B] hover:text-[#0F172A] hover:bg-[#EEF3FB] transition-colors cursor-pointer"
            aria-label={collapsed ? "Agrandir le menu (280px)" : "Réduire en mode rail (88px)"}
            title={collapsed ? "Agrandir le menu" : "Réduire le menu"}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        )}
      </div>

      {/* ── Navigation Groups ────────────────────────────────── */}
      <nav className="flex-1 overflow-y-auto overflow-x-hidden p-3 space-y-6 scrollbar-thin">
        {/* GROUP 1: GESTION & CATALOGUE */}
        <div>
          {!collapsed && (
            <p className="px-3 text-[11.5px] font-bold uppercase tracking-[0.08em] text-[#64748B] mb-2">
              Gestion
            </p>
          )}

          <div className="space-y-1">
            {MAIN_ITEMS.map((item) => {
              const active = isItemActive(item.href)
              const Icon = item.icon
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onCloseMobile}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "group relative flex items-center h-[50px] min-h-[48px] rounded-[14px] transition-all duration-150 focus-visible:ring-2 focus-visible:ring-[#0B2A5B] focus-visible:outline-none",
                    collapsed ? "justify-center px-0" : "px-3.5 gap-3.5",
                    active
                      ? "bg-[#0B2A5B] text-white shadow-sm font-semibold"
                      : "text-[#0F172A] hover:bg-[#EEF3FB] hover:text-[#0B2A5B] font-medium"
                  )}
                  title={collapsed ? item.label : undefined}
                >
                  <Icon
                    className={cn(
                      "w-[22px] h-[22px] shrink-0 transition-colors",
                      active ? "text-white" : "text-[#64748B] group-hover:text-[#0B2A5B]"
                    )}
                    strokeWidth={active ? 2 : 1.75}
                  />

                  {!collapsed && (
                    <span className="text-[15px] truncate flex-1">
                      {item.label}
                    </span>
                  )}

                  {!collapsed && item.badge !== undefined && (
                    <span
                      className={cn(
                        "h-[22px] min-w-[22px] px-2 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 shadow-2xs",
                        active ? "bg-white text-[#DC2626]" : "bg-[#DC2626] text-white"
                      )}
                    >
                      {item.badge}
                    </span>
                  )}
                </Link>
              )
            })}
          </div>
        </div>

        {/* GROUP 2: BOUTIQUE EN LIGNE */}
        <div>
          {!collapsed && (
            <p className="px-3 text-[11.5px] font-bold uppercase tracking-[0.08em] text-[#64748B] mb-2">
              Boutique en ligne
            </p>
          )}

          <div className="space-y-1">
            {STOREFRONT_ITEMS.map((item) => {
              const active = isItemActive(item.href)
              const Icon = item.icon
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onCloseMobile}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "group relative flex items-center h-[50px] min-h-[48px] rounded-[14px] transition-all duration-150 focus-visible:ring-2 focus-visible:ring-[#0B2A5B] focus-visible:outline-none",
                    collapsed ? "justify-center px-0" : "px-3.5 gap-3.5",
                    active
                      ? "bg-[#0B2A5B] text-white shadow-sm font-semibold"
                      : "text-[#0F172A] hover:bg-[#EEF3FB] hover:text-[#0B2A5B] font-medium"
                  )}
                  title={collapsed ? item.label : undefined}
                >
                  <Icon
                    className={cn(
                      "w-[22px] h-[22px] shrink-0 transition-colors",
                      active ? "text-white" : "text-[#64748B] group-hover:text-[#0B2A5B]"
                    )}
                    strokeWidth={active ? 2 : 1.75}
                  />

                  {!collapsed && (
                    <span className="text-[15px] truncate flex-1">
                      {item.label}
                    </span>
                  )}
                </Link>
              )
            })}

            {/* Voir la boutique (External Link) */}
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                "group relative flex items-center h-[50px] min-h-[48px] rounded-[14px] transition-all duration-150 focus-visible:ring-2 focus-visible:ring-[#0B2A5B] focus-visible:outline-none text-[#0F172A] hover:bg-[#EEF3FB] hover:text-[#0B2A5B] font-medium",
                collapsed ? "justify-center px-0" : "px-3.5 gap-3.5"
              )}
              title={collapsed ? "Voir la boutique" : undefined}
            >
              <ExternalLink
                className="w-[22px] h-[22px] shrink-0 text-[#64748B] group-hover:text-[#0B2A5B] transition-colors"
                strokeWidth={1.75}
              />
              {!collapsed && (
                <div className="flex items-center justify-between flex-1 min-w-0">
                  <span className="text-[15px] truncate">Voir la boutique</span>
                  <span className="text-xs text-[#64748B]">↗</span>
                </div>
              )}
            </Link>
          </div>
        </div>

        {/* GROUP 3: CONFIGURATION */}
        <div>
          {!collapsed && (
            <p className="px-3 text-[11.5px] font-bold uppercase tracking-[0.08em] text-[#64748B] mb-2">
              Configuration
            </p>
          )}

          <div className="space-y-1">
            {SETTINGS_ITEMS.map((item) => {
              const active = isItemActive(item.href)
              const Icon = item.icon
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onCloseMobile}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "group relative flex items-center h-[50px] min-h-[48px] rounded-[14px] transition-all duration-150 focus-visible:ring-2 focus-visible:ring-[#0B2A5B] focus-visible:outline-none",
                    collapsed ? "justify-center px-0" : "px-3.5 gap-3.5",
                    active
                      ? "bg-[#0B2A5B] text-white shadow-sm font-semibold"
                      : "text-[#0F172A] hover:bg-[#EEF3FB] hover:text-[#0B2A5B] font-medium"
                  )}
                  title={collapsed ? item.label : undefined}
                >
                  <Icon
                    className={cn(
                      "w-[22px] h-[22px] shrink-0 transition-colors",
                      active ? "text-white" : "text-[#64748B] group-hover:text-[#0B2A5B]"
                    )}
                    strokeWidth={active ? 2 : 1.75}
                  />

                  {!collapsed && (
                    <span className="text-[15px] truncate flex-1">
                      {item.label}
                    </span>
                  )}
                </Link>
              )
            })}
          </div>
        </div>
      </nav>

      {/* ── Bottom Profile Card & Logout ─────────────────────── */}
      <div className="p-3 border-t border-[#E9EDF3] bg-white shrink-0">
        {!collapsed ? (
          <div className="flex items-center justify-between p-2 rounded-[14px] bg-[#F3F5F9] border border-[#E9EDF3]">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-full bg-[#0B2A5B] text-white text-xs font-bold flex items-center justify-center shrink-0 shadow-2xs">
                {userName.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="text-[13px] font-bold text-[#0F172A] truncate leading-tight">
                  {userName}
                </p>
                <p className="text-[11px] font-medium text-[#64748B] truncate leading-tight mt-0.5">
                  Administrateur
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="p-2 rounded-[10px] text-[#64748B] hover:text-[#DC2626] hover:bg-[#FEF2F2] transition-colors cursor-pointer shrink-0"
              title="Se déconnecter"
              aria-label="Se déconnecter de l'administration"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <div
              className="w-10 h-10 rounded-full bg-[#0B2A5B] text-white text-xs font-bold flex items-center justify-center shadow-2xs cursor-default"
              title={`${userName} (Administrateur)`}
            >
              {userName.charAt(0).toUpperCase()}
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="w-10 h-10 rounded-[10px] text-[#64748B] hover:text-[#DC2626] hover:bg-[#FEF2F2] flex items-center justify-center transition-colors cursor-pointer"
              title="Se déconnecter"
              aria-label="Se déconnecter"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </aside>
  )
}

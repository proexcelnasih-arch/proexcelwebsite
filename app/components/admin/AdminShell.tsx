"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Users,
  Menu,
  Plus,
  X,
  Boxes,
  Layers,
  Tag,
  Palette,
  FileText,
  HelpCircle,
  Settings,
  Activity,
  LogOut,
  ExternalLink,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { createClient } from "@/lib/supabase/client"
import { AdminSidebar } from "@/components/admin/AdminSidebar"
import { AdminTopbar } from "@/components/admin/AdminTopbar"

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  // Collapsed rail mode state for desktop
  const [collapsed, setCollapsed] = useState(false)
  // Mobile bottom sheet menu state
  const [menuSheetOpen, setMenuSheetOpen] = useState(false)
  const [pendingOrdersCount, setPendingOrdersCount] = useState<number>(0)
  const [userName, setUserName] = useState("Admin")

  // Load collapse state and user details
  useEffect(() => {
    try {
      const saved = localStorage.getItem("proexcel_admin_sidebar_collapsed")
      if (saved === "true") setCollapsed(true)

      const supabase = createClient()
      supabase
        .from("orders")
        .select("id", { count: "exact", head: true })
        .eq("status", "pending")
        .then(({ count }) => {
          if (typeof count === "number") setPendingOrdersCount(count)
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

  // Auto-close menu sheet when route changes
  useEffect(() => {
    setMenuSheetOpen(false)
  }, [pathname])

  // Prevent background scroll when menu sheet is open
  useEffect(() => {
    if (menuSheetOpen) {
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = ""
    }
    return () => {
      document.body.style.overflow = ""
    }
  }, [menuSheetOpen])

  function handleToggleCollapse() {
    setCollapsed((prev) => {
      const next = !prev
      try {
        localStorage.setItem("proexcel_admin_sidebar_collapsed", String(next))
      } catch {}
      return next
    })
  }

  async function handleLogout() {
    try {
      document.cookie = "proexcel_admin_session=; path=/; max-age=0;"
      const supabase = createClient()
      await supabase.auth.signOut()
    } catch {}
    window.location.href = "/login"
  }

  const isHome = pathname === "/admin" || pathname.endsWith("/dashboard-preview")
  const isOrders = pathname.startsWith("/admin/orders")
  const isProducts = pathname.startsWith("/admin/products")
  const isCustomers = pathname.startsWith("/admin/customers")

  return (
    <div className="min-h-dvh bg-[#F3F5F9] text-[#0F172A] flex flex-col lg:flex-row antialiased relative selection:bg-[#0B2A5B]/10 selection:text-[#0B2A5B]">
      {/* ── Subtle navy radial gradient in page corner ─────────── */}
      <div
        className="fixed inset-0 pointer-events-none z-0 opacity-60"
        style={{
          background:
            "radial-gradient(circle 800px at 100% -10%, rgba(11, 42, 91, 0.04) 0%, transparent 70%)",
        }}
        aria-hidden="true"
      />

      {/* ── Desktop Sidebar (>= 1024px) ───────────────────────── */}
      <div className="hidden lg:block shrink-0 relative z-30">
        <AdminSidebar
          collapsed={collapsed}
          onToggleCollapse={handleToggleCollapse}
        />
      </div>

      {/* ── Main Content Area ─────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0 relative z-10 pb-24 md:pb-8">
        <AdminTopbar />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1520px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* ── Mobile Floating Action Button (FAB) on Dashboard ─── */}
      {isHome && (
        <Link
          href="/admin/products/new"
          className="md:hidden fixed bottom-20 right-4 z-30 w-14 h-14 rounded-full bg-[#0B2A5B] hover:bg-[#123B7A] active:scale-95 text-white shadow-[0_8px_20px_rgba(11,42,91,0.35)] flex items-center justify-center transition-all cursor-pointer"
          aria-label="Ajouter un nouveau produit"
          title="Nouveau produit"
        >
          <Plus className="w-6 h-6" strokeWidth={2.5} />
        </Link>
      )}

      {/* ── Mobile Bottom Tab Bar (< 768px) ────────────────────── */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/85 backdrop-blur-xl border-t border-[#E9EDF3] h-16 pb-[env(safe-area-inset-bottom)] px-1 grid grid-cols-5 items-center select-none shadow-[0_-4px_20px_rgba(15,23,42,0.06)]"
        aria-label="Navigation mobile principale"
      >
        {/* 1. Accueil */}
        <Link
          href="/admin"
          aria-current={isHome ? "page" : undefined}
          className={cn(
            "flex flex-col items-center justify-center flex-1 h-full py-1 text-center transition-colors min-w-[56px] min-h-[44px]",
            isHome ? "text-[#0B2A5B] font-bold" : "text-[#64748B] hover:text-[#0F172A]"
          )}
        >
          <div
            className={cn(
              "w-8 h-8 rounded-[10px] flex items-center justify-center transition-colors",
              isHome ? "bg-[#EEF3FB] text-[#0B2A5B]" : "text-[#64748B]"
            )}
          >
            <LayoutDashboard className="w-5 h-5" strokeWidth={1.75} />
          </div>
          <span className="text-[11px] font-medium leading-none mt-1">Accueil</span>
        </Link>

        {/* 2. Commandes */}
        <Link
          href="/admin/orders"
          aria-current={isOrders ? "page" : undefined}
          className={cn(
            "flex flex-col items-center justify-center flex-1 h-full py-1 text-center transition-colors min-w-[56px] min-h-[44px] relative",
            isOrders ? "text-[#0B2A5B] font-bold" : "text-[#64748B] hover:text-[#0F172A]"
          )}
        >
          <div
            className={cn(
              "w-8 h-8 rounded-[10px] flex items-center justify-center transition-colors relative",
              isOrders ? "bg-[#EEF3FB] text-[#0B2A5B]" : "text-[#64748B]"
            )}
          >
            <ShoppingCart className="w-5 h-5" strokeWidth={1.75} />
            {pendingOrdersCount > 0 && (
              <span className="absolute -top-1 -right-1 h-4 min-w-[16px] px-1 rounded-full bg-[#DC2626] text-white text-[9px] font-bold flex items-center justify-center">
                {pendingOrdersCount}
              </span>
            )}
          </div>
          <span className="text-[11px] font-medium leading-none mt-1">Commandes</span>
        </Link>

        {/* 3. Produits */}
        <Link
          href="/admin/products"
          aria-current={isProducts ? "page" : undefined}
          className={cn(
            "flex flex-col items-center justify-center flex-1 h-full py-1 text-center transition-colors min-w-[56px] min-h-[44px]",
            isProducts ? "text-[#0B2A5B] font-bold" : "text-[#64748B] hover:text-[#0F172A]"
          )}
        >
          <div
            className={cn(
              "w-8 h-8 rounded-[10px] flex items-center justify-center transition-colors",
              isProducts ? "bg-[#EEF3FB] text-[#0B2A5B]" : "text-[#64748B]"
            )}
          >
            <Package className="w-5 h-5" strokeWidth={1.75} />
          </div>
          <span className="text-[11px] font-medium leading-none mt-1">Produits</span>
        </Link>

        {/* 4. Clients */}
        <Link
          href="/admin/customers"
          aria-current={isCustomers ? "page" : undefined}
          className={cn(
            "flex flex-col items-center justify-center flex-1 h-full py-1 text-center transition-colors min-w-[56px] min-h-[44px]",
            isCustomers ? "text-[#0B2A5B] font-bold" : "text-[#64748B] hover:text-[#0F172A]"
          )}
        >
          <div
            className={cn(
              "w-8 h-8 rounded-[10px] flex items-center justify-center transition-colors",
              isCustomers ? "bg-[#EEF3FB] text-[#0B2A5B]" : "text-[#64748B]"
            )}
          >
            <Users className="w-5 h-5" strokeWidth={1.75} />
          </div>
          <span className="text-[11px] font-medium leading-none mt-1">Clients</span>
        </Link>

        {/* 5. Menu */}
        <button
          type="button"
          onClick={() => setMenuSheetOpen(true)}
          className={cn(
            "flex flex-col items-center justify-center flex-1 h-full py-1 text-center transition-colors min-w-[56px] min-h-[44px] cursor-pointer",
            menuSheetOpen ? "text-[#0B2A5B] font-bold" : "text-[#64748B] hover:text-[#0F172A]"
          )}
          aria-label="Ouvrir le menu complet d'administration"
        >
          <div
            className={cn(
              "w-8 h-8 rounded-[10px] flex items-center justify-center transition-colors",
              menuSheetOpen ? "bg-[#EEF3FB] text-[#0B2A5B]" : "text-[#64748B]"
            )}
          >
            <Menu className="w-5 h-5" strokeWidth={1.75} />
          </div>
          <span className="text-[11px] font-medium leading-none mt-1">Menu</span>
        </button>
      </nav>

      {/* ── Mobile Menu Bottom Sheet (< 768px) ────────────────── */}
      {menuSheetOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 flex flex-col justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Menu complet d'administration"
        >
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-[#071A3D]/40 backdrop-blur-xs animate-in fade-in duration-200"
            onClick={() => setMenuSheetOpen(false)}
            aria-hidden="true"
          />

          {/* Bottom Sheet Card */}
          <div className="relative z-10 w-full max-h-[88dvh] bg-white rounded-t-[28px] border-t border-[#E9EDF3] shadow-2xl flex flex-col animate-in slide-in-from-bottom duration-250">
            {/* Sheet Handle */}
            <div className="py-3 flex flex-col items-center justify-center shrink-0 border-b border-[#E9EDF3]/60">
              <div className="w-12 h-1.5 rounded-full bg-[#E9EDF3]" />
              <div className="w-full flex items-center justify-between px-6 mt-2">
                <span className="text-sm font-bold text-[#0F172A]">Menu d&apos;administration</span>
                <button
                  type="button"
                  onClick={() => setMenuSheetOpen(false)}
                  className="w-8 h-8 rounded-full bg-[#F3F5F9] flex items-center justify-center text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                  aria-label="Fermer le menu"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Scrollable Rows (56px high, 16px text) */}
            <div className="flex-1 overflow-y-auto p-4 space-y-1.5 pb-8 scrollbar-thin">
              {[
                { title: "Vue d'ensemble", href: "/admin", icon: LayoutDashboard },
                {
                  title: "Commandes",
                  href: "/admin/orders",
                  icon: ShoppingCart,
                  badge: pendingOrdersCount > 0 ? pendingOrdersCount : undefined,
                },
                { title: "Produits", href: "/admin/products", icon: Package },
                { title: "Catégories", href: "/admin/categories", icon: Layers },
                { title: "Stock et inventaire", href: "/admin/inventory", icon: Boxes },
                { title: "Clients", href: "/admin/customers", icon: Users },
                { title: "Marketing et coupons", href: "/admin/coupons", icon: Tag },
                { title: "Vitrine et CMS", href: "/admin/storefront", icon: Palette },
                { title: "Paramètres", href: "/admin/settings", icon: Settings },
              ].map((row) => {
                const Icon = row.icon
                const active = pathname === row.href || (row.href !== "/admin" && pathname.startsWith(row.href))
                return (
                  <Link
                    key={row.href}
                    href={row.href}
                    onClick={() => setMenuSheetOpen(false)}
                    className={cn(
                      "flex items-center justify-between h-14 px-4 rounded-[16px] transition-colors",
                      active
                        ? "bg-[#0B2A5B] text-white shadow-2xs font-semibold"
                        : "text-[#0F172A] hover:bg-[#EEF3FB] font-medium"
                    )}
                  >
                    <div className="flex items-center gap-3.5">
                      <Icon className={cn("w-5 h-5", active ? "text-white" : "text-[#64748B]")} strokeWidth={1.75} />
                      <span className="text-[15.5px]">{row.title}</span>
                    </div>

                    {row.badge && (
                      <span className="h-6 px-2 rounded-full bg-[#DC2626] text-white text-xs font-bold flex items-center justify-center">
                        {row.badge}
                      </span>
                    )}
                  </Link>
                )
              })}

              {/* External Shop link */}
              <Link
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between h-14 px-4 rounded-[16px] text-[#0F172A] hover:bg-[#EEF3FB] transition-colors font-medium"
              >
                <div className="flex items-center gap-3.5">
                  <ExternalLink className="w-5 h-5 text-[#64748B]" strokeWidth={1.75} />
                  <span className="text-[15.5px]">Voir la boutique</span>
                </div>
                <span className="text-xs text-[#64748B]">↗</span>
              </Link>

              {/* Profile & Logout */}
              <div className="pt-4 mt-2 border-t border-[#E9EDF3] flex items-center justify-between px-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#0B2A5B] text-white font-bold flex items-center justify-center">
                    {userName.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#0F172A]">{userName}</p>
                    <p className="text-xs text-[#64748B]">Administrateur</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center gap-2 h-10 px-4 rounded-[12px] bg-[#FEF2F2] text-[#DC2626] font-semibold text-xs cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Déconnexion</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

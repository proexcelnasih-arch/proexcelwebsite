"use client"

import { useState, useRef, useEffect } from "react"
import { useRouter, usePathname } from "next/navigation"
import Link from "next/link"
import {
  Search,
  Bell,
  Package,
  AlertTriangle,
  Settings,
  LogOut,
  ExternalLink,
  Shield,
  CheckCircle2,
  X,
  ArrowRight,
} from "lucide-react"
import { cn, formatPrice } from "@/lib/utils"
import { createClient } from "@/lib/supabase/client"

interface AdminTopbarProps {
  onOpenMobileMenu?: () => void
}

interface RealNotification {
  id: string
  title: string
  description: string
  time: string
  type: "order" | "stock"
  href: string
}

export function AdminTopbar({ onOpenMobileMenu }: AdminTopbarProps) {
  const router = useRouter()
  const pathname = usePathname()

  const [searchQuery, setSearchQuery] = useState("")
  const [showSearchModal, setShowSearchModal] = useState(false)
  const [showNotifications, setShowNotifications] = useState(false)
  const [showUserMenu, setShowUserMenu] = useState(false)
  const [adminName, setAdminName] = useState<string>("Admin")
  const [adminEmail, setAdminEmail] = useState<string>("")
  const [notifications, setNotifications] = useState<RealNotification[]>([])
  const [unreadCount, setUnreadCount] = useState(0)

  const notifRef = useRef<HTMLDivElement>(null)
  const userRef = useRef<HTMLDivElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)

  // Load current user
  useEffect(() => {
    try {
      const supabase = createClient()
      supabase.auth.getUser().then(({ data }) => {
        if (data?.user) {
          if (data.user.email) setAdminEmail(data.user.email)
          const name =
            data.user.user_metadata?.first_name ||
            data.user.user_metadata?.full_name?.split(" ")[0] ||
            data.user.email?.split("@")[0] ||
            "Admin"
          setAdminName(name)
        }
      })
    } catch {}
  }, [])

  // Page title for mobile topbar
  const pageTitle = (() => {
    if (pathname === "/admin" || pathname.endsWith("/dashboard-preview")) return "Vue d'ensemble"
    if (pathname.startsWith("/admin/orders")) return "Commandes"
    if (pathname === "/admin/products/new") return "Nouveau produit"
    if (pathname.startsWith("/admin/products")) return "Produits"
    if (pathname.startsWith("/admin/categories")) return "Catégories"
    if (pathname.startsWith("/admin/inventory")) return "Stock & Inventaire"
    if (pathname.startsWith("/admin/customers")) return "Clients"
    if (pathname.startsWith("/admin/coupons")) return "Marketing & Coupons"
    if (pathname.startsWith("/admin/storefront")) return "Vitrine & CMS"
    if (pathname.startsWith("/admin/pages")) return "Pages Statiques"
    if (pathname.startsWith("/admin/faq")) return "Foire Aux Questions"
    if (pathname.startsWith("/admin/reviews")) return "Avis Clients"
    if (pathname.startsWith("/admin/settings/system")) return "Diagnostic Système"
    if (pathname.startsWith("/admin/settings")) return "Paramètres"
    return "Administration"
  })()

  // Real database notifications (pending orders + low stock items)
  useEffect(() => {
    try {
      const supabase = createClient()
      Promise.all([
        supabase
          .from("orders")
          .select("id, order_number, total, created_at")
          .eq("status", "pending")
          .order("created_at", { ascending: false })
          .limit(4),
        supabase
          .from("products")
          .select("id, name, stock_quantity")
          .lte("stock_quantity", 5)
          .order("stock_quantity", { ascending: true })
          .limit(3),
      ])
        .then(([ordersRes, stockRes]) => {
          const list: RealNotification[] = []

          if (ordersRes.data) {
            ordersRes.data.forEach((o: any) => {
              list.push({
                id: `ord-${o.id}`,
                title: `Nouvelle commande #${o.order_number}`,
                description: `${formatPrice(Number(o.total) || 0)} · En attente de traitement`,
                time: "Récemment",
                type: "order",
                href: `/admin/orders/${o.id}`,
              })
            })
          }

          if (stockRes.data) {
            stockRes.data.forEach((p: any) => {
              list.push({
                id: `stk-${p.id}`,
                title: `Stock faible : ${p.name}`,
                description:
                  p.stock_quantity === 0
                    ? "Rupture de stock complète"
                    : `Seulement ${p.stock_quantity} unité(s) restante(s)`,
                time: "Alerte stock",
                type: "stock",
                href: `/admin/products/${p.id}/edit`,
              })
            })
          }

          setNotifications(list)
          setUnreadCount(list.length)
        })
        .catch(() => {})
    } catch {}
  }, [])

  // Close menus on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setShowNotifications(false)
      }
      if (userRef.current && !userRef.current.contains(event.target as Node)) {
        setShowUserMenu(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  // Keyboard shortcut '/' to focus search
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "/" && !["INPUT", "TEXTAREA"].includes((e.target as HTMLElement)?.tagName)) {
        e.preventDefault()
        if (window.innerWidth < 768) {
          setShowSearchModal(true)
        } else {
          searchInputRef.current?.focus()
        }
      } else if (e.key === "Escape") {
        setShowSearchModal(false)
        setShowNotifications(false)
        setShowUserMenu(false)
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [])

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!searchQuery.trim()) return
    setShowSearchModal(false)
    router.push(`/admin/products?q=${encodeURIComponent(searchQuery.trim())}`)
  }

  async function handleLogout() {
    try {
      document.cookie = "proexcel_admin_session=; path=/; max-age=0;"
      const supabase = createClient()
      await supabase.auth.signOut()
    } catch {}
    window.location.href = "/login"
  }

  return (
    <>
      <header className="h-14 sm:h-16 bg-white/80 backdrop-blur-md border-b border-[#E9EDF3] sticky top-0 z-20 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 transition-all select-none">
        {/* ── Mobile Left: Page Title ── */}
        <div className="flex items-center gap-3 md:hidden min-w-0">
          <h1 className="font-bold text-lg text-[#0F172A] truncate tracking-tight">
            {pageTitle}
          </h1>
        </div>

        {/* ── Desktop Left: Global Search Input ── */}
        <div className="hidden md:flex items-center flex-1 max-w-md">
          <form onSubmit={handleSearchSubmit} className="relative w-full">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher des produits, commandes, clients… (/)"
              className="w-full h-10 pl-10 pr-12 rounded-[12px] bg-[#F3F5F9] border border-[#E9EDF3] text-xs text-[#0F172A] placeholder:text-[#64748B] outline-none focus:bg-white focus:border-[#0B2A5B] focus:ring-2 focus:ring-[#0B2A5B]/10 transition-all"
            />
            <kbd className="absolute right-3 top-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded text-[10px] font-bold text-[#64748B] bg-white border border-[#E9EDF3] shadow-2xs pointer-events-none">
              /
            </kbd>
          </form>
        </div>

        {/* ── Right Actions ── */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Mobile Search Button */}
          <button
            type="button"
            onClick={() => setShowSearchModal(true)}
            className="md:hidden w-10 h-10 rounded-[12px] flex items-center justify-center text-[#64748B] hover:text-[#0F172A] hover:bg-[#EEF3FB] transition-colors cursor-pointer"
            aria-label="Ouvrir la recherche"
          >
            <Search className="w-5 h-5" strokeWidth={1.75} />
          </button>

          {/* Notifications Bell */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => setShowNotifications((prev) => !prev)}
              className={cn(
                "relative w-10 h-10 rounded-[12px] flex items-center justify-center transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-[#0B2A5B]",
                showNotifications
                  ? "bg-[#EEF3FB] text-[#0B2A5B]"
                  : "text-[#64748B] hover:text-[#0F172A] hover:bg-[#EEF3FB]"
              )}
              aria-label={`Notifications (${unreadCount} non lues)`}
            >
              <Bell className="w-5 h-5" strokeWidth={1.75} />
              {unreadCount > 0 && (
                <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#DC2626] ring-2 ring-white animate-pulse" />
              )}
            </button>

            {/* Notifications Popover */}
            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-[20px] bg-white/95 backdrop-blur-xl border border-[#E9EDF3] shadow-[0_12px_32px_-16px_rgba(15,23,42,0.15)] z-50 p-4 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="flex items-center justify-between pb-3 border-b border-[#E9EDF3]">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-sm text-[#0F172A]">Notifications</h3>
                    {unreadCount > 0 && (
                      <span className="h-5 px-2 rounded-full bg-[#DC2626] text-white text-[11px] font-bold flex items-center justify-center">
                        {unreadCount}
                      </span>
                    )}
                  </div>
                  <Link
                    href="/admin/orders?status=pending"
                    onClick={() => setShowNotifications(false)}
                    className="text-xs font-semibold text-[#0B2A5B] hover:underline"
                  >
                    Voir tout
                  </Link>
                </div>

                <div className="divide-y divide-[#E9EDF3] max-h-72 overflow-y-auto my-2 pr-1">
                  {notifications.length > 0 ? (
                    notifications.map((notif) => (
                      <Link
                        key={notif.id}
                        href={notif.href}
                        onClick={() => setShowNotifications(false)}
                        className="flex items-start gap-3 py-3 hover:bg-[#EEF3FB]/60 -mx-2 px-2 rounded-[12px] transition-colors group"
                      >
                        <div
                          className={cn(
                            "w-8 h-8 rounded-[10px] flex items-center justify-center shrink-0 mt-0.5",
                            notif.type === "order"
                              ? "bg-[#EFF6FF] text-[#2563EB]"
                              : "bg-[#FFF7E6] text-[#D97706]"
                          )}
                        >
                          {notif.type === "order" ? (
                            <Package className="w-4 h-4" />
                          ) : (
                            <AlertTriangle className="w-4 h-4" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-[#0F172A] truncate group-hover:text-[#0B2A5B]">
                            {notif.title}
                          </p>
                          <p className="text-[11px] text-[#64748B] mt-0.5 line-clamp-1">
                            {notif.description}
                          </p>
                          <p className="text-[10px] text-[#94A3B8] mt-1 font-medium">{notif.time}</p>
                        </div>
                      </Link>
                    ))
                  ) : (
                    <div className="py-8 text-center text-xs text-[#64748B]">
                      <CheckCircle2 className="w-6 h-6 mx-auto mb-1 text-[#16A34A]" />
                      <span>Aucune notification en attente</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Desktop User Avatar & Menu */}
          <div className="relative hidden sm:block" ref={userRef}>
            <button
              type="button"
              onClick={() => setShowUserMenu((prev) => !prev)}
              className="flex items-center gap-2.5 p-1 rounded-[12px] hover:bg-[#EEF3FB] transition-colors cursor-pointer"
              aria-label="Menu du profil administrateur"
            >
              <div className="w-9 h-9 rounded-full bg-[#0B2A5B] text-white text-xs font-bold flex items-center justify-center shadow-2xs">
                {adminName.charAt(0).toUpperCase()}
              </div>
              <div className="text-left hidden lg:block pr-1">
                <p className="text-xs font-bold text-[#0F172A] leading-tight truncate max-w-[120px]">
                  {adminName}
                </p>
                <p className="text-[10px] font-medium text-[#64748B] leading-tight mt-0.5">
                  Administrateur
                </p>
              </div>
            </button>

            {/* User Dropdown */}
            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-56 rounded-[20px] bg-white border border-[#E9EDF3] shadow-[0_12px_32px_-16px_rgba(15,23,42,0.15)] z-50 p-2 animate-in fade-in duration-150">
                <div className="px-3 py-2 border-b border-[#E9EDF3]">
                  <p className="text-xs font-bold text-[#0F172A] truncate">{adminName}</p>
                  <p className="text-[11px] text-[#64748B] truncate mt-0.5">{adminEmail}</p>
                </div>

                <div className="py-1">
                  <Link
                    href="/admin/settings/store"
                    onClick={() => setShowUserMenu(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-[10px] text-xs font-medium text-[#0F172A] hover:bg-[#EEF3FB] transition-colors"
                  >
                    <Settings className="w-4 h-4 text-[#64748B]" />
                    <span>Paramètres boutique</span>
                  </Link>

                  <Link
                    href="/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2.5 px-3 py-2 rounded-[10px] text-xs font-medium text-[#0F172A] hover:bg-[#EEF3FB] transition-colors"
                  >
                    <ExternalLink className="w-4 h-4 text-[#64748B]" />
                    <span>Voir la boutique</span>
                  </Link>
                </div>

                <div className="pt-1 border-t border-[#E9EDF3]">
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-[10px] text-xs font-medium text-[#DC2626] hover:bg-[#FEF2F2] transition-colors cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Se déconnecter</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ── Fullscreen Search Modal on Mobile ── */}
      {showSearchModal && (
        <div className="fixed inset-0 z-50 bg-white/95 backdrop-blur-xl flex flex-col p-4 animate-in fade-in duration-150">
          <div className="flex items-center gap-3 pb-3 border-b border-[#E9EDF3]">
            <Search className="w-5 h-5 text-[#64748B] shrink-0" />
            <form onSubmit={handleSearchSubmit} className="flex-1">
              <input
                autoFocus
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher des produits, commandes..."
                className="w-full h-11 text-base text-[#0F172A] bg-transparent outline-none placeholder:text-[#64748B]"
              />
            </form>
            <button
              type="button"
              onClick={() => setShowSearchModal(false)}
              className="w-10 h-10 rounded-[12px] bg-[#F3F5F9] text-[#64748B] flex items-center justify-center shrink-0 cursor-pointer"
              aria-label="Fermer la recherche"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="py-4 space-y-2">
            <p className="text-xs font-bold text-[#64748B] uppercase tracking-wider">
              Accès rapide
            </p>
            <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
              <button
                type="button"
                onClick={() => {
                  setShowSearchModal(false)
                  router.push("/admin/orders?status=pending")
                }}
                className="p-3 rounded-[12px] bg-[#F3F5F9] text-[#0F172A] text-left hover:bg-[#EEF3FB] transition-colors"
              >
                Commandes en attente
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowSearchModal(false)
                  router.push("/admin/inventory?tab=low_stock")
                }}
                className="p-3 rounded-[12px] bg-[#F3F5F9] text-[#0F172A] text-left hover:bg-[#EEF3FB] transition-colors"
              >
                Articles stock faible
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

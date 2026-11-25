"use client"

import { useState, useEffect, useRef, useSyncExternalStore } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  Search,
  ShoppingBag,
  Heart,
  User,
  LogIn,
  Menu,
  X,
} from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import Image from "next/image"
import { cn } from "@/lib/utils"
import { STORE_INFO } from "@/lib/navigation"
import { createClient } from "@/lib/supabase/client"

// ── Official PE Brand Logo (PNG or Wordmark Fallback) ─────────
export function PeLogo({
  className = "h-9",
  logoUrl,
  alt = "ProExcel",
  forceWhite = false,
}: {
  className?: string
  logoUrl?: string | null
  alt?: string
  forceWhite?: boolean
}) {
  const [hasError, setHasError] = useState(false)
  const src = logoUrl || "/logo.png"

  if (hasError) {
    return (
      <div className={cn("flex items-center gap-2 select-none shrink-0", className)}>
        <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-[#DC2626] text-white font-black text-sm tracking-tight shadow-2xs">
          PE
        </span>
        <span
          className={cn(
            "font-display font-bold text-xl tracking-tight",
            forceWhite ? "text-white" : "text-[#0B2A5B]"
          )}
        >
          ProExcel
        </span>
      </div>
    )
  }

  return (
    <div className={cn("flex items-center shrink-0", className)}>
      <Image
        src={src}
        alt={alt}
        width={110}
        height={48}
        className={cn(
          "h-8 sm:h-9 w-auto object-contain shrink-0",
          forceWhite && "brightness-0 invert",
          className
        )}
        priority
        unoptimized
        onError={() => setHasError(true)}
      />
    </div>
  )
}

// ── Cart count hook (useSyncExternalStore prevents setState in render) ──
function getCartCountSnapshot(): number {
  if (typeof window === "undefined") return 0
  try {
    const cart = JSON.parse(localStorage.getItem("cart") ?? '{"items":[]}')
    return (
      cart.items?.reduce(
        (sum: number, item: { quantity: number }) => sum + item.quantity,
        0
      ) ?? 0
    )
  } catch {
    return 0
  }
}

function getCartCountServerSnapshot(): number {
  return 0
}

function subscribeToCart(callback: () => void) {
  window.addEventListener("storage", callback)
  window.addEventListener("cart-updated", callback)
  return () => {
    window.removeEventListener("storage", callback)
    window.removeEventListener("cart-updated", callback)
  }
}

function useCartCount() {
  return useSyncExternalStore(
    subscribeToCart,
    getCartCountSnapshot,
    getCartCountServerSnapshot
  )
}

// ── Search Bar (Smooth Expand-on-click + Backdrop Blur) ────────
function SearchBar({ className }: { className?: string }) {
  const [query, setQuery] = useState("")
  const [isFocused, setIsFocused] = useState(false)
  const router = useRouter()
  const inputRef = useRef<HTMLInputElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsFocused(false)
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setIsFocused(false)
        inputRef.current?.blur()
      }
    }
    if (isFocused) {
      document.addEventListener("mousedown", handleClickOutside)
      document.addEventListener("keydown", handleKeyDown)
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [isFocused])

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query.trim())}`)
      setIsFocused(false)
      inputRef.current?.blur()
    }
  }

  return (
    <>
      {/* Subtle Backdrop Blur & Dim when Search is active */}
      <AnimatePresence>
        {isFocused && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            onClick={() => {
              setIsFocused(false)
              inputRef.current?.blur()
            }}
            className="fixed inset-0 top-[68px] bg-slate-900/30 backdrop-blur-xs z-[35] pointer-events-auto"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      <div
        ref={containerRef}
        className={cn(
          "relative z-[45] w-full transition-all duration-300 ease-out",
          className
        )}
      >
        <form onSubmit={handleSubmit} role="search" className="w-full">
          <div
            className={cn(
              "flex items-center h-10 sm:h-11 rounded-full overflow-hidden bg-white border transition-all duration-300 ease-out",
              isFocused
                ? "border-[#0B2A5B]/40 shadow-[0_4px_20px_rgba(11,42,91,0.12)] ring-3 ring-[#0B2A5B]/10"
                : "border-[#E2E8F0] hover:border-slate-300 shadow-2xs"
            )}
          >
            <div className="flex items-center pl-3.5 sm:pl-4 text-slate-400 pointer-events-none shrink-0">
              <Search
                className={cn(
                  "w-4 h-4 transition-colors duration-200",
                  isFocused ? "text-[#0B2A5B]" : "text-slate-400"
                )}
                strokeWidth={2}
                aria-hidden="true"
              />
            </div>

            <input
              ref={inputRef}
              type="search"
              id="navbar-search"
              value={query}
              onFocus={() => setIsFocused(true)}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher un produit, livre, fourniture…"
              className="flex-1 h-full pl-2.5 pr-2 text-xs sm:text-sm bg-transparent border-none outline-none focus:outline-none focus:ring-0 text-[var(--color-text-primary)] placeholder:text-slate-400"
              aria-label="Rechercher des produits"
              autoComplete="off"
            />

            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery("")
                  inputRef.current?.focus()
                }}
                className="p-1.5 mr-1 text-slate-400 hover:text-slate-600 transition-colors duration-150 rounded-full"
                aria-label="Effacer la recherche"
              >
                <X className="w-3.5 h-3.5" strokeWidth={2} />
              </button>
            )}

            <button
              type="submit"
              className={cn(
                "h-full px-4 sm:px-6 bg-[#DC2626] hover:bg-[#b91c1c] text-white text-xs font-bold tracking-wide transition-all duration-200 shrink-0 flex items-center justify-center cursor-pointer select-none",
                "active:opacity-95"
              )}
              aria-label="Rechercher"
            >
              Chercher
            </button>
          </div>

          {/* Popular search chips */}
          {isFocused && (
            <div className="absolute top-full left-0 right-0 mt-2 p-3 bg-white border border-slate-200 rounded-2xl shadow-xl z-50 flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] font-semibold text-slate-400 mr-1">Recherches populaires :</span>
              {["Cahier", "BIC", "Casio", "Clairefontaine", "Maped"].map((term) => (
                <button
                  key={term}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault()
                    router.push(`/search?q=${encodeURIComponent(term)}`)
                    setIsFocused(false)
                  }}
                  className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-red-50 hover:text-[#DC2626] rounded-full transition-colors cursor-pointer"
                >
                  {term}
                </button>
              ))}
            </div>
          )}
        </form>
      </div>
    </>
  )
}

// ── Mobile Drawer ─────────────────────────────────────────────
function MobileDrawer({
  open,
  onClose,
  user,
  logoUrl,
}: {
  open: boolean
  onClose: () => void
  user: { id: string; email?: string; full_name?: string; role?: string } | null
  logoUrl?: string | null
}) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/40 z-[var(--z-overlay)] lg:hidden"
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.nav
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "tween", duration: 0.25 }}
            className="fixed top-0 left-0 bottom-0 w-72 bg-white shadow-xl z-[var(--z-drawer)] lg:hidden overflow-y-auto"
            aria-label="Navigation mobile"
          >
            {/* Drawer header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--color-border)]">
              <Link href="/" onClick={onClose}>
                <PeLogo className="h-8" logoUrl={logoUrl} />
              </Link>
              <button
                onClick={onClose}
                className="p-2 text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors cursor-pointer"
                aria-label="Fermer le menu"
              >
                <X className="w-5 h-5" strokeWidth={1.75} />
              </button>
            </div>

            {/* Drawer links */}
            <div className="px-3 py-4 flex flex-col gap-1">
              {MOBILE_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={onClose}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-[#EEF3FB] hover:text-[#0B2A5B] transition-colors duration-150"
                >
                  {link.label}
                </Link>
              ))}
            </div>

            {/* Direct Login or Account / Admin CTA */}
            <div className="px-5 py-4 border-t border-[var(--color-border)]">
              {user ? (
                <Link
                  href={user.role === "admin" ? "/admin" : "/account"}
                  onClick={onClose}
                  className="flex items-center justify-center gap-2 w-full h-11 bg-[#DC2626] text-white font-bold text-sm uppercase tracking-wider rounded-full shadow-sm hover:bg-[#b91c1c] active:scale-[0.98] transition-all duration-200"
                >
                  <User className="w-4.5 h-4.5" strokeWidth={1.75} />
                  <span>{user.role === "admin" ? "Administration" : `Mon compte (${user.full_name?.split(" ")[0]})`}</span>
                </Link>
              ) : (
                <Link
                  href="/login"
                  onClick={onClose}
                  className="flex items-center justify-center gap-2 w-full h-11 bg-[#DC2626] text-white font-bold text-sm uppercase tracking-wider rounded-full shadow-sm hover:bg-[#b91c1c] active:scale-[0.98] transition-all duration-200"
                >
                  <LogIn className="w-4.5 h-4.5" strokeWidth={1.75} />
                  <span>Connexion</span>
                </Link>
              )}
            </div>
          </motion.nav>
        </>
      )}
    </AnimatePresence>
  )
}

const MOBILE_LINKS = [
  { href: "/", label: "Accueil" },
  { href: "/boutique", label: "Boutique" },
  { href: "/category/livres-scolaires", label: "Livres Scolaires" },
  { href: "/category/papeterie", label: "Papeterie" },
  { href: "/category/fournitures-scolaires", label: "Fournitures" },
  { href: "/category/bureau", label: "Bureau" },
  { href: "/category/livres", label: "Lecture & Romans" },
  { href: "/meilleures-offres", label: "Promotions" },
  { href: "/contact", label: "Contact" },
]

// ── Main Navbar ───────────────────────────────────────────────
export function Navbar({
  logoUrl,
  storeName,
}: {
  logoUrl?: string | null
  storeName?: string | null
} = {}) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [user, setUser] = useState<{ id: string; email?: string; full_name?: string; role?: string } | null>(null)
  const cartCount = useCartCount()

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 8)
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  // Reactive Supabase Auth Listener
  useEffect(() => {
    const supabase = createClient()

    async function syncUserData(authUser: any) {
      if (!authUser) {
        setUser(null)
        return
      }

      try {
        const { data: profile } = await supabase
          .from("profiles")
          .select("role, full_name")
          .eq("id", authUser.id)
          .maybeSingle()

        setUser({
          id: authUser.id,
          email: authUser.email,
          full_name: profile?.full_name || authUser.user_metadata?.full_name || authUser.email?.split("@")[0] || "Client",
          role: profile?.role || "customer",
        })
      } catch {
        setUser({
          id: authUser.id,
          email: authUser.email,
          full_name: authUser.user_metadata?.full_name || authUser.email?.split("@")[0] || "Client",
          role: "customer",
        })
      }
    }

    supabase.auth.getUser().then(({ data: { user } }) => {
      syncUserData(user)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      syncUserData(session?.user || null)
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-[var(--z-navbar)] bg-white border-b border-[var(--color-border)] transition-shadow duration-200 min-h-[68px] md:h-[68px]",
          scrolled && "shadow-md"
        )}
        role="banner"
      >
        <div className="w-full max-w-[1280px] mx-auto px-4 sm:px-6 h-full flex items-center justify-between md:grid md:grid-cols-[auto_1fr_auto] lg:grid-cols-[1fr_minmax(0,640px)_1fr] items-center gap-4 lg:gap-8 py-3">
          {/* Left Cell: Logo (plus mobile/tablet hamburger) */}
          <div className="flex items-center gap-2 justify-self-start">
            <button
              onClick={() => setMobileOpen(true)}
              className="group lg:hidden p-2 -ml-2 text-[var(--color-text-primary)] rounded-full focus:outline-none cursor-pointer"
              aria-label="Ouvrir le menu"
              aria-expanded={mobileOpen}
            >
              <Menu className="w-5 h-5 transition-transform duration-300 ease-out group-hover:scale-125 active:scale-95" strokeWidth={1.75} />
            </button>

            <Link
              href="/"
              className="flex items-center shrink-0 group"
              aria-label={`${storeName || STORE_INFO.name} — Accueil`}
            >
              <PeLogo logoUrl={logoUrl} />
            </Link>
          </div>

          {/* Middle Cell: Search Bar (Centered on desktop, fills available space on tablet) */}
          <div className="hidden md:block w-full justify-self-center">
            <SearchBar className="w-full" />
          </div>

          {/* Right Action Icons */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 justify-self-end">
            {/* Search icon on mobile (< 768px) */}
            <Link
              href="/search"
              className="group md:hidden flex items-center justify-center w-10 h-10 text-[var(--color-text-primary)]"
              aria-label="Rechercher"
            >
              <Search className="w-5 h-5 transition-transform duration-300 ease-out group-hover:scale-125 active:scale-95" strokeWidth={1.75} />
            </Link>

            {/* Connexion / Mon Compte / Admin Icon Button */}
            {user ? (
              <Link
                href={user.role === "admin" ? "/admin" : "/account"}
                id="navbar-account-btn"
                className="group relative flex items-center gap-2 h-10 px-2 sm:px-3 rounded-full hover:bg-slate-50 transition-colors text-[var(--color-text-primary)]"
                aria-label={user.role === "admin" ? "Panneau d'administration" : "Mon compte client"}
                title={user.role === "admin" ? "Accéder à l'administration" : `Mon compte (${user.full_name})`}
              >
                <div
                  className={cn(
                    "w-8 h-8 rounded-full border flex items-center justify-center font-bold text-xs transition-transform group-hover:scale-105",
                    user.role === "admin"
                      ? "bg-[#0B2A5B] border-[#0B2A5B] text-white shadow-xs"
                      : "bg-[#EEF3FB] border-[#0B2A5B]/20 text-[#0B2A5B]"
                  )}
                >
                  {user.role === "admin" ? "A" : (user.full_name ? user.full_name.charAt(0).toUpperCase() : <User className="w-4 h-4" />)}
                </div>
                <span className="hidden xl:inline-flex items-center gap-1.5 text-xs font-bold text-slate-800 max-w-[130px] truncate">
                  {user.role === "admin" ? (
                    <>
                      <span>Admin</span>
                      <span className="px-1.5 py-0.5 text-[9px] font-extrabold uppercase bg-red-50 text-[#DC2626] rounded">
                        Panel
                      </span>
                    </>
                  ) : (
                    user.full_name?.split(" ")[0]
                  )}
                </span>
              </Link>
            ) : (
              <Link
                href="/login"
                id="navbar-login-btn"
                className="group relative flex items-center justify-center w-10 h-10 text-[var(--color-text-primary)]"
                aria-label="Connexion / Créer un compte"
                title="Connexion / Créer un compte"
              >
                <User className="w-5 h-5 transition-transform duration-300 ease-out group-hover:scale-125 active:scale-95" strokeWidth={1.75} />
              </Link>
            )}

            {/* Wishlist Icon Button */}
            <Link
              href="/wishlist"
              className="group relative hidden sm:flex items-center justify-center w-10 h-10 text-[var(--color-text-primary)]"
              aria-label="Liste de souhaits"
              title="Liste de souhaits"
            >
              <Heart className="w-5 h-5 transition-transform duration-300 ease-out group-hover:scale-125 active:scale-95" strokeWidth={1.75} />
            </Link>

            {/* Cart Button */}
            <Link
              href="/panier"
              className="group relative flex items-center justify-center w-10 h-10 text-[var(--color-text-primary)]"
              aria-label={`Panier — ${cartCount} article${cartCount !== 1 ? "s" : ""}`}
              title="Mon panier"
            >
              <ShoppingBag className="w-5 h-5 shrink-0 transition-transform duration-300 ease-out group-hover:scale-125 active:scale-95" strokeWidth={1.75} />
              {cartCount > 0 && (
                <motion.span
                  key={cartCount}
                  initial={{ scale: 1.3 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-0.5 -right-0.5 min-w-[19px] h-[19px] flex items-center justify-center px-1 bg-[#DC2626] text-white text-[10px] font-bold rounded-full shadow-sm leading-none group-hover:scale-110 transition-transform duration-300"
                  aria-hidden="true"
                >
                  {cartCount > 99 ? "99+" : cartCount}
                </motion.span>
              )}
            </Link>
          </div>
        </div>

        {/* Mobile Search bar strip (below 768px only) */}
        <div className="md:hidden border-t border-[var(--color-border)] px-4 py-2.5 bg-white">
          <SearchBar />
        </div>
      </header>

      {/* Mobile Drawer */}
      <MobileDrawer
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        user={user}
        logoUrl={logoUrl}
      />
    </>
  )
}

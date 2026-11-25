"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import Link from "next/link"
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  PenLine,
  Ruler,
  Package,
  Book,
  Briefcase,
  Palette,
  Sparkles,
  Truck,
  FileText,
  LucideIcon,
} from "lucide-react"
import { motion, AnimatePresence, useReducedMotion } from "framer-motion"
import type { HeroSlide, PromoTile, Category } from "@/types"
import { shippingInfo } from "@/lib/site-config"
import { SafeImage } from "@/components/ui/SafeImage"

const ICON_MAP: Record<string, LucideIcon> = {
  BookOpen,
  PenLine,
  Ruler,
  Book,
  Briefcase,
  Palette,
  Sparkles,
  Truck,
  Package,
}

const DEFAULT_CATEGORIES = [
  { label: "Manuels scolaires", href: "/category/livres-scolaires", icon: BookOpen },
  { label: "Papeterie", href: "/category/papeterie", icon: PenLine },
  { label: "Fournitures scolaires", href: "/category/fournitures-scolaires", icon: Ruler },
  { label: "Lecture & Romans", href: "/category/livres", icon: Book },
  { label: "Bureau & Classement", href: "/category/bureau", icon: Briefcase },
  { label: "Arts & Créativité", href: "/category/arts-creativite", icon: Palette },
  { label: "Promotions", href: "/meilleures-offres", icon: Sparkles, isPromo: true },
]

const DEFAULT_SLIDE: HeroSlide = {
  id: "default-hero",
  title: "Tout pour la réussite scolaire",
  subtitle:
    "Manuels scolaires certifiés, fournitures de grandes marques et papeterie de qualité livrés à domicile partout au Maroc.",
  eyebrow: "Fournitures & papeterie au meilleur prix",
  cta_text: "Découvrir la boutique",
  cta_link: "/boutique",
  cta2_text: "Nos offres spéciales",
  cta2_link: "/meilleures-offres",
  image_url: "/storefront.jpg",
  mobile_image_url: null,
  text_color: "clair",
  overlay_opacity: 40,
  display_order: 1,
  is_active: true,
  background_style: null,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
}

export function HomeHero({
  slides,
  promoTiles,
  categories,
  sliderSettings,
}: {
  slides?: HeroSlide[]
  promoTiles?: PromoTile[]
  categories?: Category[]
  sliderSettings?: {
    autoplay?: boolean
    interval?: number
    transition?: "fondu" | "glissement"
  }
}) {
  const activeSlides = (slides && slides.length > 0) ? slides : [DEFAULT_SLIDE]
  const tile1 = promoTiles?.[0]
  const tile2 = promoTiles?.[1]

  const [currentIndex, setCurrentIndex] = useState(0)
  const [direction, setDirection] = useState(1) // 1 = next, -1 = prev
  const [isHovered, setIsHovered] = useState(false)
  const [isFocused, setIsFocused] = useState(false)
  const touchStartX = useRef<number | null>(null)

  const shouldReduceMotion = useReducedMotion()
  const autoplayEnabled = sliderSettings?.autoplay !== false && !shouldReduceMotion
  const intervalSeconds = sliderSettings?.interval ?? 5
  const transitionType = sliderSettings?.transition || "glissement"

  // Carousel navigation
  const nextSlide = useCallback(() => {
    setDirection(1)
    setCurrentIndex((prev) => (prev + 1) % activeSlides.length)
  }, [activeSlides.length])

  const prevSlide = useCallback(() => {
    setDirection(-1)
    setCurrentIndex((prev) => (prev - 1 + activeSlides.length) % activeSlides.length)
  }, [activeSlides.length])

  const goToSlide = (idx: number) => {
    setDirection(idx > currentIndex ? 1 : -1)
    setCurrentIndex(idx)
  }

  // Autoplay with pause on hover / focus
  useEffect(() => {
    if (!autoplayEnabled || isHovered || isFocused || activeSlides.length <= 1) {
      return
    }

    const timer = setInterval(() => {
      nextSlide()
    }, Math.max(3000, intervalSeconds * 1000))

    return () => clearInterval(timer)
  }, [autoplayEnabled, isHovered, isFocused, activeSlides.length, intervalSeconds, nextSlide])

  // Touch swipe support for mobile
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return
    const touchEndX = e.changedTouches[0].clientX
    const deltaX = touchStartX.current - touchEndX
    if (deltaX > 40) {
      nextSlide()
    } else if (deltaX < -40) {
      prevSlide()
    }
    touchStartX.current = null
  }

  // Categories for left menu
  const menuCategories = (categories && categories.length > 0)
    ? categories
      .filter((c) => c.show_in_menu !== false)
      .slice(0, 7)
      .map((c) => {
        const Icon = (c.icon && ICON_MAP[c.icon]) ? ICON_MAP[c.icon] : BookOpen
        return {
          label: c.name,
          href: `/category/${c.slug}`,
          icon: Icon,
          isPromo: false,
        }
      })
    : DEFAULT_CATEGORIES

  const currentSlide = activeSlides[currentIndex] || activeSlides[0] || DEFAULT_SLIDE
  const isDarkText = currentSlide.text_color === "sombre"
  const overlayPercent = Math.min(100, Math.max(0, currentSlide.overlay_opacity ?? 40))

  return (
    <section aria-label="Zone d'accueil" className="py-4 lg:py-6 bg-[#F6F8FC]">
      <div className="container-site">

        {/* ── Mobile Horizontal Category Chips ────────────────────── */}
        <div className="lg:hidden mb-4 overflow-x-auto scrollbar-none flex items-center gap-2 py-1">
          {menuCategories.map((cat) => {
            const Icon = cat.icon
            return (
              <Link
                key={cat.href}
                href={cat.href}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap border shrink-0 transition-colors ${cat.isPromo
                    ? "bg-[#DC2626] text-white border-[#DC2626]"
                    : "bg-white text-[#0B2A5B] border-[#E2E8F0] hover:border-[#DC2626] hover:text-[#DC2626]"
                  }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{cat.label}</span>
              </Link>
            )
          })}
        </div>

        {/* ── 3-Column Desktop Grid ───────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 items-stretch">

          {/* ── Col 1 (Left): Category Menu Card (3 cols) ──────────── */}
          <div className="hidden lg:flex lg:col-span-3 bg-white rounded-2xl border border-[#E2E8F0] p-4 flex-col justify-between shadow-xs">
            <div>
              <div className="text-xs font-extrabold text-[#475569] uppercase tracking-wider mb-2 px-2.5">
                Rayons principaux
              </div>
              <nav aria-label="Menu des catégories" className="flex flex-col gap-0.5">
                {menuCategories.map((cat) => {
                  const Icon = cat.icon
                  return (
                    <Link
                      key={cat.href}
                      href={cat.href}
                      className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all group ${cat.isPromo
                          ? "text-[#DC2626] hover:bg-red-50 font-bold"
                          : "text-[#0B2A5B] hover:text-[#DC2626] hover:bg-[#EEF3FB]"
                        }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Icon
                          className={`w-4 h-4 shrink-0 transition-colors ${cat.isPromo
                              ? "text-[#DC2626]"
                              : "text-slate-400 group-hover:text-[#DC2626]"
                            }`}
                        />
                        <span className="truncate">{cat.label}</span>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-[#DC2626] group-hover:translate-x-0.5 transition-all shrink-0" />
                    </Link>
                  )
                })}
              </nav>
            </div>

            {/* Red "Déposer ma liste scolaire" button */}
            <div className="pt-3 border-t border-slate-100 mt-2">
              <a
                href="#whatsapp-list-banner"
                className="w-full flex items-center justify-center gap-2 h-10 px-3 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white font-bold text-xs uppercase tracking-wider transition-colors shadow-xs hover:shadow-sm"
              >
                <FileText className="w-4 h-4" />
                <span>Déposer ma liste scolaire</span>
              </a>
            </div>
          </div>

          {/* ── Col 2 (Center): Accessible Hero Carousel (6 cols) ───── */}
          <div
            className="lg:col-span-6 relative min-h-[380px] sm:min-h-[420px] rounded-2xl overflow-hidden shadow-md border border-[#0B2A5B]/30 group/hero focus-within:ring-2 focus-within:ring-[#0B2A5B]"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            onFocusCapture={() => setIsFocused(true)}
            onBlurCapture={() => setIsFocused(false)}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            role="region"
            aria-roledescription="carrousel"
            aria-label="Carrousel d'accueil"
          >
            {/* Slide Background Image & Mobile Alternative */}
            <AnimatePresence initial={false} custom={direction} mode="wait">
              <motion.div
                key={currentSlide.id || currentIndex}
                custom={direction}
                variants={
                  transitionType === "fondu"
                    ? {
                      enter: { opacity: 0 },
                      center: { opacity: 1 },
                      exit: { opacity: 0 },
                    }
                    : {
                      enter: (dir: number) => ({
                        x: dir > 0 ? "100%" : "-100%",
                        opacity: 0,
                      }),
                      center: { x: 0, opacity: 1 },
                      exit: (dir: number) => ({
                        x: dir > 0 ? "-100%" : "100%",
                        opacity: 0,
                      }),
                    }
                }
                initial="enter"
                animate="center"
                exit="exit"
                transition={{
                  duration: shouldReduceMotion ? 0 : 0.35,
                  ease: "easeInOut",
                }}
                className="absolute inset-0 flex flex-col justify-center px-14 sm:px-16 md:px-20 lg:px-24 py-8 sm:py-10 z-0"
              >
                {/* Background image container */}
                <div className="absolute inset-0 z-0 overflow-hidden bg-[#0B2A5B]">
                  {/* Desktop Image or Tasteful Gradient Fallback */}
                  {currentSlide.image_url ? (
                    <div className={`absolute inset-0 ${currentSlide.mobile_image_url ? "hidden sm:block" : "block"}`}>
                      <SafeImage
                        src={currentSlide.image_url}
                        alt={currentSlide.alt_text || currentSlide.title || "ProExcel Vitrine"}
                        fill
                        priority={currentIndex === 0}
                        sizes="(max-width: 1024px) 100vw, 50vw"
                        className="object-cover object-center"
                      />
                    </div>
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-[#071A3D] via-[#0B2A5B] to-[#123B7A]">
                      <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-3xl pointer-events-none" />
                      <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-[#DC2626]/10 rounded-full blur-3xl pointer-events-none" />
                    </div>
                  )}

                  {/* Mobile Image (if specified) */}
                  {currentSlide.mobile_image_url && (
                    <div className="sm:hidden absolute inset-0 block">
                      <SafeImage
                        src={currentSlide.mobile_image_url}
                        alt={currentSlide.alt_text || currentSlide.title || "ProExcel Vitrine"}
                        fill
                        priority={currentIndex === 0}
                        sizes="100vw"
                        className="object-cover object-center"
                      />
                    </div>
                  )}

                  {/* Overlay for legibility */}
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      backgroundColor: isDarkText ? "rgba(255,255,255," + (overlayPercent / 100) + ")" : "rgba(11,42,91," + (overlayPercent / 100) + ")",
                      backdropFilter: "blur(1px)",
                    }}
                    aria-hidden="true"
                  />
                  {/* Subtle directional gradient */}
                  <div
                    className={`absolute inset-0 pointer-events-none ${isDarkText
                        ? "bg-gradient-to-r from-white/90 via-white/70 to-transparent"
                        : "bg-gradient-to-r from-[#0B2A5B]/90 via-[#0B2A5B]/70 to-transparent"
                      }`}
                    aria-hidden="true"
                  />
                </div>

                {/* Content Overlay */}
                <div className={`relative z-10 max-w-lg ${isDarkText ? "text-slate-900" : "text-white"}`}>
                  {/* Eyebrow */}
                  <div
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-widest mb-3 sm:mb-4 border backdrop-blur-xs ${isDarkText
                        ? "bg-[#0B2A5B]/10 text-[#0B2A5B] border-[#0B2A5B]/20"
                        : "bg-white/15 text-[#EEF3FB] border-white/20"
                      }`}
                  >
                    <Sparkles className="w-3.5 h-3.5 shrink-0" />
                    <span>{currentSlide.eyebrow || "Fournitures & papeterie au meilleur prix"}</span>
                  </div>

                  {/* Title */}
                  <h1
                    className={`font-display font-bold text-2xl sm:text-4xl lg:text-5xl leading-tight mb-3 ${isDarkText ? "text-slate-900" : "text-white"
                      }`}
                  >
                    {currentSlide.title}
                  </h1>

                  {/* Subtitle */}
                  {currentSlide.subtitle && (
                    <p
                      className={`text-xs sm:text-sm leading-relaxed mb-6 max-w-md ${isDarkText ? "text-slate-700" : "text-white/85"
                        }`}
                    >
                      {currentSlide.subtitle}
                    </p>
                  )}

                  {/* CTAs (Up to 2) */}
                  <div className="flex flex-wrap items-center gap-3">
                    {currentSlide.cta_text && (
                      <Link
                        href={currentSlide.cta_link || "/boutique"}
                        className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-full bg-[#DC2626] hover:bg-[#B91C1C] text-white font-extrabold text-xs uppercase tracking-wider shadow-md hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200"
                      >
                        <span>{currentSlide.cta_text}</span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    )}

                    {currentSlide.cta2_text && (
                      <Link
                        href={currentSlide.cta2_link || "/meilleures-offres"}
                        className={`inline-flex items-center justify-center gap-2 h-11 px-6 rounded-full font-bold text-xs uppercase tracking-wider border transition-all duration-200 ${isDarkText
                            ? "border-slate-900/30 text-slate-900 hover:bg-slate-900/10"
                            : "border-white/40 text-white hover:bg-white/15"
                          }`}
                      >
                        <span>{currentSlide.cta2_text}</span>
                      </Link>
                    )}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Carousel Navigation: Left/Right Arrow Buttons (Visible on desktop/tablet, hidden on mobile for clean swipe+dots) */}
            {activeSlides.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={prevSlide}
                  aria-label="Diapositive précédente"
                  className="hidden sm:flex absolute left-3.5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/40 hover:bg-black/70 text-white items-center justify-center backdrop-blur-xs transition-all shadow-md focus:outline-hidden focus:ring-2 focus:ring-white cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={nextSlide}
                  aria-label="Diapositive suivante"
                  className="hidden sm:flex absolute right-3.5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/40 hover:bg-black/70 text-white items-center justify-center backdrop-blur-xs transition-all shadow-md focus:outline-hidden focus:ring-2 focus:ring-white cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>

                {/* Dots Pagination */}
                <div
                  className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/30 backdrop-blur-xs"
                  role="tablist"
                  aria-label="Sélection de diapositive"
                >
                  {activeSlides.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      role="tab"
                      aria-selected={currentIndex === idx}
                      aria-label={`Diapositive ${idx + 1} sur ${activeSlides.length}`}
                      onClick={() => goToSlide(idx)}
                      className={`h-2 rounded-full transition-all duration-300 focus:outline-hidden ${currentIndex === idx
                          ? "w-6 bg-white shadow-xs"
                          : "w-2 bg-white/40 hover:bg-white/70"
                        }`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>

          {/* ── Col 3 (Right): Two Equal-Height Side Promo Tiles (3 cols) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 lg:col-span-3 gap-4 lg:gap-4">

            {/* Promo Tile 1 */}
            <Link
              href={tile1?.link || "/meilleures-offres"}
              className="group relative rounded-2xl bg-white border border-[#E2E8F0] p-5 flex flex-col justify-between shadow-xs hover:shadow-md hover:border-[#0B2A5B]/40 hover:-translate-y-0.5 transition-all duration-200 min-h-[180px] lg:min-h-0 overflow-hidden"
            >
              {tile1?.image_url && (
                <div className="absolute inset-0 z-0 opacity-10 group-hover:opacity-15 transition-opacity">
                  <SafeImage
                    src={tile1.image_url}
                    alt={tile1.title || "Offre"}
                    fill
                    sizes="300px"
                    className="object-cover"
                  />
                </div>
              )}
              <div className="relative z-10">
                <span className="inline-block text-[10px] font-extrabold uppercase tracking-wider text-[#DC2626] bg-red-50 px-2.5 py-0.5 rounded-full mb-2 border border-red-100">
                  Offres Spéciales
                </span>
                <h3 className="font-display font-bold text-sm sm:text-base text-[#0B2A5B] leading-snug group-hover:text-[#DC2626] transition-colors">
                  {tile1?.title || "Meilleures Offres & Bons Plans"}
                </h3>
                <p className="text-xs text-[#475569] mt-1 line-clamp-2">
                  {tile1?.subtitle || "Remises et promotions exclusives sur vos fournitures et manuels"}
                </p>
              </div>

              <div className="relative z-10 flex items-center justify-between pt-3 mt-2 border-t border-slate-100">
                <span className="text-xs font-bold text-[#DC2626] flex items-center gap-1 group-hover:gap-1.5 transition-all">
                  <span>{tile1?.link_label || "Voir les offres"}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
                <div className="w-8 h-8 rounded-lg bg-red-50 text-[#DC2626] flex items-center justify-center group-hover:bg-[#DC2626] group-hover:text-white transition-colors">
                  <Sparkles className="w-4 h-4" />
                </div>
              </div>
            </Link>

            {/* Promo Tile 2 */}
            <Link
              href={tile2?.link || "/boutique"}
              className="group relative rounded-2xl bg-white border border-[#E2E8F0] p-5 flex flex-col justify-between shadow-xs hover:shadow-md hover:border-[#0B2A5B]/40 hover:-translate-y-0.5 transition-all duration-200 min-h-[180px] lg:min-h-0 overflow-hidden"
            >
              {tile2?.image_url && (
                <div className="absolute inset-0 z-0 opacity-10 group-hover:opacity-15 transition-opacity">
                  <SafeImage
                    src={tile2.image_url}
                    alt={tile2.title || "Livraison"}
                    fill
                    sizes="300px"
                    className="object-cover"
                  />
                </div>
              )}
              <div className="relative z-10">
                <span className="inline-block text-[10px] font-extrabold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full mb-2 border border-emerald-200">
                  Livraison Rapide
                </span>
                <h3 className="font-display font-bold text-sm sm:text-base text-[#0B2A5B] leading-snug group-hover:text-[#DC2626] transition-colors">
                  {tile2?.title || `Livraison offerte dès ${shippingInfo.freeShippingThreshold} DH`}
                </h3>
                <p className="text-xs text-[#475569] mt-1 line-clamp-2">
                  {tile2?.subtitle || `Partout au Maroc à domicile sous ${shippingInfo.deliveryDelay}.`}
                </p>
              </div>

              <div className="relative z-10 flex items-center justify-between pt-3 mt-2 border-t border-slate-100">
                <span className="text-xs font-bold text-[#DC2626] flex items-center gap-1 group-hover:gap-1.5 transition-all">
                  <span>{tile2?.link_label || "Commander"}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
                <div className="w-8 h-8 rounded-lg bg-[#EEF3FB] text-[#0B2A5B] flex items-center justify-center group-hover:bg-[#0B2A5B] group-hover:text-white transition-colors">
                  <Truck className="w-4 h-4" />
                </div>
              </div>
            </Link>

          </div>

        </div>

      </div>
    </section>
  )
}

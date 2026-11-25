"use client"

import Link from "next/link"
import { ArrowRight, BookOpen, Sparkles } from "lucide-react"
import { promoBannerConfig } from "@/lib/site-config"

export function HomePromoBanner() {
  // Config flag with start/end dates so banner hides automatically when expired
  if (!promoBannerConfig.enabled) {
    return null
  }

  const now = new Date()
  if (promoBannerConfig.startDate && new Date(promoBannerConfig.startDate) > now) {
    return null
  }
  if (promoBannerConfig.endDate && new Date(promoBannerConfig.endDate) < now) {
    return null
  }

  return (
    <section
      className="py-10 bg-white border-t border-[#E2E8F0]"
      aria-label="Promotions et réductions"
    >
      <div className="container-site">
        <Link
          href="/meilleures-offres"
          className="group relative flex flex-col lg:flex-row items-center justify-between overflow-hidden rounded-3xl bg-gradient-to-r from-[#071A3D] via-[#0B2A5B] to-[#123B7A] px-8 py-8 sm:py-10 lg:px-12 gap-6 shadow-md hover:shadow-xl transition-all duration-300 border border-[#0B2A5B]"
          aria-label="Découvrir toutes les promotions"
        >
          {/* Subtle Background Watermark */}
          <BookOpen
            className="w-72 h-72 text-white/[0.04] absolute -right-6 -bottom-10 pointer-events-none rotate-12"
            aria-hidden="true"
          />

          {/* Left Block: Heading & Teaser Description (Evergreen, no hard-coded stats) */}
          <div className="relative z-10 text-center lg:text-left max-w-xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 backdrop-blur-xs text-white text-[10px] sm:text-[11px] font-extrabold uppercase tracking-widest mb-3">
              <Sparkles className="w-3.5 h-3.5 text-white" />
              <span>Fournitures &amp; papeterie au meilleur prix</span>
            </div>

            <h2 className="font-display text-white text-2xl sm:text-3xl lg:text-4xl font-bold leading-tight mb-2">
              Promotions &amp; Réductions
            </h2>

            <p className="text-white/85 text-xs sm:text-sm md:text-base leading-relaxed">
              Bénéficiez de remises avantageuses sur une sélection rigoureuse de cahiers, stylos, calculatrices et fournitures scolaires de qualité.
            </p>
          </div>

          {/* Right Red CTA Button */}
          <div className="relative z-10 shrink-0">
            <span className="inline-flex items-center justify-center gap-2.5 h-12 px-7 rounded-full bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs sm:text-sm font-extrabold uppercase tracking-wider shadow-md hover:shadow-lg hover:scale-105 active:scale-95 transition-all duration-200">
              <span>Voir les promotions</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-200" />
            </span>
          </div>
        </Link>
      </div>
    </section>
  )
}

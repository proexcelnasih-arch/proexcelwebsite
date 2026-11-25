"use client"

import Link from "next/link"
import { motion, useReducedMotion } from "framer-motion"
import { SafeImage } from "@/components/ui/SafeImage"
import type { Brand } from "@/types"
import { HAS_OFFICIAL_PARTNERSHIPS } from "@/lib/site-config"

const DEFAULT_BRANDS = [
  { name: "Clairefontaine", slug: "clairefontaine", specialty: "Cahiers & Papeterie", logo_url: null },
  { name: "BIC", slug: "bic", specialty: "Stylos & Écriture", logo_url: null },
  { name: "Faber-Castell", slug: "faber-castell", specialty: "Beaux-Arts & Dessin", logo_url: null },
  { name: "Maped", slug: "maped", specialty: "Traçage & Géométrie", logo_url: null },
  { name: "Oxford", slug: "oxford", specialty: "Cahiers & Classeurs", logo_url: null },
  { name: "Casio", slug: "casio", specialty: "Calculatrices", logo_url: null },
  { name: "Stabilo", slug: "stabilo", specialty: "Surligneurs & Feutres", logo_url: null },
  { name: "Pilot", slug: "pilot", specialty: "Stylos & Écriture", logo_url: null },
]

export function HomeBrands({
  brands,
  eyebrow,
  title,
  subtitle,
}: {
  brands?: Brand[]
  eyebrow?: string | null
  title?: string | null
  subtitle?: string | null
}) {
  const shouldReduceMotion = useReducedMotion()
  const fallbackSpecialty = HAS_OFFICIAL_PARTNERSHIPS ? "Marque Partenaire" : "Marque de référence"

  // Ensure exactly 8 balanced brands so a single row of 8 is formed on desktop
  const rawList = (brands && brands.length > 0)
    ? brands.map((b) => ({
      name: b.name,
      slug: b.slug,
      specialty: b.description || fallbackSpecialty,
      logo_url: b.logo_url ?? null,
    }))
    : DEFAULT_BRANDS

  // If DB returned fewer than 8, supplement from DEFAULT_BRANDS to reach 8
  const displayBrands = [...rawList]
  for (const db of DEFAULT_BRANDS) {
    if (displayBrands.length >= 8) break
    if (!displayBrands.some((b) => b.slug === db.slug || b.name.toLowerCase() === db.name.toLowerCase())) {
      displayBrands.push(db)
    }
  }
  const finalBrands = displayBrands.slice(0, 8)

  return (
    <motion.section
      initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
      whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4 }}
      className="relative py-12 lg:py-16 bg-gradient-to-b from-[#F0F4FA] via-[#EEF3FB] to-[#F0F4FA] border-b border-[#E2E8F0] overflow-hidden"
      aria-labelledby="brands-heading"
    >
      {/* Two Ambient Blurred Tinted Blobs for Genuine Glass Refraction Depth */}
      <div
        className="absolute -top-16 -left-16 w-80 h-80 bg-[#0B2A5B]/12 rounded-full blur-3xl pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute -bottom-16 -right-16 w-96 h-96 bg-[#DC2626]/10 rounded-full blur-3xl pointer-events-none"
        aria-hidden="true"
      />

      <div className="container-site relative z-10">
        {/* Section Heading */}
        <div className="text-center max-w-xl mx-auto mb-9">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#0B2A5B] mb-1.5">
            {eyebrow || "Nos marques"}
          </p>
          <h2 id="brands-heading" className="text-2xl sm:text-3xl font-display font-bold text-[#0F172A] tracking-tight">
            {title || "Les grandes marques de référence"}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-md mx-auto">
            {subtitle || "Marques de référence sélectionnées pour vous"}
          </p>
        </div>

        {/* Brand Logos Glass Grid: 8 cols on desktop, 4 on tablet, 2 on mobile */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 sm:gap-4 items-stretch">
          {finalBrands.map((brand, index) => (
            <motion.div
              key={brand.slug || brand.name}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
              whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: index * 0.03 }}
              className="h-full"
            >
              <Link
                href={`/boutique?brand=${encodeURIComponent(brand.slug)}`}
                className="group relative flex flex-col items-center justify-center p-3 sm:p-3.5 h-full min-h-[96px] sm:min-h-[108px] rounded-2xl bg-white/60 backdrop-blur-xl border border-white/70 shadow-lg hover:bg-white/85 hover:border-[#0B2A5B]/30 hover:shadow-xl hover:-translate-y-1 active:translate-y-0 transition-all duration-300 text-center"
                aria-label={`Découvrir les produits ${brand.name}`}
                title={`Découvrir tous les articles ${brand.name}`}
              >
                {/* Brand Logo if available, else Typographic Wordmark */}
                {brand.logo_url ? (
                  <div className="relative w-full h-8 sm:h-9 flex items-center justify-center mb-1">
                    <SafeImage
                      src={brand.logo_url}
                      alt={brand.name}
                      fill
                      sizes="120px"
                      className="object-contain filter grayscale group-hover:grayscale-0 transition-all duration-300"
                    />
                  </div>
                ) : (
                  <span className="font-display font-black text-sm sm:text-base text-[#0B2A5B] group-hover:text-[#DC2626] transition-colors tracking-tight leading-tight">
                    {brand.name}
                  </span>
                )}

                {/* Brand Specialty / Category Tag (Not truncated, max 2 lines, hidden when empty) */}
                {brand.specialty?.trim() ? (
                  <span className="text-[10px] text-slate-500 group-hover:text-slate-700 font-medium mt-1 line-clamp-2 max-w-full block leading-tight transition-colors">
                    {brand.specialty}
                  </span>
                ) : null}

                {/* Subtle Glass Highlight Corner */}
                <div
                  className="absolute inset-0 rounded-2xl pointer-events-none border border-transparent group-hover:border-[#0B2A5B]/15 transition-colors"
                  aria-hidden="true"
                />
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.section>
  )
}

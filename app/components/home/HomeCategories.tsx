"use client"

import Link from "next/link"
import { BookOpen, PenLine, Ruler, Palette, Book, Briefcase, Package, ArrowRight, Sparkles, LucideIcon } from "lucide-react"
import { motion, useReducedMotion } from "framer-motion"
import { SafeImage } from "@/components/ui/SafeImage"
import { SectionHeader } from "@/components/ui/SectionHeader"
import type { Category } from "@/types"

const ICON_MAP: Record<string, LucideIcon> = {
  BookOpen,
  PenLine,
  Ruler,
  Palette,
  Book,
  Briefcase,
  Package,
}

const CATEGORY_IMAGES: Record<string, string> = {
  "livres-scolaires": "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=600&auto=format&fit=crop&q=80",
  "papeterie": "https://images.unsplash.com/photo-1544816155-12df9643f363?w=600&auto=format&fit=crop&q=80",
  "fournitures-scolaires": "https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=600&auto=format&fit=crop&q=80",
  "arts-creativite": "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=600&auto=format&fit=crop&q=80",
  "livres": "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600&auto=format&fit=crop&q=80",
  "bureau": "https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=600&auto=format&fit=crop&q=80",
}

export function HomeCategories({
  categories,
  eyebrow,
  title,
  subtitle,
  linkLabel,
  href,
}: {
  categories?: Category[]
  eyebrow?: string | null
  title?: string | null
  subtitle?: string | null
  linkLabel?: string | null
  href?: string
}) {
  // Filter active root categories marked show_on_home
  const filtered = (categories && categories.length > 0)
    ? categories.filter((c) => c.show_on_home !== false)
    : []

  // If categories are passed from Supabase, map them; otherwise use default fallback list
  const displayCategories = filtered.length > 0
    ? filtered.map((c) => {
        const IconComponent = (c.icon && ICON_MAP[c.icon]) ? ICON_MAP[c.icon] : BookOpen
        // Clearly differentiate Manuels scolaires vs Lecture & Romans
        let displayName = c.name
        let displayDesc = c.subtitle || c.description || "Découvrir la sélection"
        if (c.slug === "livres-scolaires" || c.name.toLowerCase() === "livres scolaires") {
          displayName = "Manuels scolaires"
          displayDesc = c.subtitle || "Primaire, Collège, Lycée"
        } else if (c.slug === "livres" || c.name.toLowerCase() === "livres") {
          displayName = "Lecture & Romans"
          displayDesc = c.subtitle || "Romans, littérature & jeunesse"
        }

        return {
          name: displayName,
          description: displayDesc,
          href: `/category/${c.slug}`,
          Icon: IconComponent,
          image: c.image_url || CATEGORY_IMAGES[c.slug] || "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=600&auto=format&fit=crop&q=80",
        }
      })
    : [
        {
          name: "Manuels scolaires",
          description: "Primaire, Collège, Lycée",
          href: "/category/livres-scolaires",
          Icon: BookOpen,
          image: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=600&auto=format&fit=crop&q=80",
        },
        {
          name: "Papeterie",
          description: "Cahiers, stylos, classeurs",
          href: "/category/papeterie",
          Icon: PenLine,
          image: "https://images.unsplash.com/photo-1544816155-12df9643f363?w=600&auto=format&fit=crop&q=80",
        },
        {
          name: "Fournitures Scolaires",
          description: "Géométrie, calculatrices, trousses",
          href: "/category/fournitures-scolaires",
          Icon: Ruler,
          image: "https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=600&auto=format&fit=crop&q=80",
        },
        {
          name: "Arts & Créativité",
          description: "Dessin, peinture, loisirs créatifs",
          href: "/category/arts-creativite",
          Icon: Palette,
          image: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=600&auto=format&fit=crop&q=80",
        },
        {
          name: "Lecture & Romans",
          description: "Romans, culture, jeunesse",
          href: "/category/livres",
          Icon: Book,
          image: "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600&auto=format&fit=crop&q=80",
        },
        {
          name: "Bureau",
          description: "Organisation, classeurs, matériel pro",
          href: "/category/bureau",
          Icon: Briefcase,
          image: "https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=600&auto=format&fit=crop&q=80",
        },
        {
          name: "Voir tout le catalogue",
          description: "Tous les rayons & sélections",
          href: "/boutique",
          Icon: ArrowRight,
          image: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=600&auto=format&fit=crop&q=80",
        },
      ]

  // Balanced grid: ensure a complete 4-col row (multiples of 4 or 8)
  if (displayCategories.length === 7) {
    displayCategories.push({
      name: "Promotions & Offres",
      description: "Bons plans & prix réduits",
      href: "/meilleures-offres",
      Icon: Sparkles,
      image: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=600&auto=format&fit=crop&q=80",
    })
  }

  const shouldReduceMotion = useReducedMotion()

  return (
    <section
      className="py-10 lg:py-16 bg-[#F6F8FC] border-b border-[#E2E8F0]"
      aria-labelledby="categories-heading"
    >
      <div className="container-site">
        {/* Header */}
        <SectionHeader
          id="categories-heading"
          eyebrow={eyebrow || "Explorer le catalogue"}
          title={title || "Nos catégories"}
          subtitle={subtitle || undefined}
          href={href || "/boutique"}
          linkLabel={linkLabel || "Toutes les catégories"}
        />

        {/* Category Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-5">
          {displayCategories.map((cat, index) => (
            <motion.div
              key={cat.href}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
              whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: index * 0.04 }}
              whileHover={shouldReduceMotion ? undefined : { y: -4 }}
            >
              <Link
                href={cat.href}
                className="group block"
              >
                <div className="relative rounded-2xl overflow-hidden bg-slate-900 border border-[#E2E8F0] shadow-xs group-hover:shadow-md group-hover:border-[#0B2A5B]/50 transition-all duration-300">
                  {/* Photo container (fixed aspect ratio) */}
                  <div className="relative h-44 sm:h-52 w-full overflow-hidden">
                    <SafeImage
                      src={cat.image}
                      alt={cat.name}
                      fill
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                      className="object-cover object-center group-hover:scale-108 transition-transform duration-500 ease-out opacity-85 group-hover:opacity-95"
                    />
                    {/* Subtle dark gradient overlay so white text stays crisp */}
                    <div
                      className="absolute inset-0 bg-gradient-to-t from-[#071A3D]/90 via-[#071A3D]/40 to-transparent pointer-events-none"
                      aria-hidden="true"
                    />

                    {/* Icon badge floating top-right */}
                    <div className="absolute top-3 right-3 w-8 h-8 rounded-lg bg-white/20 backdrop-blur-md border border-white/25 flex items-center justify-center text-white group-hover:bg-[#0B2A5B] group-hover:border-[#0B2A5B] group-hover:scale-110 transition-all duration-200 pointer-events-none">
                      <cat.Icon className="w-4 h-4" strokeWidth={2} />
                    </div>

                    {/* Bottom Text Content (Overlaid on photo) */}
                    <div className="absolute bottom-0 inset-x-0 p-3.5 sm:p-4 text-white pointer-events-none">
                      <h3 className="font-display font-bold text-sm sm:text-base leading-snug group-hover:text-white transition-colors">
                        {cat.name}
                      </h3>
                      <p className="text-[11px] sm:text-xs text-white/80 mt-0.5 line-clamp-1">
                        {cat.description}
                      </p>
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

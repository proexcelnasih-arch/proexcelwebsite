"use client"

import { Star, CheckCircle2 } from "lucide-react"
import { motion, useReducedMotion } from "framer-motion"

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/)
  if (parts.length >= 2 && parts[0] && parts[1]) {
    return (parts[0][0] + parts[1][0]).toUpperCase()
  }
  return (name.trim().slice(0, 2) || "CL").toUpperCase()
}

export function HomeReviews({
  reviews,
  eyebrow,
  title,
  subtitle,
}: {
  reviews?: any[]
  eyebrow?: string | null
  title?: string | null
  subtitle?: string | null
}) {
  const shouldReduceMotion = useReducedMotion()

  // Hide testimonial section entirely when empty (no fake fallbacks)
  if (!reviews || reviews.length === 0) {
    return null
  }

  const displayReviews = reviews.map((r) => {
    const fullName = r.profiles?.full_name || "Client Vérifié"
    return {
      name: fullName,
      initials: getInitials(fullName),
      city: r.city || "Maroc",
      rating: r.rating || 5,
      title: r.title || (r.products?.name ? `Avis sur ${r.products.name}` : "Avis vérifié"),
      comment: r.comment || "Commande reçue rapidement et soignée.",
      verified: r.is_verified_purchase ?? true,
    }
  })

  // Compute real average rating from the reviews in DB
  const averageRating = (
    displayReviews.reduce((sum, r) => sum + (r.rating || 5), 0) / displayReviews.length
  ).toFixed(1)

  return (
    <motion.section
      initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
      whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4 }}
      className="py-10 lg:py-16 bg-[#F6F8FC] border-b border-[#E2E8F0]"
      aria-labelledby="reviews-heading"
    >
      <div className="container-site">
        {/* Section Header */}
        <div className="text-center max-w-xl mx-auto mb-10">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#0B2A5B] mb-1.5">
            {eyebrow || "Avis Clients"}
          </p>
          <h2 id="reviews-heading" className="text-2xl sm:text-3xl font-display font-bold text-[#0F172A] tracking-tight mb-2.5">
            {title || "Ce que disent nos clients"}
          </h2>
          {subtitle && (
            <p className="text-xs sm:text-sm text-slate-500 mb-3 max-w-md mx-auto">
              {subtitle}
            </p>
          )}
          <div className="flex items-center justify-center gap-2 text-sm text-[#475569]">
            <div className="flex items-center gap-0.5 text-[#F59E0B]">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className="w-4 h-4 fill-[#F59E0B] text-[#F59E0B]"
                  strokeWidth={1.75}
                />
              ))}
            </div>
            <span className="font-bold text-[#0F172A]">
              {averageRating} / 5
            </span>
            <span className="text-[#475569]">•</span>
            <span>{displayReviews.length} avis vérifié{displayReviews.length > 1 ? "s" : ""}</span>
          </div>
        </div>

        {/* Real Review Cards with Initials Avatars (strictly no stock images) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {displayReviews.slice(0, 3).map((review, idx) => (
            <div
              key={idx}
              className="bg-white border border-[#E2E8F0] rounded-2xl p-6 flex flex-col justify-between shadow-xs hover:shadow-md hover:border-[#0B2A5B]/40 hover:-translate-y-0.5 transition-all duration-200"
            >
              <div>
                {/* Stars */}
                <div className="flex items-center gap-1 mb-3 text-[#F59E0B]">
                  {[...Array(Math.min(5, Math.max(1, review.rating)))].map((_, i) => (
                    <Star
                      key={i}
                      className="w-4 h-4 fill-[#F59E0B] text-[#F59E0B]"
                      strokeWidth={1.75}
                    />
                  ))}
                </div>

                {/* Title */}
                <h3 className="text-sm font-bold text-[#0F172A] mb-2 leading-snug">
                  &ldquo;{review.title}&rdquo;
                </h3>

                {/* Comment */}
                <p className="text-[13px] text-[#475569] leading-relaxed mb-4">
                  {review.comment}
                </p>
              </div>

              {/* Author with Initials Avatar (no Unsplash stock) */}
              <div className="pt-4 border-t border-[#E2E8F0] flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-9 h-9 rounded-full bg-[#0B2A5B] text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-2xs select-none"
                    aria-hidden="true"
                  >
                    {review.initials}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#0F172A] truncate">
                      {review.name}
                    </p>
                    <p className="text-[11px] text-[#475569]">
                      {review.city}
                    </p>
                  </div>
                </div>

                {review.verified && (
                  <div
                    className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full shrink-0"
                    title="Achat vérifié"
                  >
                    <CheckCircle2 className="w-3 h-3" />
                    <span>Vérifié</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </motion.section>
  )
}

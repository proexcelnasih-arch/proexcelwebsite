import type { Metadata } from "next"
import { HomeHero } from "@/components/home/HomeHero"
import { HomeShippingBar } from "@/components/home/HomeShippingBar"
import { HomeCategories } from "@/components/home/HomeCategories"
import { HomeWhatsAppListBanner } from "@/components/home/HomeWhatsAppListBanner"
import {
  HomeBestSellers,
  HomeNewArrivals,
  HomeBestOffers,
} from "@/components/home/HomeProductSections"
import { HomeBrands } from "@/components/home/HomeBrands"
import { HomeReviews } from "@/components/home/HomeReviews"
import { HomeFAQ } from "@/components/home/HomeFAQ"
import { HomeNewsletter } from "@/components/home/HomeNewsletter"
import {
  getRootCategories,
  getBestsellerProducts,
  getNewArrivalProducts,
  getBestOfferProducts,
  getBrands,
  getHeroSlides,
  getPromoTiles,
  getApprovedReviews,
  getHomepageSections,
  getServiceItems,
  getSliderSettings,
  getHomeFaqItems,
} from "@/lib/supabase/queries"
import { brandName, phone, whatsappNumber, email, address, socialUrls } from "@/lib/site-config"

export const metadata: Metadata = {
  title: {
    absolute: "ProExcel — Librairie & Papeterie Premium au Maroc",
  },
  description:
    "Achetez vos livres scolaires, papeterie de marque et fournitures scolaires au Maroc. Livraison rapide à domicile, paiement à la livraison.",
  openGraph: {
    siteName: brandName,
    title: "ProExcel — Librairie & Papeterie Premium au Maroc",
    description:
      "Achetez vos livres scolaires, papeterie de marque et fournitures scolaires au Maroc. Livraison rapide à domicile, paiement à la livraison.",
  },
}

export const dynamic = "force-dynamic"

export default async function HomePage() {
  const [
    categories,
    bestSellers,
    newArrivals,
    brands,
    heroSlides,
    promoTiles,
    reviews,
    sections,
    serviceItems,
    sliderSettings,
    homeFaqItems,
  ] = await Promise.all([
    getRootCategories(),
    getBestsellerProducts(12),
    getNewArrivalProducts(12),
    getBrands(),
    getHeroSlides(),
    getPromoTiles(),
    getApprovedReviews(6),
    getHomepageSections(),
    getServiceItems(),
    getSliderSettings(),
    getHomeFaqItems(6),
  ])

  // TASK 5: Strict deduplication across "Produits en Tendance", "Nouveautés" and "Meilleures offres"
  // (a product appears in one section only on the homepage)
  const seenIds = new Set<string>()

  const uniqueBestSellers = bestSellers.filter((p) => {
    if (seenIds.has(p.id)) return false
    seenIds.add(p.id)
    return true
  })

  const uniqueNewArrivals = newArrivals.filter((p) => {
    if (seenIds.has(p.id)) return false
    seenIds.add(p.id)
    return true
  })

  // Fetch best offers excluding all already displayed product IDs
  const bestOffersRaw = await getBestOfferProducts(Array.from(seenIds), 12)
  const uniqueBestOffers = bestOffersRaw.filter((p) => {
    if (seenIds.has(p.id)) return false
    seenIds.add(p.id)
    return true
  })

  // Compute real max discount for promo banner
  const maxDiscount =
    uniqueBestOffers.length > 0
      ? Math.max(...uniqueBestOffers.map((o) => o.discount_percentage ?? 0), 20)
      : 20

  // TASK 8: Organization + WebSite JSON-LD structured data on homepage
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://proexcel.ma"
  const homepageJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${siteUrl}/#organization`,
        name: brandName,
        url: siteUrl,
        logo: `${siteUrl}/icon.png`,
        email: email,
        telephone: `+${whatsappNumber}`,
        address: {
          "@type": "PostalAddress",
          addressLocality: address,
          addressCountry: "MA",
        },
        sameAs: [socialUrls.instagram, socialUrls.facebook].filter(Boolean),
        contactPoint: [
          {
            "@type": "ContactPoint",
            telephone: `+${whatsappNumber}`,
            contactType: "customer service",
            availableLanguage: ["French", "Arabic"],
          },
        ],
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        url: siteUrl,
        name: brandName,
        description: "Librairie, papeterie et fournitures scolaires au Maroc.",
        publisher: {
          "@id": `${siteUrl}/#organization`,
        },
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${siteUrl}/recherche?q={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        },
      },
    ],
  }

  return (
    <div className="flex flex-col w-full">
      {/* Structured Data: Organization + WebSite */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homepageJsonLd) }}
      />

      {/* Dynamic Ordered Homepage Sections */}
      {sections
        .filter((sec) => sec.is_visible !== false)
        .sort((a, b) => a.sort_order - b.sort_order)
        .map((sec) => {
          switch (sec.key) {
            case "hero":
              return (
                <HomeHero
                  key={sec.id || sec.key}
                  slides={heroSlides}
                  promoTiles={promoTiles}
                  categories={categories}
                  sliderSettings={sliderSettings}
                />
              )
            case "benefits":
              return <HomeShippingBar key={sec.id || sec.key} items={serviceItems} />
            case "categories":
              return (
                <HomeCategories
                  key={sec.id || sec.key}
                  categories={categories}
                  eyebrow={sec.eyebrow}
                  title={sec.title}
                  subtitle={sec.subtitle}
                  linkLabel={sec.config?.link_text}
                />
              )
            case "whatsapp_banner":
              return (
                <HomeWhatsAppListBanner
                  key={sec.id || sec.key}
                  eyebrow={sec.eyebrow}
                  title={sec.title}
                  subtitle={sec.subtitle}
                  step1={sec.config?.step1}
                  step2={sec.config?.step2}
                  buttonText={sec.config?.button_text}
                  customNumber={sec.config?.whatsapp_number}
                />
              )
            case "bestsellers":
              return (
                <HomeBestSellers
                  key={sec.id || sec.key}
                  products={uniqueBestSellers}
                  eyebrow={sec.eyebrow}
                  title={sec.title}
                  subtitle={sec.subtitle}
                />
              )
            case "new_arrivals":
              return (
                <HomeNewArrivals
                  key={sec.id || sec.key}
                  products={uniqueNewArrivals}
                  eyebrow={sec.eyebrow}
                  title={sec.title}
                  subtitle={sec.subtitle}
                />
              )
            case "best_offers":
              return (
                <HomeBestOffers
                  key={sec.id || sec.key}
                  products={uniqueBestOffers}
                  eyebrow={sec.eyebrow}
                  title={sec.title}
                  subtitle={sec.subtitle}
                />
              )
            case "brands":
              return (
                <HomeBrands
                  key={sec.id || sec.key}
                  brands={brands}
                  eyebrow={sec.eyebrow}
                  title={sec.title}
                  subtitle={sec.subtitle}
                />
              )
            case "reviews":
              return (
                <HomeReviews
                  key={sec.id || sec.key}
                  reviews={reviews}
                  eyebrow={sec.eyebrow}
                  title={sec.title}
                  subtitle={sec.subtitle}
                />
              )
            case "faq":
              return (
                <HomeFAQ
                  key={sec.id || sec.key}
                  eyebrow={sec.eyebrow}
                  title={sec.title}
                  subtitle={sec.subtitle}
                  items={homeFaqItems}
                />
              )
            case "newsletter":
              return (
                <HomeNewsletter
                  key={sec.id || sec.key}
                  eyebrow={sec.eyebrow}
                  title={sec.title}
                  subtitle={sec.subtitle}
                />
              )
            default:
              return null
          }
        })}
    </div>
  )
}

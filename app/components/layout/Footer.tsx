import Link from "next/link"
import { Phone, MessageCircle, Mail, MapPin, Clock } from "lucide-react"
import { STORE_INFO, SOCIAL_LINKS } from "@/lib/navigation"
import {
  phone as configPhone,
  whatsappNumber,
  brandName,
  socialUrls,
  email as configEmail,
  address as configAddress,
  hoursText as configHours,
} from "@/lib/site-config"
import { PeLogo } from "./Navbar"

const footerLinks = {
  shop: {
    title: "Boutique",
    links: [
      { label: "Tous les produits", href: "/boutique" },
      { label: "Meilleures ventes", href: "/boutique?sort=bestselling" },
      { label: "Nouveautés", href: "/nouveautes" },
      { label: "Meilleures offres", href: "/meilleures-offres" },
    ],
  },
  categories: {
    title: "Catégories",
    links: [
      { label: "Manuels scolaires", href: "/category/livres-scolaires" },
      { label: "Lecture & Romans", href: "/category/livres" },
      { label: "Papeterie", href: "/category/papeterie" },
      { label: "Fournitures Scolaires", href: "/category/fournitures-scolaires" },
      { label: "Bureau", href: "/category/bureau" },
      { label: "Arts & Créativité", href: "/category/arts-creativite" },
    ],
  },
  help: {
    title: "Aide & Support",
    links: [
      { label: "Contact", href: "/contact" },
      { label: "FAQ", href: "/faq" },
      { label: "Livraison", href: "/livraison" },
      { label: "Retours", href: "/retours" },
      { label: "Suivre ma commande", href: "/suivre-commande" },
    ],
  },
}

// ── Outline Social Icons (Brand color only on hover) ─────────
function InstagramIcon({ className = "w-4.5 h-4.5" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  )
}

function FacebookIcon({ className = "w-4.5 h-4.5" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  )
}

function WhatsAppOutlineIcon({ className = "w-4.5 h-4.5" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
    </svg>
  )
}

function TikTokIcon({ className = "w-4.5 h-4.5" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
    </svg>
  )
}

export function Footer({
  logoUrl,
  storeSettings,
  publishedPages = [],
}: {
  logoUrl?: string | null
  storeSettings?: any
  publishedPages?: { slug: string; title: string; is_published: boolean }[]
} = {}) {
  const footerConfig = storeSettings?.footer_config || {}
  const phone = storeSettings?.contact_phone?.trim() || configPhone
  const whatsappClean = (storeSettings?.whatsapp_number?.trim() || (storeSettings?.social_links as any)?.whatsapp?.trim() || whatsappNumber).replace(/[^0-9]/g, "")
  const storeName = storeSettings?.store_name?.trim() || brandName
  const email = storeSettings?.contact_email?.trim() || configEmail
  const address = storeSettings?.address?.trim() || configAddress
  const openingHours = storeSettings?.opening_hours?.trim() || configHours
  const copyrightNotice = footerConfig.copyright_text
    ? (footerConfig.copyright_text.includes("©") ? footerConfig.copyright_text : `© ${new Date().getFullYear()} ${storeName}. ${footerConfig.copyright_text}`)
    : `© ${new Date().getFullYear()} ${storeName}.`

  const instagramUrl = storeSettings?.social_links?.instagram || socialUrls.instagram
  const facebookUrl = storeSettings?.social_links?.facebook || socialUrls.facebook
  const tiktokUrl = storeSettings?.social_links?.tiktok || socialUrls.tiktok
  const showSocials = footerConfig.show_socials !== false
  const showContactCard = footerConfig.show_contact_card !== false

  // Amendment C: Check which legal pages are published to hide unpublished draft links
  const isPagePublished = (slug: string) => {
    return publishedPages.some((p) => p.slug === slug && p.is_published)
  }

  const legalLinks = [
    { label: "Mentions légales", href: "/mentions-legales", slug: "mentions-legales" },
    { label: "Confidentialité", href: "/confidentialite", slug: "confidentialite" },
    { label: "CGV", href: "/cgv", slug: "cgv" },
    { label: "À propos", href: "/a-propos", slug: "a-propos" },
  ].filter((link) => isPagePublished(link.slug))

  return (
    <footer
      className="bg-[#071A3D] text-white border-t border-[#0B2A5B]"
      role="contentinfo"
      aria-label="Pied de page"
    >
      {/* Main footer section */}
      <div className="container-site py-12 lg:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-12 gap-8 lg:gap-10 items-start">

          {/* Column 1: Logo & Social Media Icons (3 cols) */}
          <div className="lg:col-span-3 flex flex-col gap-6">
            <Link href="/" aria-label="Accueil ProExcel">
              <PeLogo className="h-10" logoUrl={logoUrl} forceWhite />
            </Link>
            <p className="text-sm text-slate-300 leading-relaxed max-w-[240px]">
              Librairie &amp; papeterie de référence au Maroc. Fournitures scolaires, livres et matériel de bureau livrés partout au Maroc.
            </p>

            {/* Social Icons on navy-950 bg */}
            <div className="flex items-center gap-3">
              {instagramUrl && (
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center w-10 h-10 rounded-full border border-white/20 text-slate-300 hover:border-white hover:text-white hover:bg-white/10 transition-all duration-200"
                  aria-label="Instagram ProExcel"
                >
                  <InstagramIcon />
                </a>
              )}
              {facebookUrl && (
                <a
                  href={facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center w-10 h-10 rounded-full border border-white/20 text-slate-300 hover:border-white hover:text-white hover:bg-white/10 transition-all duration-200"
                  aria-label="Facebook ProExcel"
                >
                  <FacebookIcon />
                </a>
              )}
              <a
                href={`https://wa.me/${whatsappClean}?text=Bonjour%20ProExcel`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center w-10 h-10 rounded-full border border-white/20 text-slate-300 hover:border-[#25D366] hover:text-[#25D366] hover:bg-white/10 transition-all duration-200"
                aria-label="WhatsApp ProExcel"
              >
                <WhatsAppOutlineIcon />
              </a>
              {tiktokUrl && (
                <a
                  href={tiktokUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center w-10 h-10 rounded-full border border-white/20 text-slate-300 hover:border-white hover:text-white hover:bg-white/10 transition-all duration-200"
                  aria-label="TikTok ProExcel"
                >
                  <TikTokIcon />
                </a>
              )}
            </div>
          </div>

          {/* Column 2: Boutique (2 cols) */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">
              {footerLinks.shop.title}
            </h3>
            <ul className="flex flex-col gap-2.5">
              {footerLinks.shop.links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm font-medium text-slate-300 hover:text-white transition-colors duration-150"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Catégories (2 cols) */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">
              {footerLinks.categories.title}
            </h3>
            <ul className="flex flex-col gap-2.5">
              {footerLinks.categories.links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm font-medium text-slate-300 hover:text-white transition-colors duration-150"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Aide & Support (2 cols) */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">
              {footerLinks.help.title}
            </h3>
            <ul className="flex flex-col gap-2.5">
              {footerLinks.help.links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm font-medium text-slate-300 hover:text-white transition-colors duration-150"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 5: Contact Block (3 cols) */}
          <div className="lg:col-span-3 flex flex-col gap-3 pt-2 sm:pt-0">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-widest text-slate-300 block mb-1">
                Besoin d&apos;aide ?
              </span>
              <p className="text-xs text-slate-300 leading-relaxed">
                Notre équipe vous accompagne du lundi au samedi.
              </p>
            </div>

            {/* Phone */}
            <a
              href={`tel:${phone}`}
              className="flex items-center gap-3 p-2.5 rounded-xl bg-white/10 hover:bg-white/15 transition-all duration-150 group border border-white/10 hover:border-white/20"
            >
              <div className="w-8 h-8 rounded-full bg-white/15 text-white flex items-center justify-center shrink-0 group-hover:bg-white/25 transition-colors">
                <Phone className="w-4 h-4" strokeWidth={2} />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Téléphone</span>
                <span className="text-xs font-bold text-white tracking-tight truncate">
                  {phone}
                </span>
              </div>
            </a>

            {/* WhatsApp */}
            <a
              href={`https://wa.me/${whatsappClean}?text=Bonjour%20${encodeURIComponent(storeName)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 p-2.5 rounded-xl border border-[#25D366]/40 bg-[#25D366]/10 hover:bg-[#25D366]/20 hover:border-[#25D366] transition-all duration-200 group"
            >
              <div className="w-8 h-8 rounded-full bg-[#25D366] text-white flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                <MessageCircle className="w-4 h-4" strokeWidth={2} />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">WhatsApp direct</span>
                <span className="text-xs font-bold text-white group-hover:text-[#25D366] transition-colors truncate">
                  Discuter avec un conseiller
                </span>
              </div>
            </a>

            {/* Email */}
            {email && (
              <a
                href={`mailto:${email}`}
                className="flex items-center gap-2 text-xs text-slate-300 hover:text-white transition-colors pt-1"
              >
                <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate">{email}</span>
              </a>
            )}

            {/* Address */}
            {address && (
              <div className="flex items-start gap-2 text-xs text-slate-300">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                <span>{address}</span>
              </div>
            )}

            {/* Opening Hours */}
            {openingHours && (
              <div className="flex items-center gap-2 text-[11px] text-slate-400">
                <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>{openingHours}</span>
              </div>
            )}
          </div>

        </div>
      </div>

      {/* Copyright & Legal Bar */}
      <div className="border-t border-white/10 bg-[#040E22] py-5">
        <div className="container-site flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs font-medium text-slate-400">
            {copyrightNotice}
          </p>

          {legalLinks.length > 0 && (
            <div className="flex items-center gap-5">
              {legalLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-xs font-medium text-slate-400 hover:text-white transition-colors"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </footer>
  )
}

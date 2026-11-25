import Link from "next/link"
import { Banknote, ArrowLeft, Phone, Mail } from "lucide-react"
import { STORE_INFO } from "@/lib/navigation"
import { Toaster } from "@/components/ui/Toast"
import { PeLogo } from "@/components/layout/Navbar"
import { getStoreSettings } from "@/lib/supabase/queries"

// ── Checkout Layout ────────────────────────────────────────────
// Minimal distraction-free header — no Navbar, no CategoryNav, no Footer clutter.
// Wraps /checkout and /checkout/success only.

export default async function CheckoutLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const storeSettings = await getStoreSettings()
  const logoUrl = storeSettings?.logo_url ?? null

  return (
    <div className="min-h-screen bg-[#F3F5F9] text-slate-800 flex flex-col antialiased">
      {/* ── Minimal header ───────────────────────────────────── */}
      <header
        className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-[#E2E8F0] shadow-2xs"
        role="banner"
      >
        <div className="container-site h-16 flex items-center justify-between gap-4">
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center shrink-0 group"
            aria-label={`${STORE_INFO.name} — Accueil`}
          >
            <PeLogo logoUrl={logoUrl} className="h-9" alt="ProExcel" />
          </Link>

          {/* Payment on delivery label */}
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F6F8FC] border border-[#E2E8F0] text-[11px] font-bold text-[#0B2A5B] uppercase tracking-wider">
            <Banknote className="w-3.5 h-3.5 text-[#0B2A5B]" strokeWidth={2} />
            <span>Paiement à la livraison</span>
          </div>

          {/* Back to cart */}
          <Link
            href="/panier"
            className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#475569] hover:text-[#0B2A5B] transition-colors"
            aria-label="Retour au panier"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={2} />
            <span className="hidden sm:block">Retour au panier</span>
          </Link>
        </div>
      </header>

      {/* ── Page content ─────────────────────────────────────── */}
      <Toaster>
        <main className="flex-1" id="checkout-main">
          {children}
        </main>
      </Toaster>

      {/* ── Minimal Checkout Footer ──────────────────────────── */}
      <footer className="border-t border-[#E2E8F0] bg-white py-5 mt-auto text-xs text-slate-500">
        <div className="container-site flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <p>© {new Date().getFullYear()} {storeSettings?.store_name || "ProExcel"}. Tous droits réservés.</p>
          <div className="flex items-center gap-5 flex-wrap justify-center">
            {storeSettings?.contact_phone && (
              <a href={`tel:${storeSettings.contact_phone}`} className="hover:text-[#0B2A5B] flex items-center gap-1.5 font-medium transition-colors">
                <Phone className="w-3.5 h-3.5" />
                <span>{storeSettings.contact_phone}</span>
              </a>
            )}
            {storeSettings?.contact_email && (
              <a href={`mailto:${storeSettings.contact_email}`} className="hover:text-[#0B2A5B] flex items-center gap-1.5 font-medium transition-colors">
                <Mail className="w-3.5 h-3.5" />
                <span>{storeSettings.contact_email}</span>
              </a>
            )}
            <Link href="/contact" className="hover:text-[#0B2A5B] font-medium transition-colors">
              Besoin d&apos;aide ?
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}

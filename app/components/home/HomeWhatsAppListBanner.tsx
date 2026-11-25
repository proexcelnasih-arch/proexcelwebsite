"use client"

import { Camera, MessageCircle } from "lucide-react"
import { whatsappNumber } from "@/lib/site-config"

export interface HomeWhatsAppListBannerProps {
  eyebrow?: string | null
  title?: string | null
  subtitle?: string | null
  step1?: string | null
  step2?: string | null
  buttonText?: string | null
  customNumber?: string | null
}

export function HomeWhatsAppListBanner({
  eyebrow,
  title,
  subtitle,
  step1,
  step2,
  buttonText,
  customNumber,
}: HomeWhatsAppListBannerProps) {
  const activeNumber = customNumber || whatsappNumber || "212661234567"
  const whatsappClean = activeNumber.replace(/[^0-9]/g, "")
  const waUrl = `https://wa.me/${whatsappClean}?text=Bonjour%20ProExcel%2C%20je%20souhaite%20vous%20envoyer%20ma%20liste%20scolaire.`

  return (
    <section
      id="whatsapp-list-banner"
      className="py-8 lg:py-12 bg-white border-b border-[#E2E8F0] scroll-mt-20"
      aria-label="Envoi de liste scolaire via WhatsApp"
    >
      <div className="container-site">
        <div className="rounded-2xl bg-gradient-to-r from-[#071A3D] via-[#0B2A5B] to-[#123B7A] text-white p-6 sm:p-8 lg:p-10 shadow-md border border-[#0B2A5B]">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
            <div className="max-w-2xl text-center lg:text-left">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-white text-[11px] font-extrabold uppercase tracking-wider mb-3 border border-white/15">
                <Camera className="w-3.5 h-3.5" />
                {eyebrow || "Service express sans recherche"}
              </span>
              <h2 className="font-display text-xl sm:text-2xl lg:text-3xl font-bold leading-tight mb-2">
                {title || "Vous avez déjà une liste scolaire manuscrite ou imprimée ?"}
              </h2>
              <p className="text-xs sm:text-sm text-white/90 leading-relaxed mb-4">
                {subtitle || "Inutile de chercher chaque article un par un. Notre équipe prépare votre panier complet pour vous."}
              </p>

              {/* 2-Step Indicator */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-left">
                <div className="flex items-start gap-3 bg-black/20 backdrop-blur-xs rounded-xl p-3 border border-white/10">
                  <span className="w-6 h-6 rounded-full bg-white text-[#0B2A5B] font-bold text-xs flex items-center justify-center shrink-0">
                    1
                  </span>
                  <span className="text-xs text-white/90 leading-snug">
                    {step1 || "Prenez votre liste de fournitures en photo avec votre téléphone."}
                  </span>
                </div>
                <div className="flex items-start gap-3 bg-black/20 backdrop-blur-xs rounded-xl p-3 border border-white/10">
                  <span className="w-6 h-6 rounded-full bg-white text-[#0B2A5B] font-bold text-xs flex items-center justify-center shrink-0">
                    2
                  </span>
                  <span className="text-xs text-white/90 leading-snug">
                    {step2 || "Envoyez-la sur notre WhatsApp, nous préparons votre commande en 1h !"}
                  </span>
                </div>
              </div>
            </div>

            {/* WhatsApp CTA Button */}
            <div className="shrink-0 w-full lg:w-auto">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full lg:w-auto inline-flex items-center justify-center gap-3 h-14 px-8 rounded-full bg-white hover:bg-[#EEF3FB] font-extrabold text-sm uppercase tracking-wider shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer"
                style={{ color: "#0B2A5B", backgroundColor: "#FFFFFF" }}
              >
                <MessageCircle className="w-5 h-5 shrink-0" style={{ color: "#25D366" }} />
                <span className="font-extrabold tracking-wide" style={{ color: "#0B2A5B" }}>
                  {buttonText || "Envoyer ma liste sur WhatsApp"}
                </span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

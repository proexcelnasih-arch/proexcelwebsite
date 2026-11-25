"use client"

import { useState } from "react"
import { usePathname } from "next/navigation"
import { MessageCircle } from "lucide-react"
import { motion } from "framer-motion"
import { STORE_INFO } from "@/lib/navigation"
import { whatsappNumber as configWhatsapp, brandName } from "@/lib/site-config"
import { cn } from "@/lib/utils"

export function FloatingChatButton({
  whatsappNumber,
}: {
  whatsappNumber?: string | null
} = {}) {
  const pathname = usePathname()
  const [hasInteracted, setHasInteracted] = useState(false)

  // Detect product page where mobile sticky "Ajouter au panier" bar is present
  const isProductPage = pathname?.startsWith("/product/")

  // Single source of truth for WhatsApp number
  const cleanPhone = (whatsappNumber && whatsappNumber.replace(/[^0-9]/g, "")) || configWhatsapp
  const whatsappUrl = `https://wa.me/${cleanPhone}?text=Bonjour%20${encodeURIComponent(brandName)},%20je%20souhaite%20un%20renseignement.`

  return (
    <aside aria-label="Support client en direct">
      <motion.div
        initial={{ x: 80, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.5 }}
        className={cn(
          "fixed right-4 sm:right-6 z-[var(--z-drawer)] transition-all duration-300 ease-out",
          isProductPage
            ? "bottom-[calc(88px+env(safe-area-inset-bottom,0px))] lg:bottom-6"
            : "bottom-20 sm:bottom-6"
        )}
      >
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => setHasInteracted(true)}
          className="relative w-14 h-14 rounded-full bg-[#25D366] text-white flex items-center justify-center shadow-[0_8px_20px_rgba(37,211,102,0.35)] hover:shadow-[0_0_28px_rgba(37,211,102,0.55),0_8px_24px_rgba(37,211,102,0.4)] hover:scale-105 active:scale-95 transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366] focus-visible:ring-offset-2 group"
          aria-label="Contacter le service client sur WhatsApp"
          title="Besoin d'aide ? Discutez avec nous sur WhatsApp"
        >
          {/* Main icon with smooth subtle bounce on group hover */}
          <MessageCircle className="w-6 h-6 text-white transition-transform duration-200 group-hover:scale-110" strokeWidth={1.75} />

          {/* Gentle pulsing notification dot */}
          {!hasInteracted && (
            <span className="absolute -top-1 -right-1 flex h-4 w-4">
              <motion.span
                animate={{ scale: [1, 1.35, 1], opacity: [0.9, 0.4, 0.9] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                className="absolute inline-flex h-full w-full rounded-full bg-[var(--color-discount)] opacity-75"
              />
              <span className="relative inline-flex rounded-full h-4 w-4 bg-[var(--color-discount)] border-2 border-white shadow-sm" />
            </span>
          )}

          <span className="sr-only">Discuter sur WhatsApp</span>
        </a>
      </motion.div>
    </aside>
  )
}

"use client"

import { useState } from "react"
import { ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"
import { shippingInfo } from "@/lib/site-config"

interface FAQItem {
  question: string
  answer: string
}

const FAQ_ITEMS: FAQItem[] = [
  {
    question: "Comment passer une commande ?",
    answer:
      "Parcourez notre boutique, ajoutez les articles à votre panier puis validez votre commande en quelques clics. Vous recevrez une confirmation par SMS ou email dès la validation.",
  },
  {
    question: `Quels sont les délais de livraison ?`,
    answer: `Nous livrons partout au Maroc sous ${shippingInfo.deliveryDelay} ouvrés après confirmation de votre commande. La livraison est offerte à partir de ${shippingInfo.freeShippingThreshold} DH d'achats (${shippingInfo.shippingFee} DH en dessous de ce seuil).`,
  },
  {
    question: "Puis-je payer à la livraison ?",
    answer:
      "Oui. Nous proposons le paiement en espèces à la réception de votre colis (Cash on Delivery). Aucune carte bancaire n'est requise pour commander.",
  },
  {
    question: "Comment envoyer ma liste scolaire ?",
    answer:
      "Photographiez votre liste officielle et envoyez-la sur notre WhatsApp. Notre équipe prépare votre commande et vous rappelle pour confirmer les disponibilités et le total avant l'expédition.",
  },
  {
    question: "Que faire si un article est manquant ou endommagé ?",
    answer:
      "Contactez-nous dans les 48 h suivant la réception. Nous renvoyons l'article manquant ou remboursons la différence sans frais supplémentaires.",
  },
]

function FAQItemRow({ item, isOpen, onToggle }: { item: FAQItem; isOpen: boolean; onToggle: () => void }) {
  return (
    <div className="bg-[#F6F8FC] border border-[#E2E8F0] rounded-2xl overflow-hidden shadow-2xs">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className={cn(
          "w-full flex items-center justify-between gap-4 px-5 py-4 text-left transition-colors duration-150 cursor-pointer",
          isOpen
            ? "bg-[#EEF3FB] text-[#0B2A5B]"
            : "bg-[#F6F8FC] text-[#0F172A] hover:bg-white"
        )}
      >
        <span className="text-sm font-bold leading-snug">{item.question}</span>
        <ChevronDown
          className={cn(
            "w-4 h-4 shrink-0 transition-transform duration-200",
            isOpen ? "rotate-180 text-[#0B2A5B]" : "text-[#475569]"
          )}
          aria-hidden="true"
        />
      </button>
      <div
        className={cn(
          "overflow-hidden transition-all duration-300",
          isOpen ? "max-h-80 opacity-100" : "max-h-0 opacity-0"
        )}
        aria-hidden={!isOpen}
      >
        <p className="px-5 pb-5 pt-3 text-sm text-[#475569] leading-relaxed border-t border-[#E2E8F0]">
          {item.answer}
        </p>
      </div>
    </div>
  )
}

export function HomeFAQ({
  eyebrow,
  title,
  subtitle,
  items,
}: {
  eyebrow?: string | null
  title?: string | null
  subtitle?: string | null
  items?: FAQItem[]
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  const activeItems = (items && items.length > 0) ? items : FAQ_ITEMS
  const half = Math.ceil(activeItems.length / 2)
  const col1 = activeItems.slice(0, half)
  const col2 = activeItems.slice(half)

  const toggle = (idx: number) => setOpenIndex(openIndex === idx ? null : idx)

  return (
    <section
      className="py-10 lg:py-16 bg-white border-b border-[#E2E8F0]"
      aria-labelledby="faq-heading"
    >
      <div className="container-site">
        <div className="text-center max-w-xl mx-auto mb-10">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#0B2A5B] mb-1.5">
            {eyebrow || "Aide & Réponses"}
          </p>
          <h2 id="faq-heading" className="text-2xl sm:text-3xl font-display font-bold text-[#0F172A] tracking-tight">
            {title || "Questions fréquentes"}
          </h2>
          <p className="text-xs sm:text-sm text-[#475569] mt-2">
            {subtitle || "Vous ne trouvez pas la réponse ? Contactez-nous sur WhatsApp."}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 max-w-5xl mx-auto">
          {/* Column 1 */}
          <div className="flex flex-col gap-3">
            {col1.map((item, i) => (
              <FAQItemRow
                key={i}
                item={item}
                isOpen={openIndex === i}
                onToggle={() => toggle(i)}
              />
            ))}
          </div>
          {/* Column 2 */}
          <div className="flex flex-col gap-3">
            {col2.map((item, i) => (
              <FAQItemRow
                key={half + i}
                item={item}
                isOpen={openIndex === half + i}
                onToggle={() => toggle(half + i)}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}


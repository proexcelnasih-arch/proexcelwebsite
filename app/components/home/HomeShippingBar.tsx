import {
  Truck,
  Banknote,
  CreditCard,
  ShieldCheck,
  CheckCircle,
  Headphones,
  RotateCcw,
  Sparkles,
  Clock,
  Award,
  LucideIcon,
} from "lucide-react"
import { shippingInfo } from "@/lib/site-config"
import type { ServiceItem } from "@/types"

const ICON_MAP: Record<string, LucideIcon> = {
  Truck,
  ShieldCheck,
  Banknote,
  CheckCircle,
  CreditCard,
  Headphones,
  RotateCcw,
  Sparkles,
  Clock,
  Award,
}

export function HomeShippingBar({ items }: { items?: ServiceItem[] }) {
  const isCmiEnabled = process.env.NEXT_PUBLIC_CMI_ENABLED === "true"

  const displayItems = (items && items.length > 0)
    ? items.filter((i) => i.is_active !== false)
    : [
        {
          id: "srv-1",
          icon: "Truck",
          title: "Livraison partout au Maroc",
          subtitle: `À domicile en ${shippingInfo.deliveryDelay}`,
        },
        {
          id: "srv-2",
          icon: "ShieldCheck",
          title: `Livraison offerte dès ${shippingInfo.freeShippingThreshold} DH`,
          subtitle: `Frais fixes de ${shippingInfo.shippingFee} DH sinon`,
        },
        {
          id: "srv-3",
          icon: "Banknote",
          title: "Paiement à la livraison",
          subtitle: "Réglez en espèces à réception",
        },
        {
          id: "srv-4",
          icon: "CheckCircle",
          title: "100% Authentique",
          subtitle: "Grandes marques certifiées",
        },
      ]

  return (
    <div
      className="bg-white border-y border-[#E2E8F0] py-6 sm:py-7 lg:py-8"
      aria-label="Services et garanties"
    >
      <div className="container-site">
        <div
          className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-${Math.min(5, displayItems.length + (isCmiEnabled ? 1 : 0))} gap-3 sm:gap-4 lg:gap-5 items-center`}
        >
          {displayItems.map((item) => {
            const Icon = (item.icon && ICON_MAP[item.icon]) ? ICON_MAP[item.icon] : ShieldCheck

            return (
              <div
                key={item.id}
                className="flex items-center gap-3.5 px-3.5 py-2.5 bg-[#F6F8FC] rounded-xl border border-[#E2E8F0] shadow-2xs hover:border-[#0B2A5B]/30 transition-colors"
              >
                <div className="w-10 h-10 rounded-full bg-[#EEF3FB] text-[#0B2A5B] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-[#0B2A5B]" strokeWidth={2} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-bold text-[#0F172A] leading-tight">
                    {item.title}
                  </p>
                  {item.subtitle && (
                    <p className="text-[11px] sm:text-xs text-[#475569] mt-0.5 leading-snug">
                      {item.subtitle}
                    </p>
                  )}
                </div>
              </div>
            )
          })}

          {/* CMI Card payment — only if enabled and not already in items */}
          {isCmiEnabled && (
            <div className="flex items-center gap-3.5 px-3.5 py-2.5 bg-[#F6F8FC] rounded-xl border border-[#E2E8F0] shadow-2xs">
              <div className="w-10 h-10 rounded-full bg-[#EEF3FB] text-[#0B2A5B] flex items-center justify-center shrink-0">
                <CreditCard className="w-5 h-5 text-[#0B2A5B]" strokeWidth={2} />
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-bold text-[#0F172A] leading-tight">
                  Paiement par carte (CMI)
                </p>
                <p className="text-[11px] sm:text-xs text-[#475569] mt-0.5 leading-snug">
                  Cartes bancaires marocaines
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

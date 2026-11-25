"use client"

import Link from "next/link"
import {
  Store,
  Truck,
  ShoppingBag,
  Share2,
  Palette,
  Activity,
  ArrowRight,
} from "lucide-react"
import { SettingsSubnav } from "@/components/admin/SettingsSubnav"

const SETTINGS_MODULES = [
  {
    title: "Boutique & Coordonnées",
    description: "Identité de l'établissement, coordonnées de contact, logo officiel et horaires d'ouverture.",
    href: "/admin/settings/store",
    icon: Store,
    badge: "Général",
  },
  {
    title: "Livraison & Retours",
    description: "Zones tarifaires au Maroc, seuil de livraison offerte, délais et politique légale de retour.",
    href: "/admin/settings/delivery",
    icon: Truck,
    badge: "Logistique",
  },
  {
    title: "Commandes & Traitement",
    description: "Préférences de notification par e-mail, alertes de nouvelles commandes et règles d'encaissement.",
    href: "/admin/settings/orders",
    icon: ShoppingBag,
    badge: "Ventes",
  },
  {
    title: "Réseaux Sociaux & Contact",
    description: "Numéro WhatsApp direct, profils Instagram, Facebook et canaux de support client.",
    href: "/admin/settings/social",
    icon: Share2,
    badge: "Canaux",
  },
  {
    title: "Apparence de la Vitrine",
    description: "Palette de couleurs de la boutique en ligne, contraste WCAG et prévisualisation en temps réel.",
    href: "/admin/settings/appearance",
    icon: Palette,
    badge: "Thème",
  },
  {
    title: "Diagnostic Système & Base",
    description: "Vérification en temps réel de l'état des tables, colonnes et politiques de sécurité Supabase.",
    href: "/admin/settings/system",
    icon: Activity,
    badge: "Maintenance",
  },
]

export default function SettingsHubPage() {
  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* ── Page Header ───────────────────────────────────────── */}
      <div>
        <h1 className="text-[28px] font-bold text-[#0F172A] tracking-tight leading-tight">
          Paramètres
        </h1>
        <p className="text-sm text-[#64748B] mt-1">
          Configurez les paramètres généraux de la boutique, la logistique et les outils de maintenance.
        </p>
      </div>

      {/* ── Secondary Horizontal Subnav ────────────────────────── */}
      <SettingsSubnav />

      {/* ── Settings Grid ──────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {SETTINGS_MODULES.map((item) => {
          const Icon = item.icon
          return (
            <Link
              key={item.href}
              href={item.href}
              className="group p-6 rounded-[20px] bg-white border border-[#E9EDF3] hover:border-[#0B2A5B]/30 hover:shadow-[0_8px_24px_-12px_rgba(11,42,91,0.12)] transition-all duration-200 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-11 h-11 rounded-[14px] bg-[#F3F5F9] text-[#0B2A5B] flex items-center justify-center group-hover:bg-[#0B2A5B] group-hover:text-white transition-colors duration-200">
                    <Icon className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <span className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#F3F5F9]">
                    {item.badge}
                  </span>
                </div>
                <h2 className="text-base font-bold text-[#0F172A] group-hover:text-[#0B2A5B] transition-colors">
                  {item.title}
                </h2>
                <p className="text-xs text-[#64748B] mt-1.5 leading-relaxed">
                  {item.description}
                </p>
              </div>

              <div className="pt-4 mt-4 border-t border-[#E9EDF3]/60 flex items-center justify-between text-xs font-semibold text-[#0B2A5B]">
                <span>Configurer</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}

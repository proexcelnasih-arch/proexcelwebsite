"use client"

import { useState } from "react"
import {
  Mail,
  Phone,
  MessageCircle,
  MapPin,
  Clock,
  Send,
  CheckCircle2,
  ChevronDown,
} from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { Breadcrumb } from "@/components/ui/Breadcrumb"
import type { StoreSettings, StaticPage } from "@/types"
import {
  phone as configPhone,
  whatsappNumber as configWhatsapp,
  email as configEmail,
  address as configAddress,
  brandName as configBrandName,
  hoursText,
  replyTimeText,
} from "@/lib/site-config"

export function ContactClient({
  storeSettings,
  staticPage,
}: {
  storeSettings?: StoreSettings | null
  staticPage?: StaticPage | null
} = {}) {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    subject: "commande",
    message: "",
  })
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const activePhone = storeSettings?.contact_phone?.trim() || configPhone
  const activeWhatsapp = storeSettings?.whatsapp_number?.trim() || (storeSettings?.social_links as any)?.whatsapp?.trim() || configWhatsapp
  const whatsappClean = activeWhatsapp.replace(/[^0-9]/g, "")
  const activeEmail = storeSettings?.contact_email?.trim() || configEmail
  const activeAddress = storeSettings?.address?.trim() || configAddress
  const activeHours = storeSettings?.opening_hours?.trim() || hoursText
  const activeBrandName = storeSettings?.store_name?.trim() || configBrandName
  const pageTitle = staticPage?.title || "Nous Sommes à Votre Écoute"
  const pageIntro = staticPage?.intro || "Une question sur un produit, une commande ou une liste scolaire ? Notre équipe vous accompagne du lundi au samedi."

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!formData.fullName || !formData.email || !formData.message) return

    setLoading(true)
    setTimeout(() => {
      setLoading(false)
      setSubmitted(true)
      setFormData({
        fullName: "",
        email: "",
        phone: "",
        subject: "commande",
        message: "",
      })
    }, 800)
  }

  return (
    <div className="bg-[#F6F8FC] min-h-screen py-6 lg:py-10 text-[#0F172A]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumb items={[{ label: "Accueil", href: "/" }, { label: "Contact" }]} />

        {/* Page Header */}
        <div className="mt-6 mb-10 text-center max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#EEF3FB] text-[#0B2A5B] text-xs font-bold uppercase tracking-wider mb-3">
            <Mail className="w-3.5 h-3.5" />
            <span>Assistance Client</span>
          </div>
          <h1 className="font-semibold text-3xl sm:text-4xl text-[#0B2A5B] tracking-tight">
            {pageTitle}
          </h1>
          <p className="text-xs sm:text-sm text-[#475569] mt-2 max-w-xl mx-auto leading-relaxed">
            {pageIntro}
          </p>
        </div>

        {/* ── Main Layout: Info Cards (Left) + Form (Right) ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start mb-16">
          
          {/* Left Column: Direct Contact Channels */}
          <div className="flex flex-col gap-4">
            {/* WhatsApp Card */}
            <a
              href={`https://wa.me/${whatsappClean}?text=Bonjour%20${encodeURIComponent(activeBrandName)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="p-5 sm:p-6 rounded-2xl bg-white border border-[#E2E8F0] hover:border-[#25D366] hover:shadow-xs transition-all duration-200 group flex items-start gap-4 shadow-2xs"
            >
              <div className="w-12 h-12 rounded-xl bg-[#25D366]/10 text-[#25D366] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <MessageCircle className="w-6 h-6" strokeWidth={2} />
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-600 block mb-0.5">
                  Canal Direct
                </span>
                <h3 className="font-semibold text-[#0F172A] text-base">WhatsApp</h3>
                <p className="text-xs text-[#475569] mt-0.5">{replyTimeText}</p>
                <p className="text-xs font-semibold text-[#0B2A5B] hover:text-[#DC2626] mt-2 flex items-center gap-1">
                  <span>Écrire sur WhatsApp</span>
                  <span>→</span>
                </p>
              </div>
            </a>

            {/* Phone Card */}
            <a
              href={`tel:${activePhone}`}
              className="p-5 sm:p-6 rounded-2xl bg-white border border-[#E2E8F0] hover:border-[#0B2A5B] hover:shadow-xs transition-all duration-200 group flex items-start gap-4 shadow-2xs"
            >
              <div className="w-12 h-12 rounded-xl bg-[#EEF3FB] text-[#0B2A5B] flex items-center justify-center shrink-0 group-hover:bg-[#0B2A5B] group-hover:text-white transition-colors">
                <Phone className="w-6 h-6" strokeWidth={1.75} />
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#0B2A5B] block mb-0.5">
                  Téléphone
                </span>
                <h3 className="font-semibold text-[#0F172A] text-base">{activePhone}</h3>
                <p className="text-xs text-[#475569] mt-0.5">{activeHours}</p>
              </div>
            </a>

            {/* Email Card */}
            <a
              href={`mailto:${activeEmail}`}
              className="p-5 sm:p-6 rounded-2xl bg-white border border-[#E2E8F0] hover:border-[#0B2A5B] hover:shadow-xs transition-all duration-200 group flex items-start gap-4 shadow-2xs"
            >
              <div className="w-12 h-12 rounded-xl bg-[#EEF3FB] text-[#0B2A5B] flex items-center justify-center shrink-0 group-hover:bg-[#0B2A5B] group-hover:text-white transition-colors">
                <Mail className="w-6 h-6" strokeWidth={1.75} />
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#0B2A5B] block mb-0.5">
                  Email
                </span>
                <h3 className="font-semibold text-[#0F172A] text-base">{activeEmail}</h3>
                <p className="text-xs text-[#475569] mt-0.5">{replyTimeText}</p>
              </div>
            </a>

            {/* Physical Address & Hours Card */}
            <div className="p-5 sm:p-6 rounded-2xl bg-white border border-[#E2E8F0] shadow-2xs space-y-4">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#EEF3FB] text-[#0B2A5B] flex items-center justify-center shrink-0 mt-0.5">
                  <MapPin className="w-5 h-5" strokeWidth={1.75} />
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#0F172A]">Adresse</h4>
                  <p className="text-xs text-[#475569] mt-0.5">{activeAddress}</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 pt-3 border-t border-[#E2E8F0]">
                <div className="w-10 h-10 rounded-xl bg-[#EEF3FB] text-[#0B2A5B] flex items-center justify-center shrink-0 mt-0.5">
                  <Clock className="w-5 h-5" strokeWidth={1.75} />
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#0F172A]">Horaires d&apos;ouverture</h4>
                  <p className="text-xs text-[#475569] mt-0.5">{activeHours}</p>
                  <p className="text-xs text-[#94A3B8]">Dimanche : Fermé</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Contact Form */}
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 sm:p-8 shadow-2xs relative">
            <h2 className="font-semibold text-xl text-[#0B2A5B] mb-1">
              Envoyez-nous un message
            </h2>
            <p className="text-xs text-[#475569] mb-6">
              Remplissez le formulaire ci-dessous et notre équipe vous recontactera rapidement.
            </p>

            <AnimatePresence>
              {submitted && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: -10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs sm:text-sm font-medium flex items-start gap-3"
                >
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">Message envoyé avec succès !</p>
                    <p className="text-xs text-emerald-700 mt-0.5">
                      Merci de nous avoir contactés. Nous reviendrons vers vous dans les plus brefs délais.
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="contact-name" className="text-sm font-medium text-[#0F172A]">
                    Nom complet <span className="text-[#DC2626]">*</span>
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    placeholder="Ex: Yassine Benali"
                    className="h-11 px-4 rounded-xl border border-[#E2E8F0] text-sm text-[#0F172A] bg-white placeholder:text-[#94A3B8] outline-none focus:border-[#0B2A5B] focus:ring-2 focus:ring-[#0B2A5B]/10 transition-colors"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="contact-email" className="text-sm font-medium text-[#0F172A]">
                    Adresse Email <span className="text-[#DC2626]">*</span>
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="nom@exemple.com"
                    className="h-11 px-4 rounded-xl border border-[#E2E8F0] text-sm text-[#0F172A] bg-white placeholder:text-[#94A3B8] outline-none focus:border-[#0B2A5B] focus:ring-2 focus:ring-[#0B2A5B]/10 transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="contact-phone" className="text-sm font-medium text-[#0F172A]">
                    Téléphone (optionnel)
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="06 XX XX XX XX"
                    className="h-11 px-4 rounded-xl border border-[#E2E8F0] text-sm text-[#0F172A] bg-white placeholder:text-[#94A3B8] outline-none focus:border-[#0B2A5B] focus:ring-2 focus:ring-[#0B2A5B]/10 transition-colors"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="contact-subject" className="text-sm font-medium text-[#0F172A]">
                    Objet du message
                  </label>
                  <div className="relative">
                    <select
                      id="contact-subject"
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      className="w-full h-11 pl-4 pr-10 rounded-xl border border-[#E2E8F0] text-sm text-[#0F172A] bg-white outline-none focus:border-[#0B2A5B] focus:ring-2 focus:ring-[#0B2A5B]/10 cursor-pointer appearance-none transition-colors"
                    >
                      <option value="commande">Suivi de ma commande</option>
                      <option value="livres">Disponibilité d&apos;un livre / manuel</option>
                      <option value="liste">Devis pour liste scolaire complète</option>
                      <option value="retour">Retour ou échange d&apos;article</option>
                      <option value="autre">Autre demande</option>
                    </select>
                    <ChevronDown className="w-4 h-4 text-[#475569] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="contact-message" className="text-sm font-medium text-[#0F172A]">
                  Votre message <span className="text-[#DC2626]">*</span>
                </label>
                <textarea
                  id="contact-message"
                  required
                  rows={5}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="Écrivez votre message ici avec le plus de détails possible…"
                  className="p-4 rounded-xl border border-[#E2E8F0] text-sm text-[#0F172A] bg-white placeholder:text-[#94A3B8] outline-none focus:border-[#0B2A5B] focus:ring-2 focus:ring-[#0B2A5B]/10 resize-none transition-colors"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full sm:w-auto min-w-[200px] h-12 px-8 rounded-xl bg-[#DC2626] hover:bg-red-700 active:scale-[0.98] text-white font-bold text-sm tracking-wide disabled:opacity-50 transition-all duration-150 shadow-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <Send className="w-4 h-4" strokeWidth={2} />
                    <span>Envoyer le message</span>
                  </>
                )}
              </button>
            </form>
          </div>

        </div>
      </div>
    </div>
  )
}

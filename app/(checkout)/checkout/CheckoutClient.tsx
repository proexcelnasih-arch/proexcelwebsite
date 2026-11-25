"use client"

import { useState, useEffect, useCallback } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import {
  Truck,
  Banknote,
  ChevronDown,
  Loader2,
  Lock,
  Tag,
  ShoppingBag,
  AlertCircle,
  ShieldCheck,
} from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { cn, formatPrice, formatProductTitle } from "@/lib/utils"
import { shippingInfo } from "@/lib/site-config"
import { MOROCCAN_CITIES, type CartItem } from "@/types"

// ── Constants ──────────────────────────────────────────────────
const CART_KEY = "cart"
const SHIPPING = shippingInfo.shippingFee
const FREE_THRESHOLD = shippingInfo.freeShippingThreshold

// ── Cart helpers ───────────────────────────────────────────────
function readCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_KEY)
    const p = JSON.parse(raw ?? '{"items":[]}')
    return p.items ?? []
  } catch {
    return []
  }
}

function clearCart() {
  localStorage.setItem(CART_KEY, JSON.stringify({ items: [] }))
  window.dispatchEvent(new Event("cart-updated"))
}

// ── Field component ────────────────────────────────────────────
interface FieldProps {
  id: string
  label: string
  required?: boolean
  error?: string
  children: React.ReactNode
}

function FormField({ id, label, required, error, children }: FieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-xs sm:text-sm font-semibold text-[#0F172A]">
        {label}
        {required && <span className="ml-1 text-[#DC2626]" aria-hidden>*</span>}
      </label>
      {children}
      <AnimatePresence initial={false}>
        {error && (
          <motion.p
            key="err"
            role="alert"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="text-xs text-[#DC2626] font-medium flex items-center gap-1 mt-0.5"
          >
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}

// ── Shared input class ─────────────────────────────────────────
const inputCls = (hasError?: boolean) =>
  cn(
    "w-full h-11 px-4 rounded-xl border text-sm bg-white text-[#0F172A] placeholder:text-slate-400 outline-none transition-all duration-150",
    "focus:border-[#0B2A5B] focus:ring-2 focus:ring-[#0B2A5B]/10",
    hasError
      ? "border-[#DC2626] ring-1 ring-[#DC2626]"
      : "border-[#E2E8F0] hover:border-slate-300"
  )

// ── Section header with Navy-900 Step Number ───────────────────
function SectionTitle({ step, title }: { step: number; title: string }) {
  return (
    <div className="flex items-center gap-3 mb-5">
      <div className="w-7 h-7 rounded-full bg-[#0B2A5B] text-white text-xs font-bold flex items-center justify-center shrink-0 shadow-2xs">
        {step}
      </div>
      <h2 className="font-bold text-base sm:text-lg text-[#0F172A] tracking-tight">
        {title}
      </h2>
    </div>
  )
}

// ── CheckoutClient ─────────────────────────────────────────────
export function CheckoutClient() {
  const router = useRouter()

  // Cart
  const [items, setItems] = useState<CartItem[] | null>(null)

  // Form fields
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [address, setAddress] = useState("")
  const [city, setCity] = useState("")
  const [email, setEmail] = useState("")
  const [notes, setNotes] = useState("")
  const [coupon, setCoupon] = useState("")

  // Submission state
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [globalError, setGlobalError] = useState("")
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    setItems(readCart())
  }, [])

  // ── Computed totals (display-only; server recalculates) ──────
  const subtotal = (items ?? []).reduce((s, i) => s + i.price * i.quantity, 0)
  const shipping = subtotal >= FREE_THRESHOLD ? 0 : SHIPPING
  const total = subtotal + shipping

  // ── Form validation ──────────────────────────────────────────
  const validate = useCallback(() => {
    const e: Record<string, string> = {}
    if (!name.trim() || name.trim().length < 2) {
      e.name = "Nom complet requis"
    }
    const cleanPhone = phone.replace(/[\s\-\.\(\)]/g, "")
    if (!/^(?:(?:\+|00)212|0)[5-7]\d{8}$/.test(cleanPhone)) {
      e.phone = "Numéro invalide — format : 06XXXXXXXX ou 07XXXXXXXX"
    }
    if (!address.trim() || address.trim().length < 5) {
      e.address = "Adresse complète requise (quartier, rue, n°)"
    }
    if (!city) {
      e.city = "Veuillez sélectionner votre ville"
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      e.email = "Format d'email invalide"
    }
    return e
  }, [name, phone, address, city, email])

  // ── Submit ───────────────────────────────────────────────────
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setGlobalError("")

    if (!items || items.length === 0) {
      setGlobalError("Votre panier est vide.")
      return
    }

    const fieldErrors = validate()
    if (Object.keys(fieldErrors).length > 0) {
      setErrors(fieldErrors)
      const firstErrId = Object.keys(fieldErrors)[0]
      document.getElementById(firstErrId)?.scrollIntoView({ behavior: "smooth", block: "center" })
      return
    }
    setErrors({})
    setSubmitting(true)

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({
            id: i.id,
            name: i.name,
            price: i.price,
            quantity: i.quantity,
            image: i.image,
            slug: i.slug,
          })),
          customerInfo: {
            name: name.trim(),
            phone: phone.trim(),
            address: address.trim(),
            city,
            email: email.trim(),
            notes: notes.trim(),
          },
          couponCode: coupon.trim() || undefined,
        }),
      })

      const data = await res.json()

      if (!res.ok || !data.success) {
        if (data.field) {
          setErrors({ [data.field]: data.error })
          document.getElementById(data.field)?.scrollIntoView({ behavior: "smooth", block: "center" })
        } else {
          setGlobalError(data.error ?? "Une erreur est survenue lors de la validation de votre commande.")
        }
        return
      }

      // Success
      clearCart()
      router.push(`/checkout/success?order=${data.orderId}`)
    } catch {
      setGlobalError("Erreur réseau. Vérifiez votre connexion et réessayez.")
    } finally {
      setSubmitting(false)
    }
  }

  // ── Loading ──────────────────────────────────────────────────
  if (items === null) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="w-8 h-8 rounded-full border-2 border-[#0B2A5B] border-t-transparent animate-spin" />
      </div>
    )
  }

  // ── Empty cart state ─────────────────────────────────────────
  if (items.length === 0) {
    return (
      <div className="container-site py-20 text-center">
        <div className="w-16 h-16 rounded-full bg-[#EEF3FB] text-[#0B2A5B] flex items-center justify-center mx-auto mb-4">
          <ShoppingBag className="w-8 h-8" strokeWidth={1.5} />
        </div>
        <h1 className="text-xl font-bold mb-2 text-[#0F172A]">Votre panier est vide</h1>
        <p className="text-sm text-[#475569] mb-6">
          Ajoutez des articles à votre panier pour passer commande.
        </p>
        <Link
          href="/boutique"
          className="inline-flex h-11 px-7 items-center bg-[#DC2626] hover:bg-[#B91C1C] text-white font-bold text-sm rounded-xl transition-all shadow-xs"
        >
          Retourner à la boutique
        </Link>
      </div>
    )
  }

  const itemCount = items.reduce((s, i) => s + i.quantity, 0)

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="container-site py-8 lg:py-10">
        {/* Global error banner */}
        <AnimatePresence>
          {globalError && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              role="alert"
              className="mb-6 flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-[#DC2626] font-medium"
            >
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{globalError}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Two-column checkout layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-8 lg:gap-10 items-start">
          {/* ── LEFT: Form Steps ─────────────────────────────── */}
          <div className="flex flex-col gap-6">
            {/* ── Section 1: Customer info ─────────────────── */}
            <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 sm:p-6 shadow-xs">
              <SectionTitle step={1} title="Coordonnées de livraison" />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Name */}
                <FormField id="name" label="Nom & Prénom" required error={errors.name}>
                  <input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ex: Mohammed Alami"
                    autoComplete="name"
                    className={inputCls(!!errors.name)}
                  />
                </FormField>

                {/* Phone */}
                <FormField id="phone" label="Numéro de téléphone" required error={errors.phone}>
                  <input
                    id="phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="06 XX XX XX XX"
                    autoComplete="tel"
                    inputMode="tel"
                    className={inputCls(!!errors.phone)}
                  />
                </FormField>

                {/* Address — full width */}
                <div className="sm:col-span-2">
                  <FormField id="address" label="Adresse exacte" required error={errors.address}>
                    <input
                      id="address"
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Quartier, résidence, n° d'immeuble ou maison..."
                      autoComplete="street-address"
                      className={inputCls(!!errors.address)}
                    />
                  </FormField>
                </div>

                {/* City */}
                <FormField id="city" label="Ville" required error={errors.city}>
                  <div className="relative">
                    <select
                      id="city"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className={cn(inputCls(!!errors.city), "appearance-none pr-10 cursor-pointer")}
                    >
                      <option value="">Sélectionner votre ville</option>
                      {MOROCCAN_CITIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#475569] pointer-events-none"
                      strokeWidth={1.75}
                    />
                  </div>
                </FormField>

                {/* Email (optional) */}
                <FormField id="email" label="Adresse email (optionnel)" error={errors.email}>
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="exemple@email.com"
                    autoComplete="email"
                    className={inputCls(!!errors.email)}
                  />
                </FormField>

                {/* Notes — full width */}
                <div className="sm:col-span-2">
                  <FormField id="notes" label="Instructions particulières pour le livreur (optionnel)">
                    <textarea
                      id="notes"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Étage, sonnette, créneau horaire préféré..."
                      rows={2}
                      className={cn(inputCls(), "h-auto py-2.5 resize-none leading-relaxed")}
                    />
                  </FormField>
                </div>
              </div>
            </div>

            {/* ── Section 2: Mode de livraison ───────────────── */}
            <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 sm:p-6 shadow-xs">
              <SectionTitle step={2} title="Mode de livraison" />

              <div className="flex items-start gap-4 p-4 bg-[#EEF3FB]/50 border-2 border-[#0B2A5B] rounded-2xl">
                <div className="mt-0.5">
                  <div className="w-4 h-4 rounded-full border-2 border-[#0B2A5B] flex items-center justify-center">
                    <div className="w-2 h-2 rounded-full bg-[#0B2A5B]" />
                  </div>
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <Truck className="w-4 h-4 text-[#0B2A5B]" strokeWidth={2} />
                    <span className="text-sm font-bold text-[#0F172A]">
                      Livraison express à domicile
                    </span>
                    {shipping === 0 ? (
                      <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide bg-emerald-600 text-white rounded-full">
                        Gratuite
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 text-[10px] font-bold text-[#0B2A5B] bg-[#EEF3FB] rounded-full">
                        {formatPrice(shipping)}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#475569]">
                    Délai estimé : <span className="font-semibold text-[#0F172A]">1 à 3 jours ouvrables</span> partout au Maroc.
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Le livreur vous appellera par téléphone avant de se présenter à votre adresse.
                  </p>
                </div>
              </div>
            </div>

            {/* ── Section 3: Mode de paiement ────────────────── */}
            <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 sm:p-6 shadow-xs">
              <SectionTitle step={3} title="Mode de paiement" />

              <div className="flex items-start gap-4 p-4 bg-[#EEF3FB]/50 border-2 border-[#0B2A5B] rounded-2xl">
                <div className="mt-0.5">
                  <div className="w-4 h-4 rounded-full border-2 border-[#0B2A5B] flex items-center justify-center">
                    <div className="w-2 h-2 rounded-full bg-[#0B2A5B]" />
                  </div>
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <Banknote className="w-4 h-4 text-[#0B2A5B]" strokeWidth={2} />
                    <span className="text-sm font-bold text-[#0F172A]">
                      Paiement en espèces à la livraison
                    </span>
                  </div>
                  <p className="text-xs text-[#475569]">
                    Payez directement en espèces au livreur lors de la réception de votre colis.
                  </p>
                  <p className="text-[11px] text-emerald-700 font-medium mt-1 flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Simple, sans risque et sans besoin de carte bancaire</span>
                  </p>
                </div>
              </div>
            </div>

            {/* Mobile Submit */}
            <div className="lg:hidden mt-2">
              <SubmitButton submitting={submitting} />
            </div>
          </div>

          {/* ── RIGHT: Order summary card (#F6F8FC surface) ── */}
          <div className="lg:sticky lg:top-24 self-start flex flex-col gap-4 w-full">
            <div className="bg-[#F6F8FC] border border-[#E2E8F0] rounded-2xl overflow-hidden shadow-xs">
              <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-[#E2E8F0] bg-white">
                <h2 className="font-bold text-base text-[#0F172A] tracking-tight">
                  Résumé de votre commande
                </h2>
                <p className="text-xs text-[#475569] mt-0.5">
                  {itemCount} article{itemCount > 1 ? "s" : ""}
                </p>
              </div>

              {/* Item list */}
              <div className="px-5 sm:px-6 py-4 flex flex-col gap-3 max-h-64 overflow-y-auto scrollbar-thin">
                {items.map((item) => (
                  <div key={item.id} className="flex items-center gap-3">
                    <div className="relative w-11 h-11 shrink-0 rounded-xl overflow-hidden bg-white border border-[#E2E8F0] p-1 flex items-center justify-center shadow-2xs">
                      {item.image ? (
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          sizes="44px"
                          unoptimized
                          className="object-contain mix-blend-multiply"
                        />
                      ) : (
                        <ShoppingBag className="w-4 h-4 text-slate-300" strokeWidth={1.5} />
                      )}
                      <span className="absolute -top-1 -right-1 min-w-4.5 h-4.5 bg-[#0B2A5B] text-white text-[9px] font-bold rounded-full flex items-center justify-center px-1 shadow-2xs">
                        {item.quantity}
                      </span>
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-[#0F172A] line-clamp-2 leading-snug">
                        {formatProductTitle(item.name)}
                      </p>
                    </div>

                    <p className="text-xs font-bold text-[#0F172A] shrink-0">
                      {formatPrice(item.price * item.quantity)}
                    </p>
                  </div>
                ))}
              </div>

              {/* Totals */}
              <div className="px-5 sm:px-6 py-4 border-t border-[#E2E8F0] flex flex-col gap-2.5">
                <div className="flex justify-between text-xs sm:text-sm">
                  <span className="text-[#475569]">Sous-total</span>
                  <span className="font-semibold text-[#0F172A]">{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between text-xs sm:text-sm">
                  <span className="text-[#475569]">Frais de livraison</span>
                  {shipping === 0 ? (
                    <span className="font-semibold text-emerald-600">Gratuite</span>
                  ) : (
                    <span className="font-semibold text-[#0F172A]">{formatPrice(shipping)}</span>
                  )}
                </div>
                <div className="flex justify-between font-bold text-base pt-2.5 mt-0.5 border-t border-[#E2E8F0]">
                  <span className="text-[#0F172A]">Total à régler</span>
                  <span className="text-[#0B2A5B] text-lg font-extrabold">{formatPrice(total)}</span>
                </div>
              </div>

              {/* Coupon */}
              <div className="px-5 sm:px-6 pb-5">
                <div
                  className={cn(
                    "flex items-center border border-[#E2E8F0] rounded-xl overflow-hidden focus-within:border-[#0B2A5B] focus-within:ring-2 focus-within:ring-[#0B2A5B]/10 bg-white transition-all shadow-2xs",
                    errors.coupon && "border-[#DC2626]"
                  )}
                >
                  <div className="pl-3 text-[#0B2A5B]">
                    <Tag className="w-4 h-4" strokeWidth={2} />
                  </div>
                  <input
                    id="coupon"
                    type="text"
                    value={coupon}
                    onChange={(e) => setCoupon(e.target.value.toUpperCase())}
                    placeholder="Code promo"
                    className="flex-1 h-10 px-2.5 text-xs font-semibold bg-transparent outline-none text-[#0F172A] placeholder:text-slate-400 tracking-wider"
                    aria-label="Code promo"
                  />
                </div>
                {errors.coupon && (
                  <p className="text-xs text-[#DC2626] font-medium mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    {errors.coupon}
                  </p>
                )}
                <p className="text-[11px] text-slate-400 mt-1.5">
                  Le coupon sera appliqué lors de la confirmation
                </p>
              </div>
            </div>

            {/* Desktop Submit Button */}
            <div className="hidden lg:block">
              <SubmitButton submitting={submitting} />
            </div>
          </div>
        </div>
      </div>
    </form>
  )
}

// ── Submit button (Red-600 CTA as specified in DESIGN_SYSTEM.md) ──
function SubmitButton({ submitting }: { submitting: boolean }) {
  return (
    <div className="flex flex-col items-center gap-2.5 w-full">
      <button
        type="submit"
        disabled={submitting}
        id="confirm-order-btn"
        className="flex items-center justify-center gap-2.5 w-full h-13 sm:h-14 bg-[#DC2626] hover:bg-[#B91C1C] text-white font-bold text-base rounded-2xl disabled:opacity-60 disabled:cursor-not-allowed transition-all shadow-xs hover:shadow-md cursor-pointer"
      >
        {submitting ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            <span>Enregistrement de la commande…</span>
          </>
        ) : (
          <>
            <Lock className="w-4.5 h-4.5" strokeWidth={2} />
            <span>Confirmer ma commande</span>
          </>
        )}
      </button>
      <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#475569] text-center font-medium">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
        <span>Paiement en espèces à la livraison · Données 100% protégées</span>
      </div>
    </div>
  )
}

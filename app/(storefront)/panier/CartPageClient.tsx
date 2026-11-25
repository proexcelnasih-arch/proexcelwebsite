"use client"

import { useState, useEffect, useCallback } from "react"
import Link from "next/link"
import Image from "next/image"
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, Tag, ShieldCheck } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { formatPrice, formatProductTitle } from "@/lib/utils"
import type { CartItem } from "@/types"
import { createClient } from "@/lib/supabase/client"
import { shippingInfo } from "@/lib/site-config"

// ── Cart localStorage helpers ──────────────────────────────────
const CART_KEY = "cart"

function readCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_KEY)
    const parsed = JSON.parse(raw ?? '{"items":[]}')
    return parsed.items ?? []
  } catch {
    return []
  }
}

function persistCart(items: CartItem[]) {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify({ items }))
    window.dispatchEvent(new Event("cart-updated"))
  } catch {
    // ignore storage error
  }
}

// ── Shipping ───────────────────────────────────────────────────
const SHIPPING = shippingInfo.shippingFee
const FREE_THRESHOLD = shippingInfo.freeShippingThreshold

// ── CartPageClient ─────────────────────────────────────────────
export function CartPageClient() {
  // null = not yet hydrated (avoid SSR mismatch)
  const [items, setItems] = useState<CartItem[] | null>(null)

  useEffect(() => {
    const initial = readCart()
    setItems(initial)
    if (initial.length > 0) {
      try {
        const supabase = createClient()
        const productIds = initial.map((i) => i.id)
        supabase
          .from("products")
          .select("id, price, compare_at_price, stock_quantity, is_active")
          .in("id", productIds)
          .then(({ data }) => {
            if (data && data.length > 0) {
              const priceMap = new Map(data.map((p) => [p.id, p]))
              const updated = initial.map((item) => {
                const dbProduct = priceMap.get(item.id)
                if (dbProduct) {
                  return {
                    ...item,
                    price: dbProduct.price,
                    compare_at_price: dbProduct.compare_at_price,
                    max_quantity: dbProduct.stock_quantity,
                  }
                }
                return item
              })
              setItems(updated)
              persistCart(updated)
            }
          })
      } catch {
        // ignore offline error
      }
    }
  }, [])

  const updateQty = useCallback((id: string, delta: number) => {
    setItems((prev) => {
      if (!prev) return prev
      const next = prev.map((item) =>
        item.id === id
          ? { ...item, quantity: Math.max(1, Math.min(item.quantity + delta, item.max_quantity ?? 99)) }
          : item
      )
      queueMicrotask(() => persistCart(next))
      return next
    })
  }, [])

  const removeItem = useCallback((id: string) => {
    setItems((prev) => {
      if (!prev) return prev
      const next = prev.filter((item) => item.id !== id)
      queueMicrotask(() => persistCart(next))
      return next
    })
  }, [])

  // ── Loading skeleton ───────────────────────────────────────
  if (items === null) {
    return (
      <div className="container-site py-16 flex justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-[#0B2A5B] border-t-transparent animate-spin" aria-label="Chargement du panier" />
      </div>
    )
  }

  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0)
  const shipping = subtotal >= FREE_THRESHOLD ? 0 : SHIPPING
  const total = subtotal + shipping
  const itemCount = items.reduce((s, i) => s + i.quantity, 0)
  const freeShippingProgress = Math.min(100, Math.round((subtotal / FREE_THRESHOLD) * 100))

  // ── Empty cart ─────────────────────────────────────────────
  if (items.length === 0) {
    return (
      <div className="container-site py-20 flex flex-col items-center text-center">
        <div className="w-20 h-20 rounded-full bg-[#EEF3FB] text-[#0B2A5B] flex items-center justify-center mb-6 shadow-2xs">
          <ShoppingBag className="w-9 h-9" strokeWidth={1.5} />
        </div>
        <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight mb-2">
          Votre panier est vide
        </h1>
        <p className="text-[#475569] mb-8 max-w-sm leading-relaxed text-sm">
          Découvrez nos manuels scolaires, papeterie et fournitures de qualité pour toute l&apos;année.
        </p>
        <div className="flex flex-wrap gap-3 justify-center">
          <Link
            href="/boutique"
            className="inline-flex items-center gap-2 h-12 px-7 bg-[#DC2626] hover:bg-[#B91C1C] text-white font-bold text-sm rounded-xl transition-all shadow-xs hover:shadow-md cursor-pointer"
          >
            Découvrir la boutique
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/nouveautes"
            className="inline-flex items-center gap-2 h-12 px-6 border border-[#E2E8F0] bg-white text-[#0B2A5B] hover:bg-[#F6F8FC] font-semibold text-sm rounded-xl transition-colors shadow-2xs"
          >
            Voir les nouveautés
          </Link>
        </div>
      </div>
    )
  }

  // ── Cart with items ────────────────────────────────────────
  return (
    <div className="container-site py-8 lg:py-12">
      {/* Title */}
      <div className="mb-8">
        <span className="text-xs font-bold uppercase tracking-wider text-[#0B2A5B] block mb-1">
          Mes achats
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
          Mon panier{" "}
          <span className="text-[#475569] text-base sm:text-lg font-normal">
            ({itemCount} article{itemCount > 1 ? "s" : ""})
          </span>
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-8 lg:gap-10 items-start">
        {/* ── Items list ──────────────────────────────────── */}
        <div className="flex flex-col gap-3.5">
          <AnimatePresence initial={false}>
            {items.map((item) => (
              <motion.article
                key={item.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -24 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                className="flex gap-4 sm:gap-5 p-4 sm:p-5 bg-white border border-[#E2E8F0] rounded-2xl shadow-2xs hover:border-[#0B2A5B]/30 transition-all"
                aria-label={item.name}
              >
                {/* Image */}
                <Link href={`/product/${item.slug}`} tabIndex={-1} aria-hidden="true">
                  <div className="relative w-20 h-20 sm:w-24 sm:h-24 shrink-0 rounded-xl overflow-hidden bg-[#F6F8FC] border border-[#E2E8F0] p-1.5 flex items-center justify-center">
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="96px"
                        unoptimized
                        className="object-contain mix-blend-multiply"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <ShoppingBag className="w-7 h-7 text-slate-300" strokeWidth={1} />
                      </div>
                    )}
                  </div>
                </Link>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <Link
                    href={`/product/${item.slug}`}
                    className="text-[13px] sm:text-sm font-semibold text-[#0F172A] hover:text-[#0B2A5B] transition-colors line-clamp-2 leading-snug block mb-1.5"
                  >
                    {formatProductTitle(item.name)}
                  </Link>
                  <div className="flex items-baseline gap-2">
                    <span className="text-sm font-bold text-[#0F172A]">
                      {formatPrice(item.price)}
                    </span>
                    {item.compare_at_price && item.compare_at_price > item.price && (
                      <span className="text-xs text-[#475569] line-through">
                        {formatPrice(item.compare_at_price)}
                      </span>
                    )}
                  </div>
                </div>

                {/* Controls: qty + total + remove */}
                <div className="flex flex-col items-end justify-between gap-3 shrink-0">
                  {/* Qty control */}
                  <div
                    className="flex items-center border border-[#E2E8F0] rounded-xl overflow-hidden bg-white shadow-2xs"
                    role="group"
                    aria-label={`Quantité pour ${item.name}`}
                  >
                    <button
                      type="button"
                      onClick={() => updateQty(item.id, -1)}
                      disabled={item.quantity <= 1}
                      aria-label="Diminuer"
                      className="w-8 h-8 flex items-center justify-center text-[#475569] hover:bg-[#EEF3FB] hover:text-[#0B2A5B] disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" strokeWidth={2} />
                    </button>
                    <span className="w-8 text-center text-xs font-bold text-[#0F172A] select-none">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQty(item.id, 1)}
                      disabled={item.quantity >= (item.max_quantity ?? 99)}
                      aria-label="Augmenter"
                      className="w-8 h-8 flex items-center justify-center text-[#475569] hover:bg-[#EEF3FB] hover:text-[#0B2A5B] disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" strokeWidth={2} />
                    </button>
                  </div>

                  {/* Line total */}
                  <p className="text-sm font-bold text-[#0F172A]">
                    {formatPrice(item.price * item.quantity)}
                  </p>

                  {/* Remove */}
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    aria-label={`Supprimer ${item.name}`}
                    className="flex items-center gap-1 text-[11px] font-medium text-[#475569] hover:text-[#DC2626] transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                    <span className="hidden sm:block">Supprimer</span>
                  </button>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>

          {/* Continue shopping */}
          <Link
            href="/boutique"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#0B2A5B] hover:underline transition-colors mt-2 self-start"
          >
            <ArrowRight className="w-4 h-4 rotate-180" />
            Continuer mes achats
          </Link>
        </div>

        {/* ── Order summary card on #F6F8FC surface ───────── */}
        <div className="lg:sticky lg:top-24 self-start w-full">
          <div className="bg-[#F6F8FC] border border-[#E2E8F0] rounded-2xl overflow-hidden shadow-xs">
            {/* Header */}
            <div className="px-6 py-5 border-b border-[#E2E8F0] bg-white">
              <h2 className="font-bold text-base text-[#0F172A] tracking-tight">
                Résumé de commande
              </h2>
            </div>

            {/* Rows */}
            <div className="px-6 py-5 flex flex-col gap-3.5">
              <div className="flex justify-between text-xs sm:text-sm">
                <span className="text-[#475569]">
                  Sous-total ({itemCount} article{itemCount > 1 ? "s" : ""})
                </span>
                <span className="font-semibold text-[#0F172A]">{formatPrice(subtotal)}</span>
              </div>

              <div className="flex justify-between text-xs sm:text-sm">
                <span className="text-[#475569]">Livraison</span>
                {shipping === 0 ? (
                  <span className="font-semibold text-emerald-600">Gratuite 🎉</span>
                ) : (
                  <span className="font-semibold text-[#0F172A]">{formatPrice(shipping)}</span>
                )}
              </div>

              {/* Free shipping progress bar */}
              {shipping > 0 ? (
                <div className="p-3 bg-[#EEF3FB] border border-[#0B2A5B]/15 rounded-xl space-y-2">
                  <div className="flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5 text-[#0B2A5B] shrink-0" />
                    <p className="text-[11px] text-[#0B2A5B] font-medium leading-tight">
                      Livraison gratuite dès {formatPrice(FREE_THRESHOLD)} —{" "}
                      <span className="font-bold">
                        il vous manque {formatPrice(FREE_THRESHOLD - subtotal)}
                      </span>
                    </p>
                  </div>
                  <div className="w-full h-1.5 bg-white rounded-full overflow-hidden">
                    <div
                      className="bg-[#0B2A5B] h-full rounded-full transition-all duration-300"
                      style={{ width: `${freeShippingProgress}%` }}
                    />
                  </div>
                </div>
              ) : (
                <div className="p-2.5 bg-emerald-50 border border-emerald-200/60 rounded-xl text-[11px] font-semibold text-emerald-700 flex items-center gap-1.5">
                  <span>✓</span>
                  <span>Vous bénéficiez de la livraison gratuite partout au Maroc !</span>
                </div>
              )}

              {/* Total */}
              <div className="flex justify-between font-bold text-base pt-3 mt-1 border-t border-[#E2E8F0]">
                <span className="text-[#0F172A]">Total estimé</span>
                <span className="text-[#0B2A5B] text-lg font-extrabold">{formatPrice(total)}</span>
              </div>
              <p className="text-[11px] text-[#475569] -mt-1 font-medium">
                Paiement à la livraison · Taxes incluses
              </p>
            </div>

            {/* CTA */}
            <div className="px-6 pb-6 flex flex-col gap-3">
              <Link
                href="/checkout"
                id="cart-to-checkout"
                className="flex items-center justify-center gap-2 w-full h-12 bg-[#DC2626] hover:bg-[#B91C1C] text-white font-bold text-sm sm:text-base rounded-xl transition-all shadow-xs hover:shadow-md cursor-pointer"
              >
                Passer la commande
                <ArrowRight className="w-4 h-4" />
              </Link>
              <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#475569] font-medium">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Paiement sécurisé en espèces à la livraison</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

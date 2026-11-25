import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import {
  CheckCircle2,
  Package,
  Truck,
  Banknote,
  ArrowRight,
  BookOpen,
  PhoneCall,
} from "lucide-react"
import { createAdminClient } from "@/lib/supabase/server"
import { formatPrice, formatProductTitle } from "@/lib/utils"
import { SafeImage } from "@/components/ui/SafeImage"
import { getStoreSettings } from "@/lib/supabase/queries"
import type { Database } from "@/types/database"

function formatMoroccanPhone(phoneStr: string | null | undefined): string {
  if (!phoneStr) return ""
  const digits = phoneStr.replace(/[^0-9]/g, "")
  if (digits.startsWith("212") && digits.length === 11) {
    return `+212 ${digits.slice(3, 4)} ${digits.slice(4, 6)} ${digits.slice(6, 8)} ${digits.slice(8, 10)} ${digits.slice(10)}`
  }
  if (digits.startsWith("0") && digits.length === 10) {
    return `+212 ${digits.slice(1, 2)} ${digits.slice(2, 4)} ${digits.slice(4, 6)} ${digits.slice(6, 8)} ${digits.slice(8)}`
  }
  if (digits.length === 9) {
    return `+212 ${digits.slice(0, 1)} ${digits.slice(1, 3)} ${digits.slice(3, 5)} ${digits.slice(5, 7)} ${digits.slice(7)}`
  }
  return phoneStr
}

// ── Types ──────────────────────────────────────────────────────
type OrderRow = Database["public"]["Tables"]["orders"]["Row"]
type OrderItemRow = Database["public"]["Tables"]["order_items"]["Row"]

type FullOrder = OrderRow & {
  order_items: OrderItemRow[]
}

export const metadata: Metadata = {
  title: "Commande confirmée",
  description: "Votre commande ProExcel a bien été enregistrée.",
  robots: { index: false, follow: false },
}

// ── Page ───────────────────────────────────────────────────────
export default async function SuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string }>
}) {
  const { order: orderId } = await searchParams

  if (!orderId) {
    redirect("/")
  }

  // Fetch order with items using admin client (bypasses RLS — safe in server component)
  let order: FullOrder | null = null

  try {
    const supabase = await createAdminClient()
    const { data } = await supabase
      .from("orders")
      .select("*, order_items(*, product:products(primary_image, images))")
      .eq("id", orderId)
      .maybeSingle<FullOrder>()
    order = data
  } catch (err) {
    console.warn("[success] Could not fetch order from Supabase:", err)
  }

  // Fallback demo order for local/offline preview
  const displayOrder: FullOrder = order ?? {
    id: orderId,
    order_number: `CMD-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${orderId.slice(0, 5).toUpperCase()}`,
    user_id: null,
    customer_name: "Client ProExcel",
    customer_email: "",
    customer_phone: "06XXXXXXXX",
    status: "confirmed",
    payment_status: "pending",
    payment_method: "cod",
    subtotal: 149,
    shipping_cost: 25,
    discount_amount: 0,
    total: 174,
    coupon_code: null,
    notes: null,
    shipping_address: {
      full_name: "Client ProExcel",
      phone: "06XXXXXXXX",
      address: "Adresse de livraison",
      city: "Casablanca",
    },
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    order_items: [
      {
        id: "item-1",
        order_id: orderId,
        product_id: "1",
        product_name_snapshot: "Articles de papeterie et fournitures scolaires",
        price_snapshot: 149,
        quantity: 1,
        subtotal: 149,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    ],
  }

  const shippingAddress = displayOrder.shipping_address as {
    full_name: string
    phone: string
    address: string
    city: string
  } | null

  // ── Date formatting (French lowercase) ──────────────────────
  const orderDate = new Date(displayOrder.created_at).toLocaleDateString("fr-FR", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  }).toLowerCase()

  return (
    <div className="container-site py-10 lg:py-16 max-w-2xl mx-auto">
      {/* ── Success header with Emerald Checkmark ─────────────── */}
      <div className="text-center mb-10">
        <div className="inline-flex w-20 h-20 rounded-full bg-emerald-50 border border-emerald-200/80 items-center justify-center mb-5 shadow-2xs">
          <CheckCircle2
            className="w-10 h-10 text-emerald-600"
            strokeWidth={1.75}
          />
        </div>
        <h1 className="text-2xl lg:text-3xl font-extrabold text-[#0F172A] tracking-tight mb-2">
          Commande confirmée !
        </h1>
        <p className="text-xs sm:text-sm text-[#475569] max-w-md mx-auto leading-relaxed">
          Merci pour votre confiance. Votre commande a bien été enregistrée par notre équipe{" "}
          <span className="font-semibold text-[#0B2A5B]">ProExcel</span>.
        </p>
      </div>

      {/* ── Order card ─────────────────────────────────────── */}
      <div className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden shadow-xs">
        {/* Navy Header Banner */}
        <div className="bg-[#0B2A5B] px-6 py-5 flex items-center justify-between gap-4 text-white">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-white/70 mb-0.5">
              Numéro de commande
            </p>
            <p className="font-bold text-lg text-white tracking-tight">
              #{displayOrder.order_number}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-bold uppercase tracking-wider text-white/70 mb-0.5">
              Date
            </p>
            <p className="text-xs font-semibold text-white/90">
              {orderDate}
            </p>
          </div>
        </div>

        {/* Order summary stats in 3 columns */}
        <div className="grid grid-cols-3 divide-x divide-[#E2E8F0] border-b border-[#E2E8F0] bg-[#F6F8FC]/50">
          {[
            {
              icon: <Package className="w-4 h-4 text-[#0B2A5B]" strokeWidth={2} />,
              label: "Articles",
              value: `${displayOrder.order_items.length} article${displayOrder.order_items.length > 1 ? "s" : ""}`,
            },
            {
              icon: <Truck className="w-4 h-4 text-[#0B2A5B]" strokeWidth={2} />,
              label: "Livraison",
              value: displayOrder.shipping_cost === 0 ? "Gratuite" : formatPrice(displayOrder.shipping_cost),
            },
            {
              icon: <Banknote className="w-4 h-4 text-[#0B2A5B]" strokeWidth={2} />,
              label: "Paiement",
              value: "À la livraison",
            },
          ].map((stat) => (
            <div key={stat.label} className="px-4 py-4 text-center">
              <div className="flex justify-center mb-1">
                {stat.icon}
              </div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#475569] mb-0.5">
                {stat.label}
              </p>
              <p className="text-xs sm:text-sm font-bold text-[#0F172A]">
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        {/* Items list */}
        <div className="px-6 py-5 border-b border-[#E2E8F0]">
          <h2 className="text-[11px] font-bold uppercase tracking-wider text-[#475569] mb-4">
            Articles commandés
          </h2>
          <div className="flex flex-col gap-3">
            {displayOrder.order_items.map((item) => {
              const itemImage = (item as any)?.product?.primary_image || (item as any)?.product?.images?.[0] || null
              return (
                <div key={item.id} className="flex items-center gap-3">
                  {itemImage ? (
                    <div className="relative w-10 h-10 rounded-lg overflow-hidden shrink-0 border border-slate-200 bg-white shadow-2xs">
                      <SafeImage
                        src={itemImage}
                        alt={item.product_name_snapshot}
                        fill
                        sizes="40px"
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <div className="w-10 h-10 rounded-lg bg-[#EEF3FB] text-[#0B2A5B] flex items-center justify-center shrink-0 border border-[#E2E8F0]">
                      <BookOpen className="w-4 h-4" strokeWidth={1.75} />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-[#0F172A] truncate">
                      {formatProductTitle(item.product_name_snapshot)}
                    </p>
                    <p className="text-[11px] text-[#475569]">
                      Qté : {item.quantity}
                    </p>
                  </div>
                  <p className="text-xs font-bold text-[#0F172A] shrink-0">
                    {formatPrice(item.subtotal)}
                  </p>
                </div>
              )
            })}
          </div>
        </div>

        {/* Price breakdown */}
        <div className="px-6 py-5 border-b border-[#E2E8F0] flex flex-col gap-2.5">
          <div className="flex justify-between text-xs sm:text-sm">
            <span className="text-[#475569]">Sous-total</span>
            <span className="font-semibold text-[#0F172A]">{formatPrice(displayOrder.subtotal)}</span>
          </div>
          <div className="flex justify-between text-xs sm:text-sm">
            <span className="text-[#475569]">Frais de livraison</span>
            {displayOrder.shipping_cost === 0 ? (
              <span className="font-semibold text-emerald-600">Gratuite</span>
            ) : (
              <span className="font-semibold text-[#0F172A]">{formatPrice(displayOrder.shipping_cost)}</span>
            )}
          </div>
          {displayOrder.discount_amount > 0 && (
            <div className="flex justify-between text-xs sm:text-sm">
              <span className="text-[#475569]">
                Réduction{displayOrder.coupon_code ? ` (${displayOrder.coupon_code})` : ""}
              </span>
              <span className="font-semibold text-emerald-600">
                -{formatPrice(displayOrder.discount_amount)}
              </span>
            </div>
          )}
          <div className="flex justify-between font-bold text-base pt-2.5 mt-0.5 border-t border-[#E2E8F0]">
            <span className="text-[#0F172A]">Montant total</span>
            <span className="text-[#0B2A5B] text-lg font-extrabold">{formatPrice(displayOrder.total)}</span>
          </div>
        </div>

        {/* Delivery address */}
        {shippingAddress && (
          <div className="px-6 py-5 border-b border-[#E2E8F0]">
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-[#475569] mb-2.5">
              Adresse de livraison
            </h2>
            <div className="text-xs text-[#475569] leading-relaxed space-y-0.5">
              <p className="font-bold text-[#0F172A]">
                {shippingAddress.full_name}
              </p>
              <p>{shippingAddress.address}</p>
              <p>{shippingAddress.city}</p>
              <p className="text-[#0F172A] font-semibold">{formatMoroccanPhone(shippingAddress.phone)}</p>
            </div>
          </div>
        )}

        {/* Info note */}
        <div className="px-6 py-4 bg-[#F6F8FC] flex items-center gap-3">
          <PhoneCall className="w-5 h-5 text-[#0B2A5B] shrink-0" />
          <p className="text-xs text-[#475569] leading-relaxed">
            Notre service client vous contactera par téléphone pour valider l&apos;heure de passage du livreur.
          </p>
        </div>
      </div>

      {/* ── Action Buttons ────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row gap-3 mt-6">
        <Link
          href="/boutique"
          className="flex-1 flex items-center justify-center gap-2 h-12 bg-[#DC2626] hover:bg-[#B91C1C] text-white font-bold text-sm rounded-xl transition-all shadow-xs hover:shadow-md cursor-pointer"
        >
          <span>Continuer mes achats</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
        <Link
          href="/suivre-commande"
          className="flex-1 flex items-center justify-center gap-2 h-12 border border-[#E2E8F0] bg-white text-[#0B2A5B] hover:bg-[#F6F8FC] font-semibold text-sm rounded-xl transition-colors shadow-2xs"
        >
          <span>Suivre ma commande</span>
        </Link>
      </div>
    </div>
  )
}

"use client"

import { useState, useMemo, useRef, useEffect, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"
import {
  Eye,
  ExternalLink,
  MapPin,
  Mail,
  Phone,
  ShoppingBag,
  Clock,
  ChevronDown,
  MoreHorizontal,
  MessageSquare,
  Check,
  AlertTriangle,
  X,
} from "lucide-react"
import { DataTable, type Column, type FilterTab } from "@/components/admin/DataTable"
import { StatusBadge, type StatusType } from "@/components/admin/StatusBadge"
import { AdminDrawer } from "@/components/admin/AdminDrawer"
import { PageHeader } from "@/components/admin/PageHeader"
import { createClient } from "@/lib/supabase/client"
import { formatPrice } from "@/lib/utils"
import type { AdminOrderRow } from "@/lib/admin/admin-queries"

// Valid next status transitions
const VALID_TRANSITIONS: Record<string, { status: AdminOrderRow["status"]; label: string; tone: "blue" | "green" | "amber" | "red" }[]> = {
  pending: [
    { status: "confirmed", label: "Confirmer la commande", tone: "blue" },
    { status: "cancelled", label: "Annuler la commande", tone: "red" },
  ],
  confirmed: [
    { status: "processing", label: "Passer en préparation", tone: "blue" },
    { status: "cancelled", label: "Annuler la commande", tone: "red" },
  ],
  processing: [
    { status: "shipped", label: "Marquer comme expédiée", tone: "blue" },
    { status: "cancelled", label: "Annuler la commande", tone: "red" },
  ],
  shipped: [
    { status: "delivered", label: "Marquer comme livrée", tone: "green" },
    { status: "cancelled", label: "Annuler la commande", tone: "red" },
  ],
  delivered: [
    { status: "cancelled", label: "Annuler la commande", tone: "red" },
  ],
  cancelled: [
    { status: "pending", label: "Rouvrir (En attente)", tone: "amber" },
  ],
}

// ── Interactive Status Button & Glass Popover ─────────────────
function OrderStatusButton({
  status,
  orderId,
  onChange,
}: {
  status: AdminOrderRow["status"]
  orderId: string
  onChange: (id: string, newStatus: AdminOrderRow["status"]) => void
}) {
  const [open, setOpen] = useState(false)
  const popoverRef = useRef<HTMLDivElement>(null)

  const transitions = VALID_TRANSITIONS[status] || []

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    if (open) {
      document.addEventListener("mousedown", handleClickOutside)
    }
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [open])

  return (
    <div className="relative inline-block" ref={popoverRef} onClick={(e) => e.stopPropagation()}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border border-[#E9EDF3] bg-white hover:bg-[#F3F5F9] text-[#0F172A] shadow-2xs transition-all cursor-pointer focus-visible:ring-2 focus-visible:ring-[#0B2A5B]"
      >
        <StatusBadge status={status} variant="dot" className="p-0 border-0" />
        <ChevronDown className="w-3 h-3 text-[#64748B] opacity-70" />
      </button>

      {open && (
        <div className="absolute left-0 mt-1.5 w-52 rounded-[14px] bg-white/95 backdrop-blur-md border border-[#E9EDF3] shadow-[0_12px_32px_-12px_rgba(15,23,42,0.18)] z-50 p-1.5 space-y-1 animate-in fade-in zoom-in-95 duration-150">
          <p className="px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-wider text-[#64748B]">
            Passer la commande à :
          </p>

          {transitions.length > 0 ? (
            transitions.map((item) => (
              <button
                key={item.status}
                type="button"
                onClick={() => {
                  onChange(orderId, item.status)
                  setOpen(false)
                }}
                className="w-full flex items-center justify-between px-2.5 py-2 rounded-[10px] text-xs font-semibold text-left transition-colors cursor-pointer hover:bg-[#F3F5F9] text-[#0F172A]"
              >
                <span>{item.label}</span>
                <span
                  className={`w-2 h-2 rounded-full ${
                    item.tone === "green"
                      ? "bg-[#16A34A]"
                      : item.tone === "blue"
                      ? "bg-[#2563EB]"
                      : item.tone === "amber"
                      ? "bg-[#D97706]"
                      : "bg-[#DC2626]"
                  }`}
                />
              </button>
            ))
          ) : (
            <p className="px-2.5 py-1.5 text-xs text-[#64748B] italic">Aucune action disponible</p>
          )}
        </div>
      )}
    </div>
  )
}

// ── Quiet Row Action Menu ─────────────────────────────────────
function OrderRowMenu({
  order,
  onPreview,
}: {
  order: AdminOrderRow
  onPreview: () => void
}) {
  const [open, setOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    if (open) {
      document.addEventListener("mousedown", handleClickOutside)
    }
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [open])

  const cleanPhone = order.customer_phone?.replace(/[^\d+]/g, "")

  return (
    <div className="relative flex items-center justify-end gap-1" ref={menuRef} onClick={(e) => e.stopPropagation()}>
      <button
        type="button"
        onClick={onPreview}
        className="w-9 h-9 rounded-[10px] text-[#64748B] hover:text-[#0B2A5B] hover:bg-[#EEF3FB] transition-colors flex items-center justify-center cursor-pointer min-h-[36px]"
        title="Aperçu rapide"
        aria-label={`Aperçu rapide #${order.order_number}`}
      >
        <Eye className="w-4 h-4" />
      </button>

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="w-9 h-9 rounded-[10px] text-[#64748B] hover:text-[#0F172A] hover:bg-[#F3F5F9] transition-colors flex items-center justify-center cursor-pointer min-h-[36px]"
        title="Autres options"
        aria-label="Options commande"
      >
        <MoreHorizontal className="w-4 h-4" />
      </button>

      {open && (
        <div className="absolute right-0 top-10 w-52 rounded-[14px] bg-white border border-[#E9EDF3] shadow-[0_12px_32px_-12px_rgba(15,23,42,0.18)] z-50 p-1.5 space-y-0.5 animate-in fade-in zoom-in-95 duration-150">
          <Link
            href={`/admin/orders/${order.id}`}
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 px-3 py-2 rounded-[10px] text-xs font-semibold text-[#0F172A] hover:bg-[#F3F5F9] transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5 text-[#64748B]" />
            <span>Ouvrir la commande</span>
          </Link>

          {cleanPhone && (
            <a
              href={`https://wa.me/${cleanPhone}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 rounded-[10px] text-xs font-semibold text-[#16A34A] hover:bg-[#ECFDF3] transition-colors"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Contacter sur WhatsApp</span>
            </a>
          )}
        </div>
      )}
    </div>
  )
}

function OrdersContent({ initialOrders }: { initialOrders: AdminOrderRow[] }) {
  const searchParams = useSearchParams()
  const initialStatus = searchParams.get("status") ?? "all"

  const [orders, setOrders] = useState<AdminOrderRow[]>(initialOrders)
  const [activeTab, setActiveTab] = useState<string>(initialStatus)
  const [previewOrder, setPreviewOrder] = useState<AdminOrderRow | null>(null)

  const orderTabs: FilterTab[] = [
    { id: "all", label: "Toutes", count: orders.length },
    { id: "pending", label: "En attente", count: orders.filter((o) => o.status === "pending").length },
    { id: "confirmed", label: "Confirmées", count: orders.filter((o) => o.status === "confirmed").length },
    { id: "processing", label: "En préparation", count: orders.filter((o) => o.status === "processing").length },
    { id: "shipped", label: "Expédiées", count: orders.filter((o) => o.status === "shipped").length },
    { id: "delivered", label: "Livrées", count: orders.filter((o) => o.status === "delivered").length },
    { id: "cancelled", label: "Annulées", count: orders.filter((o) => o.status === "cancelled").length },
  ]

  async function handleStatusChange(orderId: string, newStatus: AdminOrderRow["status"]) {
    // Optimistic update
    setOrders((prev) =>
      prev.map((ord) => (ord.id === orderId ? { ...ord, status: newStatus } : ord))
    )
    if (previewOrder?.id === orderId) {
      setPreviewOrder((prev) => prev ? { ...prev, status: newStatus } : null)
    }

    try {
      const supabase = createClient()
      if (newStatus === "cancelled") {
        await supabase.rpc("cancel_order_and_restore_stock", {
          p_order_id: orderId,
          p_note: "Annulation manuelle par l'administrateur",
        })
      } else {
        await supabase
          .from("orders")
          .update({ status: newStatus, updated_at: new Date().toISOString() })
          .eq("id", orderId)

        await supabase.from("order_status_history").insert({
          order_id: orderId,
          status: newStatus,
          note: `Statut modifié vers ${newStatus}`,
        })
      }
    } catch (err) {
      console.warn("[admin-orders] Error updating order status:", err)
    }
  }

  const filteredOrders = useMemo(() => {
    if (activeTab === "all") return orders
    return orders.filter((o) => o.status === activeTab)
  }, [orders, activeTab])

  const columns: Column<AdminOrderRow>[] = [
    {
      key: "order_number",
      header: "N° Commande",
      sortable: true,
      render: (ord) => (
        <div>
          <span className="font-semibold text-[#0F172A] block">{ord.order_number}</span>
          <span className="text-[12px] text-[#64748B]">
            {new Date(ord.created_at).toLocaleDateString("fr-FR", {
              day: "numeric",
              month: "short",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>
        </div>
      ),
    },
    {
      key: "customer_name",
      header: "Client",
      sortable: true,
      render: (ord) => {
        const address =
          typeof ord.shipping_address === "object" && ord.shipping_address
            ? (ord.shipping_address as any)
            : null
        return (
          <div>
            <span className="font-semibold text-[#0F172A] block">{ord.customer_name}</span>
            <span className="text-[12px] text-[#64748B] block truncate max-w-xs">
              {ord.customer_phone} {address?.city ? `· ${address.city}` : ""}
            </span>
          </div>
        )
      },
    },
    {
      key: "total",
      header: "Total",
      sortable: true,
      className: "text-right",
      render: (ord) => (
        <div className="text-right tabular-nums">
          <span className="font-bold text-[#0F172A] block">{formatPrice(ord.total)}</span>
          <span className="text-[11.5px] text-[#64748B] block">
            {ord.item_count} article{ord.item_count > 1 ? "s" : ""}
          </span>
        </div>
      ),
    },
    {
      key: "payment",
      header: "Paiement",
      render: (ord) => {
        const isCod = ord.payment_method === "cod"
        const isPaid = ord.payment_status === "paid"

        if (isCod) {
          return (
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                isPaid ? "text-[#16A34A]" : "text-[#D97706]"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isPaid ? "bg-[#16A34A]" : "bg-[#D97706]"
                }`}
              />
              <span>{isPaid ? "Payé" : "À encaisser"}</span>
            </span>
          )
        }

        return (
          <div className="text-xs">
            <span className="text-[#0F172A] font-medium block">
              {ord.payment_method || "Paiement direct"}
            </span>
            <span
              className={`inline-flex items-center gap-1 text-[11px] ${
                isPaid ? "text-[#16A34A]" : "text-[#64748B]"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isPaid ? "bg-[#16A34A]" : "bg-[#94A3B8]"
                }`}
              />
              {isPaid ? "Payé" : "En attente"}
            </span>
          </div>
        )
      },
    },
    {
      key: "status",
      header: "Statut",
      render: (ord) => (
        <OrderStatusButton
          status={ord.status}
          orderId={ord.id}
          onChange={handleStatusChange}
        />
      ),
    },
    {
      key: "actions",
      header: "",
      className: "text-right",
      render: (ord) => (
        <OrderRowMenu order={ord} onPreview={() => setPreviewOrder(ord)} />
      ),
    },
  ]

  return (
    <div className="space-y-6">
      {/* ── Page Header ───────────────────────────────────────── */}
      <PageHeader
        title="Commandes"
        subtitle="Gérez les commandes, validez les expéditions et suivez les règlements."
      />

      {/* ── Orders DataTable ───────────────────────────────────── */}
      <DataTable
        data={filteredOrders}
        columns={columns}
        searchPlaceholder="Rechercher par n° de commande, client ou téléphone…"
        searchKeys={["order_number", "customer_name", "customer_phone"]}
        filterTabs={orderTabs}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onRowClick={(ord) => setPreviewOrder(ord)}
      />

      {/* ── Glass Drawer Preview for Order ───────────────────── */}
      {previewOrder && (
        <AdminDrawer
          open={Boolean(previewOrder)}
          onClose={() => setPreviewOrder(null)}
          title={`Commande #${previewOrder.order_number}`}
          subtitle={`Passée le ${new Date(previewOrder.created_at).toLocaleDateString("fr-FR", {
            day: "numeric",
            month: "long",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          })}`}
          footer={
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setPreviewOrder(null)}
                className="h-10 px-4 rounded-[12px] border border-[#E9EDF3] bg-white text-xs font-semibold text-[#0F172A] hover:bg-[#F3F5F9] transition-colors cursor-pointer min-h-[44px]"
              >
                Fermer
              </button>
              <Link
                href={`/admin/orders/${previewOrder.id}`}
                className="inline-flex items-center gap-1.5 h-10 px-4 rounded-[12px] bg-[#0B2A5B] hover:bg-[#123B7A] text-white text-xs font-semibold shadow-xs transition-colors min-h-[44px]"
              >
                <span>Voir la page complète</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>
          }
        >
          <div className="space-y-6 p-6">
            {/* Customer Contact */}
            <div className="p-4 rounded-[16px] bg-[#F3F5F9] border border-[#E9EDF3] space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                Coordonnées du client
              </span>
              <p className="font-bold text-sm text-[#0F172A]">{previewOrder.customer_name}</p>
              {previewOrder.customer_email && (
                <p className="text-xs text-[#64748B] flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5" />
                  <span>{previewOrder.customer_email}</span>
                </p>
              )}
              {previewOrder.customer_phone && (
                <p className="text-xs text-[#64748B] flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5" />
                  <span>{previewOrder.customer_phone}</span>
                </p>
              )}
            </div>

            {/* Total and Status */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-4 rounded-[16px] border border-[#E9EDF3] bg-white">
                <span className="text-[11px] font-semibold text-[#64748B] block">Total TTC</span>
                <span className="text-xl font-bold text-[#0F172A] tabular-nums mt-1 block">
                  {formatPrice(previewOrder.total)}
                </span>
              </div>
              <div className="p-4 rounded-[16px] border border-[#E9EDF3] bg-white">
                <span className="text-[11px] font-semibold text-[#64748B] block">Statut actuel</span>
                <div className="mt-2">
                  <StatusBadge status={previewOrder.status} />
                </div>
              </div>
            </div>
          </div>
        </AdminDrawer>
      )}
    </div>
  )
}

export function OrdersTable({ initialOrders }: { initialOrders: AdminOrderRow[] }) {
  return (
    <Suspense
      fallback={
        <div className="p-12 text-center text-[#64748B] text-xs">
          Chargement des commandes…
        </div>
      }
    >
      <OrdersContent initialOrders={initialOrders} />
    </Suspense>
  )
}

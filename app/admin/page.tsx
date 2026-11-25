"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import {
  Package,
  ShoppingCart,
  Users,
  DollarSign,
  Plus,
  ArrowRight,
  CheckCircle2,
  Trash2,
  ExternalLink,
  MapPin,
  Mail,
  Phone,
  Calendar,
  X,
  AlertTriangle,
} from "lucide-react"
import { StatCard } from "@/components/admin/StatCard"
import { AdminCard } from "@/components/admin/AdminCard"
import { StatusBadge, type StatusType } from "@/components/admin/StatusBadge"
import { AdminDrawer } from "@/components/admin/AdminDrawer"
import { SafeImage } from "@/components/ui/SafeImage"
import {
  RevenueAreaChart,
  OrdersStatusDonut,
  type MonthlyRevenuePoint,
} from "@/components/admin/dashboard/DashboardCharts"
import { createClient } from "@/lib/supabase/client"
import { cn, formatPrice, formatProductTitle } from "@/lib/utils"

interface RecentOrder {
  id: string
  order_number: string
  customer_name: string
  customer_email?: string | null
  customer_phone?: string | null
  shipping_address?: any
  total: number
  status: StatusType
  created_at: string
}

interface LowStockProduct {
  id: string
  name: string
  stock_quantity: number
  image?: string | null
}

interface AdminNote {
  id: string
  text: string
  completed: boolean
}

const DEFAULT_NOTES: AdminNote[] = [
  { id: "note-1", text: "Vérifier le stock de ramettes et cahiers Clairefontaine", completed: false },
  { id: "note-2", text: "Confirmer l'expédition des commandes en attente", completed: true },
  { id: "note-3", text: "Actualiser les tarifs des fournitures de bureau", completed: false },
]

export default function AdminDashboardPage() {
  const [isLoading, setIsLoading] = useState(true)

  // Database Metrics State
  const [totalProducts, setTotalProducts] = useState(0)
  const [totalOrdersThisMonth, setTotalOrdersThisMonth] = useState(0)
  const [ordersTrend, setOrdersTrend] = useState<number | undefined>(undefined)
  const [totalCustomers, setTotalCustomers] = useState(0)
  const [totalRevenue, setTotalRevenue] = useState(0)
  const [revenueTrend, setRevenueTrend] = useState<number | undefined>(undefined)

  const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([])
  const [lowStockProducts, setLowStockProducts] = useState<LowStockProduct[]>([])

  // Drawer state for recent order preview
  const [selectedOrder, setSelectedOrder] = useState<RecentOrder | null>(null)

  // Status breakdown for donut ring widget
  const [statusCounts, setStatusCounts] = useState({
    delivered: 0,
    processing: 0,
    pending: 0,
    cancelled: 0,
    total: 0,
  })

  // Monthly revenue breakdown for area chart
  const [monthlyChartData, setMonthlyChartData] = useState<MonthlyRevenuePoint[]>([])

  // Admin Notes (persistent via localStorage)
  const [notes, setNotes] = useState<AdminNote[]>([])
  const [newNoteText, setNewNoteText] = useState("")

  // Load notes from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem("proexcel_admin_notes")
      if (saved) {
        setNotes(JSON.parse(saved))
      } else {
        setNotes(DEFAULT_NOTES)
      }
    } catch {
      setNotes(DEFAULT_NOTES)
    }
  }, [])

  function updateNotes(updated: AdminNote[]) {
    setNotes(updated)
    try {
      localStorage.setItem("proexcel_admin_notes", JSON.stringify(updated))
    } catch {}
  }

  function handleToggleNote(id: string) {
    updateNotes(
      notes.map((n) => (n.id === id ? { ...n, completed: !n.completed } : n))
    )
  }

  function handleAddNote(e: React.FormEvent) {
    e.preventDefault()
    if (!newNoteText.trim()) return
    const newNote: AdminNote = {
      id: `note-${Date.now()}`,
      text: newNoteText.trim(),
      completed: false,
    }
    updateNotes([newNote, ...notes])
    setNewNoteText("")
  }

  function handleDeleteNote(id: string) {
    updateNotes(notes.filter((n) => n.id !== id))
  }

  // Fetch real data from Supabase
  useEffect(() => {
    async function loadDashboardData() {
      setIsLoading(true)
      try {
        const supabase = createClient()

        // 1. Query total products count
        const { count: prodCount } = await supabase
          .from("products")
          .select("*", { count: "exact", head: true })
        setTotalProducts(prodCount ?? 0)

        // 2. Query total customers (profiles)
        const { count: customerCount } = await supabase
          .from("profiles")
          .select("*", { count: "exact", head: true })
        setTotalCustomers(customerCount ?? 0)

        // 3. Query all orders for calculations
        const { data: ordersData } = await supabase
          .from("orders")
          .select(
            "id, order_number, customer_name, customer_email, customer_phone, shipping_address, total, status, created_at"
          )
          .order("created_at", { ascending: false })

        if (ordersData && ordersData.length > 0) {
          const allOrders = ordersData as any[]

          // Recent 5 orders
          setRecentOrders(
            allOrders.slice(0, 5).map((o) => ({
              id: o.id,
              order_number: o.order_number,
              customer_name: o.customer_name || "Client ProExcel",
              customer_email: o.customer_email,
              customer_phone: o.customer_phone,
              shipping_address: o.shipping_address,
              total: Number(o.total) || 0,
              status: o.status as StatusType,
              created_at: o.created_at,
            }))
          )

          // Overall revenue
          const totalRev = allOrders.reduce(
            (sum, o) => sum + (Number(o.total) || 0),
            0
          )
          setTotalRevenue(totalRev)

          // This month vs last month calculation
          const now = new Date()
          const currentMonth = now.getMonth()
          const currentYear = now.getFullYear()
          const prevMonth = currentMonth === 0 ? 11 : currentMonth - 1
          const prevYear = currentMonth === 0 ? currentYear - 1 : currentYear

          let thisMonthCount = 0
          let thisMonthRev = 0
          let lastMonthCount = 0
          let lastMonthRev = 0

          let delivered = 0
          let processing = 0
          let pending = 0
          let cancelled = 0

          const monthBuckets: Record<string, { revenue: number; orders: number }> = {}
          const monthNames = [
            "Jan",
            "Fév",
            "Mar",
            "Avr",
            "Mai",
            "Juin",
            "Juil",
            "Août",
            "Sep",
            "Oct",
            "Nov",
            "Déc",
          ]

          // Initialize last 6 months buckets
          for (let i = 5; i >= 0; i--) {
            const d = new Date(currentYear, currentMonth - i, 1)
            const key = `${monthNames[d.getMonth()]} ${d.getFullYear().toString().slice(-2)}`
            monthBuckets[key] = { revenue: 0, orders: 0 }
          }

          allOrders.forEach((o) => {
            const orderDate = new Date(o.created_at)
            const oMonth = orderDate.getMonth()
            const oYear = orderDate.getFullYear()
            const oTotal = Number(o.total) || 0

            // Current vs last month
            if (oMonth === currentMonth && oYear === currentYear) {
              thisMonthCount++
              thisMonthRev += oTotal
            } else if (oMonth === prevMonth && oYear === prevYear) {
              lastMonthCount++
              lastMonthRev += oTotal
            }

            // Status count
            if (o.status === "delivered") delivered++
            else if (
              o.status === "processing" ||
              o.status === "shipped" ||
              o.status === "confirmed"
            )
              processing++
            else if (o.status === "pending") pending++
            else if (o.status === "cancelled") cancelled++

            // Bucket aggregation
            const bucketKey = `${monthNames[oMonth]} ${oYear.toString().slice(-2)}`
            if (monthBuckets[bucketKey]) {
              monthBuckets[bucketKey].revenue += oTotal
              monthBuckets[bucketKey].orders += 1
            }
          })

          setTotalOrdersThisMonth(thisMonthCount)

          // Compute trends ONLY if comparison data is meaningful
          if (lastMonthCount > 0) {
            const orderDiff = Math.round(
              ((thisMonthCount - lastMonthCount) / lastMonthCount) * 100
            )
            setOrdersTrend(orderDiff)
          } else {
            setOrdersTrend(undefined)
          }

          if (lastMonthRev > 0) {
            const revDiff = Math.round(
              ((thisMonthRev - lastMonthRev) / lastMonthRev) * 100
            )
            setRevenueTrend(revDiff)
          } else {
            setRevenueTrend(undefined)
          }

          setStatusCounts({
            delivered,
            processing,
            pending,
            cancelled,
            total: allOrders.length,
          })

          setMonthlyChartData(
            Object.entries(monthBuckets).map(([month, data]) => ({
              month,
              revenue: Math.round(data.revenue),
              orders: data.orders,
            }))
          )
        }

        // 4. Query Low Stock Products (stock <= 5)
        const { data: lowStockData } = await supabase
          .from("products")
          .select("id, name, stock_quantity, product_images(url, is_primary)")
          .lte("stock_quantity", 5)
          .order("stock_quantity", { ascending: true })
          .limit(5)

        if (lowStockData) {
          setLowStockProducts(
            lowStockData.map((p: any) => {
              const img =
                p.product_images?.find((i: any) => i.is_primary)?.url ||
                p.product_images?.[0]?.url ||
                null
              return {
                id: p.id,
                name: p.name,
                stock_quantity: p.stock_quantity ?? 0,
                image: img,
              }
            })
          )
        }
      } catch (err) {
        console.warn("[AdminDashboard] Error loading live metrics:", err)
      } finally {
        setIsLoading(false)
      }
    }

    loadDashboardData()
  }, [])

  // Today's date formatted in French
  const todayFormatted = (() => {
    const d = new Date()
    const str = d.toLocaleDateString("fr-FR", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    })
    return str.charAt(0).toUpperCase() + str.slice(1)
  })()

  return (
    <div className="space-y-6 sm:space-y-8 antialiased">
      {/* ── 1. Page Header (Rhythm matching reference: Title + Date subtitle) ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
            Vue d&apos;ensemble
          </h1>
          <p className="text-xs sm:text-[13px] text-[#64748B] mt-1 flex items-center gap-1.5 font-medium">
            <Calendar className="w-3.5 h-3.5 text-[#0B2A5B]" />
            <span>{todayFormatted}</span>
          </p>
        </div>

        {/* Primary Navy Action Button (Desktop only, Mobile uses FAB) */}
        <div className="hidden sm:flex items-center gap-3">
          <Link
            href="/admin/products/new"
            className="inline-flex items-center gap-2 h-10 px-4 rounded-[12px] bg-[#0B2A5B] hover:bg-[#123B7A] active:scale-95 text-white text-xs font-semibold shadow-2xs hover:shadow-xs transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" strokeWidth={2.5} />
            <span>Nouveau produit</span>
          </Link>
        </div>
      </div>

      {/* ── 2. KPI Row: 4 Cards (2x2 on phone, 4 on desktop) ───────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
        {/* Références au catalogue */}
        <StatCard
          title="Références catalogue"
          value={isLoading ? "…" : totalProducts.toLocaleString("fr-FR")}
          icon={Package}
          showChange={false}
          subtitle="Articles actifs"
        />

        {/* Commandes du mois */}
        <StatCard
          title="Commandes du mois"
          value={isLoading ? "…" : totalOrdersThisMonth.toLocaleString("fr-FR")}
          icon={ShoppingCart}
          change={ordersTrend}
          period="vs mois dernier"
          subtitle="Nouvelles commandes"
        />

        {/* Clients enregistrés */}
        <StatCard
          title="Clients enregistrés"
          value={isLoading ? "…" : totalCustomers.toLocaleString("fr-FR")}
          icon={Users}
          showChange={false}
          subtitle="Comptes utilisateurs"
        />

        {/* Chiffre d'Affaires Cumulé */}
        <StatCard
          title="Chiffre d'affaires"
          value={isLoading ? "…" : formatPrice(totalRevenue)}
          icon={DollarSign}
          change={revenueTrend}
          period="vs mois dernier"
          subtitle="Total cumulé"
        />
      </div>

      {/* ── 3. Middle Row: Area Chart (span 8) + Orders Donut (span 4) ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-stretch">
        <div className="lg:col-span-8 flex flex-col">
          <RevenueAreaChart
            data={monthlyChartData}
            totalRevenue={totalRevenue}
            trend={revenueTrend}
          />
        </div>

        <div className="lg:col-span-4 flex flex-col">
          <OrdersStatusDonut
            delivered={statusCounts.delivered}
            processing={statusCounts.processing}
            pending={statusCounts.pending}
            cancelled={statusCounts.cancelled}
            total={statusCounts.total}
          />
        </div>
      </div>

      {/* ── 4. Bottom Row: Recent Orders (span 7) + Low Stock (span 5) ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start">
        {/* Recent Orders (span 7) */}
        <div className="lg:col-span-7">
          <AdminCard
            title="Commandes récentes"
            subtitle="Cliquez sur une commande pour afficher l'aperçu"
            action={
              <Link
                href="/admin/orders"
                className="text-xs font-semibold text-[#0B2A5B] hover:underline inline-flex items-center gap-1"
              >
                <span>Voir tout</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            }
          >
            {recentOrders.length > 0 ? (
              <div className="divide-y divide-[#E9EDF3]">
                {recentOrders.map((ord) => {
                  const initials = ord.customer_name
                    .split(" ")
                    .map((w) => w[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase()

                  return (
                    <div
                      key={ord.id}
                      onClick={() => setSelectedOrder(ord)}
                      className="flex items-center justify-between py-3 hover:bg-[#EEF3FB]/50 -mx-2 px-2.5 rounded-[12px] transition-colors cursor-pointer group"
                      role="button"
                      tabIndex={0}
                      aria-label={`Aperçu de la commande #${ord.order_number}`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-full bg-[#EEF3FB] text-[#0B2A5B] font-bold text-xs flex items-center justify-center shrink-0 group-hover:bg-[#0B2A5B] group-hover:text-white transition-colors shadow-2xs">
                          {initials || "CL"}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#0F172A] truncate">
                            {ord.customer_name}
                          </p>
                          <p className="text-[11px] text-[#64748B]">
                            #{ord.order_number}
                          </p>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <p className="text-xs font-bold text-[#0F172A] tabular-nums">
                          {formatPrice(ord.total)}
                        </p>
                        <div className="mt-0.5">
                          <StatusBadge status={ord.status} />
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <div className="py-12 text-center text-xs text-[#64748B]">
                <ShoppingCart className="w-6 h-6 mx-auto mb-1.5 stroke-[1.5]" />
                <span>Aucune commande récente</span>
              </div>
            )}
          </AdminCard>
        </div>

        {/* Low Stock List (span 5) */}
        <div className="lg:col-span-5">
          <AdminCard
            title="Stock faible"
            subtitle="Articles nécessitant un réassort"
            action={
              <Link
                href="/admin/inventory"
                className="text-xs font-semibold text-[#0B2A5B] hover:underline inline-flex items-center gap-1"
              >
                <span>Inventaire</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            }
          >
            {lowStockProducts.length > 0 ? (
              <div className="divide-y divide-[#E9EDF3]">
                {lowStockProducts.map((prod) => (
                  <Link
                    key={prod.id}
                    href={`/admin/products/${prod.id}/edit`}
                    className="flex items-center justify-between py-2.5 hover:bg-[#EEF3FB]/50 -mx-2 px-2.5 rounded-[12px] transition-colors group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative w-10 h-10 rounded-[10px] border border-[#E9EDF3] overflow-hidden bg-[#F3F5F9] shrink-0 shadow-2xs">
                        <SafeImage
                          src={prod.image || ""}
                          alt={prod.name}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform"
                        />
                      </div>
                      <p className="text-xs font-semibold text-[#0F172A] line-clamp-2 max-w-[180px] group-hover:text-[#0B2A5B]">
                        {formatProductTitle(prod.name)}
                      </p>
                    </div>

                    <span
                      className={cn(
                        "text-[11px] font-bold px-2 py-0.5 rounded-full shrink-0 border",
                        prod.stock_quantity === 0
                          ? "bg-[#FEF2F2] text-[#DC2626] border-[#DC2626]/30"
                          : "bg-[#FFF7E6] text-[#D97706] border-[#D97706]/30"
                      )}
                    >
                      {prod.stock_quantity > 0
                        ? `${prod.stock_quantity} restant${prod.stock_quantity > 1 ? "s" : ""}`
                        : "Rupture"}
                    </span>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="py-12 text-center text-xs text-[#64748B]">
                <CheckCircle2 className="w-6 h-6 mx-auto mb-1.5 text-[#16A34A]" />
                <span>Niveaux de stock satisfaisants</span>
              </div>
            )}
          </AdminCard>
        </div>
      </div>

      {/* ── 5. Full Width Row: Notes & Tasks ─────────────────────────── */}
      <AdminCard
        title="Notes et tâches"
        subtitle="Pense-bête interne pour l'équipe d'administration"
        action={
          <span className="text-[11px] font-bold text-[#64748B] bg-[#F3F5F9] border border-[#E9EDF3] px-2.5 py-0.5 rounded-full">
            {notes.filter((n) => !n.completed).length} restante{notes.filter((n) => !n.completed).length > 1 ? "s" : ""}
          </span>
        }
      >
        <div className="space-y-3">
          <form onSubmit={handleAddNote} className="flex items-center gap-2">
            <input
              type="text"
              value={newNoteText}
              onChange={(e) => setNewNoteText(e.target.value)}
              placeholder="+ Ajouter une nouvelle tâche ou un pense-bête…"
              className="flex-1 h-10 px-3.5 rounded-[12px] bg-[#F3F5F9] border border-[#E9EDF3] text-xs text-[#0F172A] placeholder:text-[#64748B] outline-none focus:bg-white focus:border-[#0B2A5B] focus:ring-2 focus:ring-[#0B2A5B]/10 transition-all"
            />
            <button
              type="submit"
              className="h-10 px-4 rounded-[12px] bg-[#0B2A5B] hover:bg-[#123B7A] text-white text-xs font-semibold transition-colors cursor-pointer shrink-0 shadow-2xs"
            >
              Ajouter
            </button>
          </form>

          <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
            {notes.map((note) => (
              <div
                key={note.id}
                className="flex items-center justify-between p-2.5 rounded-[12px] bg-[#F3F5F9] hover:bg-[#EEF3FB]/70 transition-colors group"
              >
                <label className="flex items-center gap-3 flex-1 min-w-0 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={note.completed}
                    onChange={() => handleToggleNote(note.id)}
                    className="w-4 h-4 rounded text-[#0B2A5B] accent-[#0B2A5B] cursor-pointer shrink-0"
                  />
                  <span
                    className={cn(
                      "text-xs transition-all truncate",
                      note.completed
                        ? "line-through text-[#94A3B8]"
                        : "text-[#0F172A] font-medium"
                    )}
                  >
                    {note.text}
                  </span>
                </label>

                <button
                  type="button"
                  onClick={() => handleDeleteNote(note.id)}
                  className="p-1.5 rounded-[8px] text-[#94A3B8] hover:text-[#DC2626] hover:bg-[#FEF2F2] opacity-0 group-hover:opacity-100 transition-all shrink-0 cursor-pointer"
                  title="Supprimer la note"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </AdminCard>

      {/* ── Order Preview Glass Drawer / Mobile Bottom Sheet ─────────── */}
      {selectedOrder && (
        <AdminDrawer
          open={Boolean(selectedOrder)}
          onClose={() => setSelectedOrder(null)}
          title={`Commande #${selectedOrder.order_number}`}
          subtitle={`Passée le ${new Date(selectedOrder.created_at).toLocaleDateString("fr-FR", {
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
                onClick={() => setSelectedOrder(null)}
                className="h-10 px-4 rounded-[12px] border border-[#E9EDF3] bg-white text-xs font-semibold text-[#0F172A] hover:bg-[#F3F5F9] transition-colors cursor-pointer"
              >
                Fermer
              </button>
              <Link
                href={`/admin/orders/${selectedOrder.id}`}
                className="inline-flex items-center gap-1.5 h-10 px-4 rounded-[12px] bg-[#0B2A5B] hover:bg-[#123B7A] text-white text-xs font-semibold shadow-2xs transition-colors"
              >
                <span>Ouvrir la commande</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>
          }
        >
          <div className="space-y-6 text-xs">
            {/* Status & Total Summary */}
            <div className="p-4 rounded-[16px] bg-[#F3F5F9] border border-[#E9EDF3] flex items-center justify-between">
              <div>
                <p className="text-[#64748B] text-[11px] font-medium">Statut actuel</p>
                <div className="mt-1">
                  <StatusBadge status={selectedOrder.status} />
                </div>
              </div>
              <div className="text-right">
                <p className="text-[#64748B] text-[11px] font-medium">Montant total</p>
                <p className="text-lg font-bold text-[#0F172A] tabular-nums mt-0.5">
                  {formatPrice(selectedOrder.total)}
                </p>
              </div>
            </div>

            {/* Customer Details */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-[#0F172A] uppercase tracking-wider">
                Informations client
              </h4>
              <div className="p-4 rounded-[16px] bg-white border border-[#E9EDF3] space-y-2.5">
                <div className="flex items-center gap-2 text-[#0F172A] font-semibold">
                  <div className="w-6 h-6 rounded-[6px] bg-[#EEF3FB] text-[#0B2A5B] flex items-center justify-center">
                    <Users className="w-3.5 h-3.5" />
                  </div>
                  <span>{selectedOrder.customer_name}</span>
                </div>

                {selectedOrder.customer_email && (
                  <div className="flex items-center gap-2 text-[#64748B] pl-8">
                    <Mail className="w-3.5 h-3.5 text-[#94A3B8]" />
                    <span>{selectedOrder.customer_email}</span>
                  </div>
                )}

                {selectedOrder.customer_phone && (
                  <div className="flex items-center gap-2 text-[#64748B] pl-8">
                    <Phone className="w-3.5 h-3.5 text-[#94A3B8]" />
                    <span>{selectedOrder.customer_phone}</span>
                  </div>
                )}

                {selectedOrder.shipping_address && (
                  <div className="flex items-start gap-2 text-[#64748B] pl-8 pt-1 border-t border-[#E9EDF3]">
                    <MapPin className="w-3.5 h-3.5 text-[#94A3B8] shrink-0 mt-0.5" />
                    <span className="leading-relaxed">
                      {typeof selectedOrder.shipping_address === "string"
                        ? selectedOrder.shipping_address
                        : `${selectedOrder.shipping_address.address || ""}, ${selectedOrder.shipping_address.city || ""}`}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Cash on delivery notice */}
            <div className="p-4 rounded-[16px] bg-[#FFF7E6] border border-[#D97706]/20 text-[#D97706]">
              <p className="font-semibold mb-0.5">Paiement en espèces à la livraison</p>
              <p className="text-[11px] leading-relaxed">
                Vérifiez les coordonnées téléphoniques avant d&apos;expédier le colis.
              </p>
            </div>
          </div>
        </AdminDrawer>
      )}
    </div>
  )
}

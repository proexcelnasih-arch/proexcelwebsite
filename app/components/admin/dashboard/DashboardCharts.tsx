"use client"

import { useState, useMemo } from "react"
import { TrendingUp, TrendingDown } from "lucide-react"
import { cn, formatPrice } from "@/lib/utils"

export interface MonthlyRevenuePoint {
  month: string
  revenue: number
  orders: number
  previousRevenue?: number // Optional comparison series
}

interface RevenueAreaChartProps {
  data: MonthlyRevenuePoint[]
  totalRevenue: number
  trend?: number
  periodLabel?: string
}

/** Format Y-axis values compactly, e.g. 1400 -> "1,4 k DH", 500 -> "500 DH", 0 -> "0" */
function formatCompactY(val: number): string {
  if (val === 0) return "0"
  if (val >= 1000) {
    const k = (val / 1000).toLocaleString("fr-FR", {
      maximumFractionDigits: 1,
      minimumFractionDigits: val % 1000 === 0 ? 0 : 1,
    })
    return `${k} k DH`
  }
  return `${Math.round(val)} DH`
}

/** Generate a smooth cubic bezier SVG path across points */
function generateSmoothPath(pts: { x: number; y: number }[]): string {
  if (pts.length === 0) return ""
  if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`
  if (pts.length === 2) return `M ${pts[0].x} ${pts[0].y} L ${pts[1].x} ${pts[1].y}`

  let path = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`

  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[Math.min(pts.length - 1, i + 2)]

    const cp1x = p1.x + (p2.x - p0.x) * 0.18
    const cp1y = p1.y + (p2.y - p0.y) * 0.18
    const cp2x = p2.x - (p3.x - p1.x) * 0.18
    const cp2y = p2.y - (p3.y - p1.y) * 0.18

    path += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`
  }

  return path
}

export function RevenueAreaChart({
  data,
  totalRevenue,
  trend,
  periodLabel = "vs mois dernier",
}: RevenueAreaChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null)
  const [range, setRange] = useState<"6m" | "all">("6m")

  const displayData = useMemo(() => {
    if (range === "6m" && data.length > 6) {
      return data.slice(-6)
    }
    return data
  }, [data, range])

  // Check if a second comparison series genuinely exists in the data
  const hasPreviousSeries = useMemo(() => {
    return displayData.some(
      (d) => typeof d.previousRevenue === "number" && d.previousRevenue > 0
    )
  }, [displayData])

  const maxVal = useMemo(() => {
    if (displayData.length === 0) return 1000
    const m = Math.max(
      ...displayData.map((d) =>
        Math.max(d.revenue, d.previousRevenue || 0)
      ),
      100
    )
    return Math.ceil(m / 500) * 500 || 1000
  }, [displayData])

  // Dimensions for SVG canvas
  const width = 640
  const height = 240
  const padLeft = 68
  const padRight = 20
  const padTop = 24
  const padBottom = 38

  const chartW = width - padLeft - padRight
  const chartH = height - padTop - padBottom

  // Primary points
  const points = useMemo(() => {
    if (displayData.length === 0) return []
    const step = displayData.length > 1 ? chartW / (displayData.length - 1) : chartW

    return displayData.map((d, i) => {
      const x = padLeft + i * step
      const ratio = maxVal > 0 ? d.revenue / maxVal : 0
      const y = padTop + chartH - ratio * chartH
      return { x, y, ...d }
    })
  }, [displayData, maxVal, chartW, chartH, padLeft, padTop])

  // Previous period points (if exists)
  const prevPoints = useMemo(() => {
    if (!hasPreviousSeries || displayData.length === 0) return []
    const step = displayData.length > 1 ? chartW / (displayData.length - 1) : chartW

    return displayData.map((d, i) => {
      const x = padLeft + i * step
      const ratio = maxVal > 0 ? (d.previousRevenue || 0) / maxVal : 0
      const y = padTop + chartH - ratio * chartH
      return { x, y, revenue: d.previousRevenue || 0 }
    })
  }, [displayData, hasPreviousSeries, maxVal, chartW, chartH, padLeft, padTop])

  // Smooth lines
  const smoothLinePath = useMemo(() => generateSmoothPath(points), [points])
  const smoothPrevLinePath = useMemo(() => generateSmoothPath(prevPoints), [prevPoints])

  // Smooth area path (closed at baseline)
  const smoothAreaPath = useMemo(() => {
    if (points.length === 0) return ""
    const line = generateSmoothPath(points)
    const firstX = points[0].x.toFixed(1)
    const lastX = points[points.length - 1].x.toFixed(1)
    const bottomY = (padTop + chartH).toFixed(1)
    return `${line} L ${lastX} ${bottomY} L ${firstX} ${bottomY} Z`
  }, [points, padTop, chartH])

  const hasTrend = trend !== undefined && trend !== null
  const isPositive = hasTrend ? trend >= 0 : false

  return (
    <div className="bg-white border border-[#E9EDF3] rounded-[20px] p-4 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_12px_32px_-16px_rgba(15,23,42,0.10)] flex flex-col justify-between h-full">
      {/* ── Top Header & Range Control ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h3 className="text-[17px] font-bold text-[#0F172A] tracking-tight">
              Chiffre d&apos;affaires
            </h3>
            {hasTrend && (
              <span
                className={cn(
                  "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold tracking-tight",
                  isPositive
                    ? "bg-[#ECFDF3] text-[#16A34A] border border-[#16A34A]/20"
                    : "bg-[#FEF2F2] text-[#DC2626] border border-[#DC2626]/20"
                )}
              >
                {isPositive ? (
                  <TrendingUp className="w-3 h-3" />
                ) : (
                  <TrendingDown className="w-3 h-3" />
                )}
                <span>{isPositive ? `+${trend.toFixed(1)}%` : `${trend.toFixed(1)}%`}</span>
                <span className="text-[10px] text-[#64748B] font-normal ml-0.5">{periodLabel}</span>
              </span>
            )}
          </div>
          <p className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] tabular-nums mt-1">
            {formatPrice(totalRevenue)}
          </p>
        </div>

        {/* Range control tabs & Legend */}
        <div className="flex items-center gap-3 self-start sm:self-auto">
          {/* Legend */}
          <div className="hidden sm:flex items-center gap-3 text-xs text-[#64748B] font-medium mr-1">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-[3px] bg-[#0B2A5B]" />
              <span>Ce mois</span>
            </span>
            {hasPreviousSeries && (
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-[3px] bg-[#94A3B8]" />
                <span>Période précédente</span>
              </span>
            )}
          </div>

          {data.length > 3 && (
            <div className="inline-flex items-center p-1 rounded-[12px] bg-[#F3F5F9] border border-[#E9EDF3] gap-1">
              <button
                type="button"
                onClick={() => setRange("6m")}
                className={cn(
                  "px-3 py-1 rounded-[8px] text-xs font-semibold transition-all cursor-pointer",
                  range === "6m"
                    ? "bg-[#0B2A5B] text-white shadow-2xs"
                    : "text-[#64748B] hover:text-[#0F172A]"
                )}
              >
                6 derniers mois
              </button>
              <button
                type="button"
                onClick={() => setRange("all")}
                className={cn(
                  "px-3 py-1 rounded-[8px] text-xs font-semibold transition-all cursor-pointer",
                  range === "all"
                    ? "bg-[#0B2A5B] text-white shadow-2xs"
                    : "text-[#64748B] hover:text-[#0F172A]"
                )}
              >
                Tout ({data.length} m)
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ── Responsive Area Chart SVG ── */}
      <div className="relative w-full h-[200px] sm:h-[260px] overflow-visible pt-1">
        {points.length > 0 ? (
          <>
            <svg
              viewBox={`0 0 ${width} ${height}`}
              preserveAspectRatio="none"
              className="w-full h-full overflow-visible"
              onMouseLeave={() => setHoveredIdx(null)}
            >
              <defs>
                <linearGradient id="adminRevenueGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0B2A5B" stopOpacity="0.18" />
                  <stop offset="90%" stopColor="#0B2A5B" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Dashed Horizontal Gridlines & Compact Y-ticks */}
              {[0, 0.33, 0.66, 1].map((ratio) => {
                const y = padTop + chartH * (1 - ratio)
                const val = maxVal * ratio
                return (
                  <g key={ratio}>
                    <line
                      x1={padLeft}
                      y1={y}
                      x2={width - padRight}
                      y2={y}
                      stroke="#E9EDF3"
                      strokeDasharray="4 4"
                      strokeWidth={1}
                    />
                    <text
                      x={padLeft - 10}
                      y={y + 4}
                      textAnchor="end"
                      className="fill-[#64748B] text-[12px] font-medium select-none"
                    >
                      {formatCompactY(val)}
                    </text>
                  </g>
                )
              })}

              {/* Smooth Area Fill */}
              <path d={smoothAreaPath} fill="url(#adminRevenueGradient)" />

              {/* Optional previous period series line */}
              {hasPreviousSeries && (
                <path
                  d={smoothPrevLinePath}
                  fill="none"
                  stroke="#94A3B8"
                  strokeWidth={2}
                  strokeDasharray="3 3"
                  strokeLinecap="round"
                />
              )}

              {/* Primary Navy Monotone Curve */}
              <path
                d={smoothLinePath}
                fill="none"
                stroke="#0B2A5B"
                strokeWidth={2.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Points & Interactive Guides */}
              {points.map((p, idx) => {
                const isHovered = hoveredIdx === idx
                return (
                  <g
                    key={idx}
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onClick={() => setHoveredIdx(idx)}
                    className="cursor-pointer"
                  >
                    {/* Wider hit area for touch / mouse */}
                    <circle cx={p.x} cy={p.y} r={18} fill="transparent" />

                    {/* Active vertical guide line */}
                    {isHovered && (
                      <line
                        x1={p.x}
                        y1={padTop}
                        x2={p.x}
                        y2={padTop + chartH}
                        stroke="#0B2A5B"
                        strokeDasharray="2 2"
                        strokeWidth={1.5}
                      />
                    )}

                    {/* Point dot on line */}
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={isHovered ? 6 : 4}
                      fill="#FFFFFF"
                      stroke="#0B2A5B"
                      strokeWidth={isHovered ? 3 : 2}
                      className="transition-all duration-150"
                    />

                    {/* X-axis Month Label (normal font, 12px) */}
                    <text
                      x={p.x}
                      y={height - 8}
                      textAnchor="middle"
                      className={cn(
                        "text-[12px] font-medium select-none transition-colors",
                        isHovered ? "fill-[#0B2A5B] font-bold" : "fill-[#64748B]"
                      )}
                    >
                      {p.month}
                    </text>
                  </g>
                )
              })}
            </svg>

            {/* Glass Tooltip positioned dynamically */}
            {hoveredIdx !== null && points[hoveredIdx] && (
              <div
                className="absolute pointer-events-none transform -translate-x-1/2 bg-white/90 backdrop-blur-md border border-[#E9EDF3] shadow-[0_8px_24px_rgba(15,23,42,0.12)] rounded-[12px] px-3.5 py-2 text-center text-xs text-[#0F172A] z-20 animate-in fade-in duration-150"
                style={{
                  left: `${(points[hoveredIdx].x / width) * 100}%`,
                  top: `${Math.max(6, (points[hoveredIdx].y / height) * 100 - 34)}%`,
                }}
              >
                <p className="font-bold text-[#0F172A] tabular-nums leading-tight">
                  {formatPrice(points[hoveredIdx].revenue)}
                </p>
                <p className="text-[11px] text-[#64748B] mt-0.5">
                  {points[hoveredIdx].orders} commande{points[hoveredIdx].orders > 1 ? "s" : ""} · {points[hoveredIdx].month}
                </p>
              </div>
            )}
          </>
        ) : (
          <div className="h-full flex items-center justify-center text-xs text-[#64748B]">
            Aucune donnée de vente pour le moment
          </div>
        )}
      </div>
    </div>
  )
}

interface OrderStatusCount {
  label: string
  count: number
  color: string
}

interface OrdersStatusDonutProps {
  delivered: number
  processing: number
  pending: number
  cancelled: number
  total: number
}

export function OrdersStatusDonut({
  delivered,
  processing,
  pending,
  cancelled,
  total,
}: OrdersStatusDonutProps) {
  const circumference = 2 * Math.PI * 40 // ~251.32
  let accumulatedPercent = 0

  const items: OrderStatusCount[] = [
    { label: "Livrées", count: delivered, color: "#16A34A" }, // success green
    { label: "En cours", count: processing, color: "#2563EB" }, // info blue
    { label: "En attente", count: pending, color: "#D97706" }, // warning amber
    { label: "Annulées", count: cancelled, color: "#DC2626" }, // danger red
  ]

  // IMPORTANT: Filter out zero-value items so they are NEVER drawn (fixes the stray red dot at 12 o'clock)
  const activeSegments = items
    .filter((item) => item.count > 0 && total > 0)
    .map((item) => {
      const percent = (item.count / total) * 100
      const strokeLength = (percent / 100) * circumference
      const strokeDash = `${strokeLength} ${circumference - strokeLength}`
      const strokeOffset = -(accumulatedPercent / 100) * circumference
      accumulatedPercent += percent

      return {
        ...item,
        percent: Math.round(percent),
        strokeDash,
        strokeOffset,
      }
    })

  return (
    <div className="bg-white border border-[#E9EDF3] rounded-[20px] p-4 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_12px_32px_-16px_rgba(15,23,42,0.10)] flex flex-col justify-between h-full">
      <div>
        <h3 className="text-[17px] font-bold text-[#0F172A] tracking-tight">
          Répartition des commandes
        </h3>
        <p className="text-[12px] sm:text-[13px] text-[#64748B] mt-0.5">
          Suivi des états de livraison
        </p>
      </div>

      {/* Donut SVG Ring */}
      <div className="relative w-44 h-44 mx-auto my-3 flex items-center justify-center">
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
          {/* Base track */}
          <circle
            cx="50"
            cy="50"
            r="40"
            fill="transparent"
            stroke="#F3F5F9"
            strokeWidth="11"
          />

          {/* Active segments only (zero counts completely excluded) */}
          {activeSegments.map((seg, i) => (
            <circle
              key={i}
              cx="50"
              cy="50"
              r="40"
              fill="transparent"
              stroke={seg.color}
              strokeWidth="11"
              strokeDasharray={seg.strokeDash}
              strokeDashoffset={seg.strokeOffset}
              strokeLinecap="round"
              className="transition-all duration-300"
            />
          ))}
        </svg>

        {/* Center label & total count */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-3xl font-bold tracking-tight text-[#0F172A] tabular-nums leading-none">
            {total}
          </span>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B] mt-1">
            Commandes
          </span>
        </div>
      </div>

      {/* Legend below in 2x2 grid on phone / responsive */}
      <div className="grid grid-cols-2 gap-2 pt-3 border-t border-[#E9EDF3] text-xs">
        {items.map((item, i) => {
          const percent = total > 0 ? Math.round((item.count / total) * 100) : 0
          return (
            <div key={i} className="flex items-center gap-2 p-2 rounded-[10px] bg-[#F3F5F9]">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: item.color }}
              />
              <div className="flex-1 min-w-0">
                <p className="text-[11px] text-[#64748B] truncate leading-tight font-medium">
                  {item.label}
                </p>
                <p className="font-bold text-[#0F172A] leading-tight text-xs tabular-nums mt-0.5">
                  {item.count}{" "}
                  <span className="text-[#64748B] font-normal">({percent}%)</span>
                </p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

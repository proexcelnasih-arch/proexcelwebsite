"use client"

import { useEffect, useRef } from "react"
import { X } from "lucide-react"
import { cn } from "@/lib/utils"

interface AdminDrawerProps {
  open: boolean
  onClose: () => void
  title: string
  subtitle?: string
  children: React.ReactNode
  footer?: React.ReactNode
  widthClass?: string
}

export function AdminDrawer({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  widthClass = "max-w-md sm:max-w-lg",
}: AdminDrawerProps) {
  const drawerRef = useRef<HTMLDivElement>(null)

  // Escape key closes drawer
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && open) {
        onClose()
      }
    }
    if (open) {
      window.addEventListener("keydown", handleKeyDown)
      document.body.style.overflow = "hidden"
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown)
      document.body.style.overflow = ""
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-stretch sm:justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-title"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#071A3D]/35 backdrop-blur-xs transition-opacity duration-200 animate-in fade-in"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer slide-in container (Bottom Sheet on mobile, Right Drawer on desktop) */}
      <div
        ref={drawerRef}
        className={cn(
          "relative z-10 w-full max-h-[92dvh] sm:max-h-full sm:h-full bg-white/95 backdrop-blur-xl rounded-t-[28px] sm:rounded-t-none sm:border-l border-[#E9EDF3] shadow-[0_20px_60px_-20px_rgba(11,42,91,0.30)] flex flex-col transition-transform duration-200 animate-in slide-in-from-bottom sm:slide-in-from-right",
          widthClass
        )}
      >
        {/* Mobile Drag Handle */}
        <div className="sm:hidden pt-3 pb-1 flex justify-center shrink-0">
          <div className="w-12 h-1.5 rounded-full bg-[#E9EDF3]" />
        </div>

        {/* Header */}
        <div className="flex items-start justify-between px-5 sm:px-6 py-4 border-b border-[#E9EDF3] bg-white shrink-0">
          <div className="min-w-0 pr-4">
            <h2
              id="drawer-title"
              className="text-base sm:text-lg font-bold text-[#0F172A] tracking-tight truncate"
            >
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs text-[#64748B] mt-0.5 truncate">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-[10px] bg-[#F3F5F9] hover:bg-[#EEF3FB] text-[#64748B] hover:text-[#0F172A] flex items-center justify-center transition-colors shrink-0 cursor-pointer"
            aria-label="Fermer le panneau"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6 scrollbar-thin">
          {children}
        </div>

        {/* Footer if provided */}
        {footer && (
          <div className="px-5 sm:px-6 py-3.5 border-t border-[#E9EDF3] bg-[#F3F5F9]/80 backdrop-blur-md shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  )
}

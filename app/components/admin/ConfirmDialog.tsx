"use client"

import { useEffect } from "react"
import { AlertTriangle, X } from "lucide-react"
import { cn } from "@/lib/utils"

interface ConfirmDialogProps {
  open: boolean
  title: string
  description: string
  itemName?: string
  confirmText?: string
  cancelText?: string
  variant?: "danger" | "warning" | "info"
  onConfirm: () => void
  onCancel: () => void
  loading?: boolean
}

export function ConfirmDialog({
  open,
  title,
  description,
  itemName,
  confirmText = "Confirmer",
  cancelText = "Annuler",
  variant = "danger",
  onConfirm,
  onCancel,
  loading = false,
}: ConfirmDialogProps) {
  // Esc key and body scroll lock
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && open) {
        onCancel()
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
  }, [open, onCancel])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#071A3D]/30 backdrop-blur-xs transition-opacity animate-in fade-in duration-150"
        onClick={onCancel}
        aria-hidden="true"
      />

      {/* Glass popup window */}
      <div className="relative z-10 bg-white/80 backdrop-blur-xl border border-white/60 shadow-[0_20px_60px_-20px_rgba(11,42,91,0.35)] rounded-2xl max-w-md w-full p-6 overflow-hidden animate-in zoom-in-95 duration-150">
        <button
          type="button"
          onClick={onCancel}
          className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 p-1.5 rounded-xl hover:bg-slate-100/60 transition-colors cursor-pointer"
          aria-label="Fermer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-start gap-4">
          <div
            className={cn(
              "w-11 h-11 rounded-full flex items-center justify-center shrink-0 shadow-2xs",
              variant === "danger" && "bg-red-50 text-[#DC2626] border border-red-200/60",
              variant === "warning" && "bg-amber-50 text-amber-600 border border-amber-200/60",
              variant === "info" && "bg-blue-50 text-[#0B2A5B] border border-blue-200/60"
            )}
          >
            <AlertTriangle className="w-5 h-5" strokeWidth={2} />
          </div>

          <div className="flex-1 min-w-0 pr-2">
            <h3 className="text-base font-bold text-slate-900 mb-1">{title}</h3>
            <p className="text-xs text-slate-600 leading-relaxed mb-2">
              {description}
            </p>

            {itemName && (
              <div className="px-3.5 py-2.5 rounded-[12px] bg-[#F3F5F9] border border-[#E9EDF3] text-xs font-semibold text-[#0F172A] mb-5 truncate">
                {itemName}
              </div>
            )}

            <div className="flex items-center justify-end gap-2.5 mt-4">
              <button
                type="button"
                onClick={onCancel}
                disabled={loading}
                className="h-10 px-4 rounded-[12px] border border-[#E9EDF3] bg-white text-xs font-semibold text-[#0F172A] hover:bg-[#F3F5F9] transition-colors cursor-pointer min-h-[44px]"
              >
                {cancelText}
              </button>

              <button
                type="button"
                onClick={onConfirm}
                disabled={loading}
                className={cn(
                  "h-10 px-4 rounded-[12px] text-xs font-semibold text-white shadow-2xs transition-all cursor-pointer min-h-[44px]",
                  variant === "danger" && "bg-[#DC2626] hover:bg-[#B91C1C]",
                  variant === "warning" && "bg-amber-600 hover:bg-amber-700",
                  variant === "info" && "bg-[#0B2A5B] hover:bg-[#123B7A]"
                )}
              >
                {loading ? "Traitement…" : confirmText}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

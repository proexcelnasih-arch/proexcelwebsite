"use client"

import { cn } from "@/lib/utils"
import React from "react"

// ── Types ─────────────────────────────────────────────────────
type ButtonVariant = "primary" | "secondary" | "ghost" | "outline" | "danger" | "accent"
type ButtonSize = "sm" | "md" | "lg" | "icon"

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
  fullWidth?: boolean
  as?: "button" | "div"
}

// ── Styles ────────────────────────────────────────────────────
const baseStyles =
  "inline-flex items-center justify-center gap-2 font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none select-none whitespace-nowrap"

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    "bg-[#DC2626] text-white hover:bg-[#B91C1C] focus-visible:ring-[#DC2626] shadow-sm font-bold active:scale-[0.98]",
  secondary:
    "bg-transparent border border-[#0B2A5B] text-[#0B2A5B] hover:bg-[#EEF3FB] focus-visible:ring-[#0B2A5B] font-bold active:scale-[0.98]",
  ghost:
    "bg-transparent text-[#475569] hover:bg-[#EEF3FB] hover:text-[#0B2A5B] focus-visible:ring-[#0B2A5B]",
  outline:
    "bg-transparent border border-[#DC2626] text-[#DC2626] hover:bg-[#DC2626] hover:text-white focus-visible:ring-[#DC2626]",
  danger:
    "bg-[#DC2626] text-white hover:bg-[#B91C1C] focus-visible:ring-[#DC2626] shadow-sm",
  accent:
    "bg-[#0B2A5B] text-white hover:bg-[#123B7A] focus-visible:ring-[#0B2A5B] shadow-sm font-bold",
}

const sizeStyles: Record<ButtonSize, string> = {
  sm: "h-8 px-3 text-xs rounded-[var(--radius-md)]",
  md: "h-10 px-5 text-sm rounded-[var(--radius-md)]",
  lg: "h-12 px-7 text-base rounded-[var(--radius-lg)]",
  icon: "h-10 w-10 rounded-[var(--radius-md)]",
}

// ── Spinner ───────────────────────────────────────────────────
function Spinner() {
  return (
    <span
      className="inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin opacity-70"
      aria-hidden="true"
    />
  )
}

// ── Component ─────────────────────────────────────────────────
const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = "primary",
      size = "md",
      loading = false,
      leftIcon,
      rightIcon,
      fullWidth = false,
      className,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        aria-busy={loading}
        className={cn(
          baseStyles,
          variantStyles[variant],
          sizeStyles[size],
          fullWidth && "w-full",
          className
        )}
        {...props}
      >
        {loading ? <Spinner /> : leftIcon}
        {children}
        {!loading && rightIcon}
      </button>
    )
  }
)

Button.displayName = "Button"

export { Button }
export type { ButtonProps, ButtonVariant, ButtonSize }

"use client"

import Image, { type ImageProps } from "next/image"
import { useState } from "react"
import { BookOpen } from "lucide-react"
import { cn } from "@/lib/utils"

export type SafeImageProps = Omit<ImageProps, "onError"> & {
  /** Optional fallback icon or label */
  fallbackLabel?: string
  fallbackClassName?: string
}

/**
 * SafeImage — standard next/image wrapper for all product and category images.
 *
 * - Neutral #F5F5F5 skeleton while loading.
 * - On error: clean neutral gray placeholder with a book icon (never raw broken alt text).
 * - Full support for both `fill` mode and explicit width/height.
 * - Forwards priority, sizes, quality and all next/image properties.
 */
export function SafeImage({
  src,
  alt,
  fill,
  className,
  fallbackLabel,
  fallbackClassName,
  onLoad,
  ...props
}: SafeImageProps) {
  const [isLoaded, setIsLoaded] = useState(false)
  const [hasError, setHasError] = useState(false)

  if (hasError || !src) {
    return (
      <div
        role="img"
        aria-label={fallbackLabel || alt || "Image non disponible"}
        className={cn(
          "flex items-center justify-center bg-[#F6F8FC] text-slate-300 select-none",
          fill ? "absolute inset-0 w-full h-full" : "w-full h-full min-h-[120px]",
          fallbackClassName || className
        )}
      >
        <BookOpen className="w-8 h-8 opacity-50 text-slate-400" strokeWidth={1.5} aria-hidden="true" />
      </div>
    )
  }

  return (
    <>
      {/* Light gray skeleton pulse while loading */}
      {!isLoaded && (
        <div
          aria-hidden="true"
          className={cn(
            "bg-[#F6F8FC] animate-pulse pointer-events-none",
            fill ? "absolute inset-0 w-full h-full z-0" : "w-full h-full"
          )}
        />
      )}
      <Image
        src={src}
        alt={alt}
        fill={fill}
        className={cn(
          "transition-opacity duration-300",
          isLoaded ? "opacity-100" : "opacity-0",
          className
        )}
        onLoad={(e) => {
          setIsLoaded(true)
          onLoad?.(e)
        }}
        onError={() => {
          setHasError(true)
        }}
        {...props}
      />
    </>
  )
}

export default SafeImage

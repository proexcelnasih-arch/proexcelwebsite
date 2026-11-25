"use client"

import React, { useState, useRef, useCallback } from "react"
import { UploadCloud, X, RefreshCw, AlertTriangle, Image as ImageIcon, Check, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

export interface ImageUploaderProps {
  value?: string | null
  onChange: (url: string | null, altText?: string) => void
  altValue?: string
  onAltChange?: (alt: string) => void
  bucket?: "site-assets" | "product-images"
  allowSvg?: boolean
  recommendedSize?: string
  minWidth?: number
  minHeight?: number
  maxSizeMb?: number
  label?: string
  description?: string
  className?: string
  showAltInput?: boolean
}

/**
 * Shared ImageUploader component for Admin Vitrine & Settings:
 * - Drag and drop with preview
 * - Client-side auto-resize (max 1600px) and WebP conversion
 * - SVG client-side validation (prohibits scripts, foreignObject, inline event handlers)
 * - Rendered strictly via <img> tag (no inline or dangerouslySetInnerHTML)
 * - Safe replacement: deletes old Supabase Storage file only after new upload succeeds
 * - Warnings if below recommended dimensions
 */
export function ImageUploader({
  value,
  onChange,
  altValue = "",
  onAltChange,
  bucket = "site-assets",
  allowSvg = false,
  recommendedSize,
  minWidth,
  minHeight,
  maxSizeMb = 5,
  label = "Image",
  description,
  className,
  showAltInput = true,
}: ImageUploaderProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [dimensionWarning, setDimensionWarning] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Client-side image resize and WebP conversion via Canvas API
  const processImageFile = async (file: File): Promise<{ blob: Blob; mimeType: string; fileName: string; width: number; height: number }> => {
    // If SVG, handle as text verification
    if (file.type === "image/svg+xml") {
      if (!allowSvg) {
        throw new Error("Les fichiers SVG ne sont pas autorisés pour ce champ.")
      }
      const text = await file.text()
      if (
        /<script/i.test(text) ||
        /<foreignObject/i.test(text) ||
        /javascript:/i.test(text) ||
        /\son[a-z]+\s*=/i.test(text) ||
        /<iframe/i.test(text) ||
        /<object/i.test(text) ||
        /<embed/i.test(text)
      ) {
        throw new Error("Fichier SVG non sécurisé : balises ou scripts interdits détectés.")
      }
      return {
        blob: file,
        mimeType: "image/svg+xml",
        fileName: file.name,
        width: 0,
        height: 0,
      }
    }

    return new Promise((resolve, reject) => {
      const img = new Image()
      const objectUrl = URL.createObjectURL(file)

      img.onload = () => {
        URL.revokeObjectURL(objectUrl)
        const originalWidth = img.naturalWidth || img.width
        const originalHeight = img.naturalHeight || img.height

        // Check dimension warning
        if (minWidth && originalWidth < minWidth) {
          setDimensionWarning(`Largeur (${originalWidth}px) inférieure au minimum conseillé (${minWidth}px).`)
        } else if (minHeight && originalHeight < minHeight) {
          setDimensionWarning(`Hauteur (${originalHeight}px) inférieure au minimum conseillé (${minHeight}px).`)
        } else {
          setDimensionWarning(null)
        }

        // Compute constrained dimensions (max 1600px)
        const MAX_DIM = 1600
        let targetWidth = originalWidth
        let targetHeight = originalHeight

        if (targetWidth > MAX_DIM || targetHeight > MAX_DIM) {
          if (targetWidth > targetHeight) {
            targetHeight = Math.round((targetHeight * MAX_DIM) / targetWidth)
            targetWidth = MAX_DIM
          } else {
            targetWidth = Math.round((targetWidth * MAX_DIM) / targetHeight)
            targetHeight = MAX_DIM
          }
        }

        const canvas = document.createElement("canvas")
        canvas.width = targetWidth
        canvas.height = targetHeight
        const ctx = canvas.getContext("2d")

        if (!ctx) {
          return reject(new Error("Erreur d'initialisation du contexte graphique Canvas."))
        }

        ctx.drawImage(img, 0, 0, targetWidth, targetHeight)

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              return reject(new Error("Échec de la conversion de l'image en WebP."))
            }
            const cleanBaseName = file.name.replace(/\.[^/.]+$/, "")
            resolve({
              blob,
              mimeType: "image/webp",
              fileName: `${cleanBaseName}.webp`,
              width: targetWidth,
              height: targetHeight,
            })
          },
          "image/webp",
          0.85
        )
      }

      img.onerror = () => {
        URL.revokeObjectURL(objectUrl)
        reject(new Error("Impossible de lire ce fichier image."))
      }

      img.src = objectUrl
    })
  }

  // Upload handler
  const handleFileUpload = async (file: File) => {
    setError(null)

    // 1. Validate file size (max 5MB)
    const maxBytes = maxSizeMb * 1024 * 1024
    if (file.size > maxBytes) {
      setError(`Le fichier dépasse la taille maximale autorisée de ${maxSizeMb} Mo.`)
      return
    }

    // 2. Validate MIME type
    const validMimes = ["image/jpeg", "image/png", "image/webp", "image/jpg"]
    if (allowSvg) validMimes.push("image/svg+xml")

    if (!validMimes.includes(file.type)) {
      setError(`Format de fichier non supporté (${file.type}). Formats acceptés : JPEG, PNG, WebP${allowSvg ? ", SVG" : ""}.`)
      return
    }

    setIsUploading(true)

    try {
      // 3. Process & resize client-side
      const processed = await processImageFile(file)
      const uploadFile = new File([processed.blob], processed.fileName, { type: processed.mimeType })

      const formData = new FormData()
      formData.append("file", uploadFile)
      formData.append("bucket", bucket)

      // 4. Send upload request to API
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      })

      const json = await res.json()
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Erreur lors du téléversement de l'image.")
      }

      const newUrl = json.url
      const oldUrl = value

      // 5. Update state with new URL
      onChange(newUrl, altValue)

      // 6. Delete old file from Storage ONLY after successful upload
      if (oldUrl && oldUrl !== newUrl && oldUrl.includes("supabase.co")) {
        fetch("/api/admin/upload", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: oldUrl, bucket }),
        }).catch((err) => console.warn("[ImageUploader] Warning cleaning old image:", err))
      }
    } catch (err: any) {
      console.error("[ImageUploader] Upload error:", err)
      setError(err.message || "Une erreur est survenue lors de l'envoi.")
    } finally {
      setIsUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ""
    }
  }

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
    const files = e.dataTransfer.files
    if (files && files.length > 0) {
      handleFileUpload(files[0])
    }
  }, [value, bucket, allowSvg])

  const handleDelete = async () => {
    const oldUrl = value
    onChange(null, "")
    setDimensionWarning(null)
    setError(null)

    if (oldUrl && oldUrl.includes("supabase.co")) {
      try {
        await fetch("/api/admin/upload", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: oldUrl, bucket }),
        })
      } catch (err) {
        console.warn("[ImageUploader] Error deleting image:", err)
      }
    }
  }

  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex items-center justify-between">
        <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
          {label}
        </label>
        {recommendedSize && (
          <span className="text-[11px] font-medium text-slate-400">
            {recommendedSize}
          </span>
        )}
      </div>

      {description && (
        <p className="text-xs text-slate-500">{description}</p>
      )}

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept={allowSvg ? "image/jpeg,image/png,image/webp,image/svg+xml" : "image/jpeg,image/png,image/webp"}
        className="hidden"
        onChange={(e) => {
          const files = e.target.files
          if (files && files.length > 0) {
            handleFileUpload(files[0])
          }
        }}
      />

      {/* Upload Box / Image Preview */}
      {value ? (
        <div className="relative rounded-2xl border border-[#E9EDF3] bg-white p-3 shadow-2xs group">
          <div className="relative w-full h-44 sm:h-52 rounded-xl bg-[#F6F8FC] border border-[#E9EDF3] overflow-hidden flex items-center justify-center">
            {/* Safe rendering via native img tag */}
            <img
              src={value}
              alt={altValue || "Aperçu de l'image"}
              className="w-full h-full object-contain p-2"
              loading="lazy"
            />
          </div>

          {/* Action buttons bar */}
          <div className="flex items-center justify-between mt-3 gap-2">
            <span className="text-[11px] text-emerald-600 font-bold flex items-center gap-1 truncate max-w-[200px]">
              <Check className="w-3.5 h-3.5" />
              Image chargée
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={isUploading}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl border border-[#E9EDF3] bg-white hover:bg-slate-50 text-slate-700 hover:text-[#0B2A5B] transition-colors cursor-pointer"
              >
                <RefreshCw className={cn("w-3.5 h-3.5", isUploading && "animate-spin")} />
                <span>Remplacer</span>
              </button>

              <button
                type="button"
                disabled={isUploading}
                onClick={handleDelete}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-[#DC2626] transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Supprimer</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={cn(
            "relative rounded-2xl border-2 border-dashed p-6 sm:p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-200",
            isDragging
              ? "border-[#0B2A5B] bg-[#EEF3FB]/50 scale-[0.99]"
              : "border-[#E9EDF3] bg-[#F6F8FC] hover:bg-white hover:border-[#0B2A5B]/40 hover:shadow-2xs",
            isUploading && "pointer-events-none opacity-60"
          )}
        >
          {isUploading ? (
            <div className="flex flex-col items-center gap-3">
              <Loader2 className="w-8 h-8 text-[#0B2A5B] animate-spin" />
              <p className="text-xs font-bold text-slate-700">Traitement &amp; conversion WebP en cours…</p>
            </div>
          ) : (
            <>
              <div className="w-12 h-12 rounded-2xl bg-white border border-[#E9EDF3] text-[#0B2A5B] flex items-center justify-center mb-3 shadow-2xs group-hover:scale-105 transition-transform">
                <UploadCloud className="w-6 h-6" />
              </div>
              <p className="text-sm font-bold text-slate-800">
                Glissez-déposez votre image ici, ou <span className="text-[#0B2A5B] underline">parcourez</span>
              </p>
              <p className="text-xs text-slate-400 mt-1">
                JPEG, PNG, WebP{allowSvg ? " ou SVG" : ""} (Max {maxSizeMb} Mo · conversion WebP auto)
              </p>
            </>
          )}
        </div>
      )}

      {/* Dimension warning */}
      {dimensionWarning && (
        <div className="flex items-center gap-2 p-2.5 rounded-xl bg-amber-50 border border-amber-200/80 text-amber-800 text-xs font-medium">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
          <span>{dimensionWarning}</span>
        </div>
      )}

      {/* Error message */}
      {error && (
        <div className="flex items-center gap-2 p-2.5 rounded-xl bg-red-50 border border-red-200/80 text-[#DC2626] text-xs font-medium">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Optional Alt text field */}
      {showAltInput && value && onAltChange && (
        <div className="space-y-1.5 pt-1">
          <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
            Texte alternatif SEO (Alt text)
          </label>
          <input
            type="text"
            value={altValue}
            onChange={(e) => onAltChange(e.target.value)}
            placeholder="Description concise de l'image pour l'accessibilité..."
            className="w-full h-10 px-3.5 rounded-xl border border-[#E9EDF3] bg-white text-xs text-slate-800 placeholder:text-slate-400 outline-none focus:border-[#0B2A5B] focus:ring-2 focus:ring-[#0B2A5B]/10 transition-colors"
          />
        </div>
      )}
    </div>
  )
}


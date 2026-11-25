import type { ThemeSettings } from "@/types"

export function ThemeInjector({ theme }: { theme?: ThemeSettings | null }) {
  if (!theme) return null

  // Escape values to ensure safe CSS injection
  const primary = theme.primary_color || "#0B2A5B"
  const accent = theme.accent_color || "#DC2626"
  const bg = theme.background_color || "#FFFFFF"
  const surface = theme.section_surface_color || "#F6F8FC"
  const text = theme.text_color || "#0F172A"
  const footerBg = theme.footer_bg_color || "#071A3D"

  // Build CSS string
  const css = `
    :root {
      --color-primary: ${primary};
      --color-navy-900: ${primary};
      --color-accent: ${accent};
      --color-red-600: ${accent};
      --color-background: ${bg};
      --color-surface-new: ${surface};
      --color-text-primary: ${text};
      --color-ink: ${text};
      --color-navy-950: ${footerBg};
      --color-footer-bg: ${footerBg};
    }
  `.replace(/\s+/g, " ").trim()

  return (
    <style
      id="store-theme-dynamic-styles"
      dangerouslySetInnerHTML={{ __html: css }}
    />
  )
}


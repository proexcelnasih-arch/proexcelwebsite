/**
 * Color and WCAG 4.5:1 Contrast Utilities for ProExcel Theme Customization
 */

export function isValidHex(hex: string): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(hex.trim())
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  if (!isValidHex(hex)) return null
  const clean = hex.trim().replace("#", "")
  return {
    r: parseInt(clean.substring(0, 2), 16),
    g: parseInt(clean.substring(2, 4), 16),
    b: parseInt(clean.substring(4, 6), 16),
  }
}

/**
 * Standard relative luminance per W3C WCAG 2.1
 */
export function getLuminance(hex: string): number {
  const rgb = hexToRgb(hex)
  if (!rgb) return 0

  const [r, g, b] = [rgb.r, rgb.g, rgb.b].map((v) => {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
  })

  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/**
 * WCAG contrast ratio (1:1 to 21:1)
 */
export function getContrastRatio(hex1: string, hex2: string): number {
  const l1 = getLuminance(hex1)
  const l2 = getLuminance(hex2)
  const lighter = Math.max(l1, l2)
  const darker = Math.min(l1, l2)
  return (lighter + 0.05) / (darker + 0.05)
}

/**
 * Human-readable WCAG compliance check
 */
export function checkWcagContrast(
  textColor: string,
  bgColor: string
): {
  ratio: number
  ratioFormatted: string
  isAaNormal: boolean
  isAaLarge: boolean
  isAaa: boolean
} {
  const ratio = isValidHex(textColor) && isValidHex(bgColor)
    ? getContrastRatio(textColor, bgColor)
    : 1

  return {
    ratio,
    ratioFormatted: `${ratio.toFixed(2)}:1`,
    isAaNormal: ratio >= 4.5,
    isAaLarge: ratio >= 3.0,
    isAaa: ratio >= 7.0,
  }
}


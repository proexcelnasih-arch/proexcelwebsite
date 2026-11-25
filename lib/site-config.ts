// lib/site-config.ts
// Single source of truth for ProExcel business info

// TODO: set real value
export const phone = "07 15 22 03 00"

// TODO: set real value (E.164 format, digits only, e.g. 212715220300)
export const whatsappNumber = "212715220300"

// TODO: set real value
export const email = "contact@proexcel.ma"

// TODO: set real value
export const address = "Casablanca, Maroc"

// TODO: set real value
export const openingHours = "Lun - Sam : 09:00 — 19:30"
export const hoursText = "Lun - Sam : 09:00 — 19:30"
export const replyTimeText = "Réponse rapide en moins de 2h"

// TODO: set real value
export const brandName = "ProExcel"

// TODO: set real value
export const socialUrls = {
  instagram: "https://instagram.com/proexcel.ma", // TODO: set real value
  facebook: "https://facebook.com/proexcel.ma",   // TODO: set real value
  tiktok: null as string | null,                  // TODO: set real value
}

// TODO: set real value
export const shippingInfo = {
  deliveryDelay: "24/48h",
  freeShippingThreshold: 299, // MAD
  shippingFee: 25,            // MAD
  cashOnDelivery: true,
}

// Seasonal / promotional banners schedule control (Task 3)
// When expired or disabled, banners hide automatically
export const promoBannerConfig = {
  enabled: true,
  startDate: "2026-01-01T00:00:00Z", // TODO: set real value
  endDate: "2026-12-31T23:59:59Z",   // TODO: set real value
}

// Official brand partnerships flag (Task 7)
export const HAS_OFFICIAL_PARTNERSHIPS = false

export const siteConfig = {
  brandName,
  phone,
  whatsappNumber,
  email,
  address,
  openingHours,
  hoursText,
  replyTimeText,
  socialUrls,
  shippingInfo,
  promoBannerConfig,
  HAS_OFFICIAL_PARTNERSHIPS,
}

export default siteConfig


"use server"

import { revalidatePath } from "next/cache"
import { assertAdmin } from "@/lib/auth/admin-guard"
import { createAdminClient } from "@/lib/supabase/server"
import type { HomepageSection, HeroSlide, PromoTile, ServiceItem } from "@/types"

/**
 * Save Homepage Sections Order, Visibility and Labels
 */
export async function saveHomepageSectionsAction(sections: HomepageSection[]) {
  await assertAdmin()
  const db = await createAdminClient()

  for (const sec of sections) {
    const { error } = await (db as any)
      .from("homepage_sections")
      .upsert({
        id: sec.id.startsWith("sec-") ? undefined : sec.id,
        key: sec.key,
        name: sec.name,
        eyebrow: sec.eyebrow ?? null,
        title: sec.title ?? null,
        subtitle: sec.subtitle ?? null,
        is_visible: sec.is_visible,
        sort_order: sec.sort_order,
        config: sec.config ?? {},
        updated_at: new Date().toISOString(),
      }, { onConflict: "key" })

    if (error) {
      console.warn("[saveHomepageSectionsAction] error on section:", sec.key, error.message)
    }
  }

  revalidatePath("/")
  return { success: true }
}

/**
 * Save Hero Slides and Slider Settings
 */
export async function saveHeroSlidesAction(
  slides: HeroSlide[],
  sliderSettings?: {
    autoplay?: boolean
    interval?: number
    transition?: "fondu" | "glissement"
  }
) {
  await assertAdmin()
  const db = await createAdminClient()

  for (let i = 0; i < slides.length; i++) {
    const slide = slides[i]
    const { error } = await (db as any)
      .from("hero_slides")
      .upsert({
        id: slide.id,
        title: slide.title,
        subtitle: slide.subtitle ?? null,
        eyebrow: slide.eyebrow ?? null,
        cta_text: slide.cta_text ?? null,
        cta_link: slide.cta_link ?? null,
        cta2_text: slide.cta2_text ?? null,
        cta2_link: slide.cta2_link ?? null,
        image_url: slide.image_url ?? null,
        mobile_image_url: slide.mobile_image_url ?? null,
        alt_text: slide.alt_text ?? null,
        text_color: slide.text_color ?? "clair",
        overlay_opacity: slide.overlay_opacity ?? 40,
        starts_at: slide.starts_at ?? null,
        ends_at: slide.ends_at ?? null,
        display_order: i + 1,
        is_active: slide.is_active,
        updated_at: new Date().toISOString(),
      })

    if (error) {
      console.warn("[saveHeroSlidesAction] error on slide:", slide.id, error.message)
    }
  }

  if (sliderSettings) {
    const { error: settingsErr } = await (db as any)
      .from("store_settings")
      .update({
        slider_settings: sliderSettings,
        updated_at: new Date().toISOString(),
      })
      .eq("id", 1)

    if (settingsErr) {
      console.warn("[saveHeroSlidesAction] error updating slider_settings:", settingsErr.message)
    }
  }

  revalidatePath("/")
  return { success: true }
}

/**
 * Delete a Hero Slide
 */
export async function deleteHeroSlideAction(id: string) {
  await assertAdmin()
  const db = await createAdminClient()

  const { error } = await (db as any).from("hero_slides").delete().eq("id", id)
  if (error) {
    throw new Error(`Erreur lors de la suppression du slide: ${error.message}`)
  }

  revalidatePath("/")
  return { success: true }
}

/**
 * Save Promo Tiles
 */
export async function savePromoTilesAction(tiles: PromoTile[]) {
  await assertAdmin()
  const db = await createAdminClient()

  for (let i = 0; i < tiles.length; i++) {
    const tile = tiles[i]
    const { error } = await (db as any)
      .from("promo_tiles")
      .upsert({
        id: tile.id,
        title: tile.title,
        subtitle: tile.subtitle ?? null,
        link: tile.link,
        link_label: tile.link_label ?? "Découvrir",
        image_url: tile.image_url ?? null,
        icon: tile.icon ?? "Sparkles",
        display_order: i + 1,
        is_active: tile.is_active,
      })

    if (error) {
      console.warn("[savePromoTilesAction] error on tile:", tile.id, error.message)
    }
  }

  revalidatePath("/")
  return { success: true }
}

/**
 * Save Categories Featured Properties, Order, and Display Options
 */
export async function saveFeaturedCategoriesAction(
  categories: {
    id: string
    display_order: number
    show_on_home: boolean
    show_in_menu: boolean
    subtitle?: string | null
    icon?: string | null
    image_url?: string | null
    is_featured?: boolean
  }[]
) {
  await assertAdmin()
  const db = await createAdminClient()

  for (const cat of categories) {
    const { error } = await (db as any)
      .from("categories")
      .update({
        display_order: cat.display_order,
        show_on_home: cat.show_on_home,
        show_in_menu: cat.show_in_menu,
        subtitle: cat.subtitle ?? null,
        icon: cat.icon ?? null,
        image_url: cat.image_url ?? null,
        is_featured: cat.is_featured ?? true,
      })
      .eq("id", cat.id)

    if (error) {
      console.warn("[saveFeaturedCategoriesAction] error on category:", cat.id, error.message)
    }
  }

  revalidatePath("/")
  return { success: true }
}

/**
 * Save Service / Benefits Items
 */
export async function saveServiceItemsAction(items: ServiceItem[]) {
  await assertAdmin()
  const db = await createAdminClient()

  for (let i = 0; i < items.length; i++) {
    const item = items[i]
    const { error } = await (db as any)
      .from("service_items")
      .upsert({
        id: item.id.startsWith("srv-") ? undefined : item.id,
        icon: item.icon,
        title: item.title,
        subtitle: item.subtitle ?? null,
        display_order: i + 1,
        is_active: item.is_active,
        updated_at: new Date().toISOString(),
      })

    if (error) {
      console.warn("[saveServiceItemsAction] error on item:", item.id, error.message)
    }
  }

  revalidatePath("/")
  return { success: true }
}

/**
 * Delete Service Item
 */
export async function deleteServiceItemAction(id: string) {
  await assertAdmin()
  const db = await createAdminClient()

  const { error } = await (db as any).from("service_items").delete().eq("id", id)
  if (error) {
    throw new Error(`Erreur lors de la suppression de l'avantage: ${error.message}`)
  }

  revalidatePath("/")
  return { success: true }
}

/**
 * Save WhatsApp Banner Section Settings
 */
export async function saveWhatsAppBannerAction(data: {
  eyebrow?: string
  title?: string
  subtitle?: string
  step1?: string
  step2?: string
  button_text?: string
  whatsapp_number?: string
}) {
  await assertAdmin()
  const db = await createAdminClient()

  const { error } = await (db as any)
    .from("homepage_sections")
    .upsert({
      key: "whatsapp_banner",
      name: "Bannière Dépôt de Liste WhatsApp",
      eyebrow: data.eyebrow ?? "Service express sans recherche",
      title: data.title ?? "Vous avez déjà une liste scolaire manuscrite ou imprimée ?",
      subtitle: data.subtitle ?? "Inutile de chercher chaque article un par un. Notre équipe prépare votre panier complet pour vous.",
      config: {
        step1: data.step1 ?? "Prenez votre liste de fournitures en photo avec votre téléphone.",
        step2: data.step2 ?? "Envoyez-la sur notre WhatsApp, nous préparons votre commande en 1h !",
        button_text: data.button_text ?? "Envoyer ma liste sur WhatsApp",
        whatsapp_number: data.whatsapp_number,
      },
      updated_at: new Date().toISOString(),
    }, { onConflict: "key" })

  if (error) {
    throw new Error(`Erreur lors de la mise à jour de la bannière WhatsApp: ${error.message}`)
  }

  revalidatePath("/")
  return { success: true }
}

/**
 * Save Brands Order and Active Status
 */
export async function saveBrandsOrderAction(
  brands: { id: string; display_order: number; is_active: boolean }[]
) {
  await assertAdmin()
  const db = await createAdminClient()

  for (const b of brands) {
    const { error } = await (db as any)
      .from("brands")
      .update({
        display_order: b.display_order,
        is_active: b.is_active,
        updated_at: new Date().toISOString(),
      })
      .eq("id", b.id)

    if (error) {
      console.warn("[saveBrandsOrderAction] error on brand:", b.id, error.message)
    }
  }

  revalidatePath("/")
  revalidatePath("/admin/storefront/brands")
  return { success: true }
}

/**
 * Upsert Single Brand (Create or Edit)
 */
export async function upsertBrandAction(brand: {
  id?: string
  name: string
  slug: string
  logo_url?: string | null
  description?: string | null
  website_url?: string | null
  display_order?: number
  is_active?: boolean
}) {
  await assertAdmin()
  if (!brand.name || brand.name.trim().length === 0) {
    throw new Error("Le nom de la marque est obligatoire.")
  }

  const cleanSlug = (brand.slug || brand.name)
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "")

  const db = await createAdminClient()

  const payload: any = {
    name: brand.name.trim(),
    slug: cleanSlug,
    logo_url: brand.logo_url ?? null,
    description: brand.description ?? null,
    website_url: brand.website_url ?? null,
    display_order: brand.display_order ?? 0,
    is_active: brand.is_active ?? true,
    updated_at: new Date().toISOString(),
  }

  if (brand.id) {
    payload.id = brand.id
  }

  const { data, error } = await (db as any)
    .from("brands")
    .upsert(payload, { onConflict: "slug" })
    .select()
    .single()

  if (error) {
    throw new Error(`Erreur lors de l'enregistrement de la marque: ${error.message}`)
  }

  revalidatePath("/")
  revalidatePath("/admin/storefront/brands")
  return { success: true, brand: data }
}

/**
 * Delete Brand
 */
export async function deleteBrandAction(id: string) {
  await assertAdmin()
  const db = await createAdminClient()

  const { error } = await (db as any).from("brands").delete().eq("id", id)
  if (error) {
    throw new Error(`Erreur lors de la suppression de la marque: ${error.message}`)
  }

  revalidatePath("/")
  revalidatePath("/admin/storefront/brands")
  return { success: true }
}

/**
 * Save Store Theme Colors (Appearance) with Strict Hex Validation
 */
export async function saveThemeSettingsAction(theme: {
  id?: string
  primary_color: string
  accent_color: string
  background_color: string
  section_surface_color: string
  text_color: string
  footer_bg_color: string
  advanced_overrides?: Record<string, string>
}) {
  await assertAdmin()

  const hexRegex = /^#[0-9a-fA-F]{6}$/
  const fieldsToCheck: [string, string][] = [
    ["Couleur Principale (Marine)", theme.primary_color],
    ["Couleur d'Action (Rouge)", theme.accent_color],
    ["Couleur d'Arrière-plan", theme.background_color],
    ["Couleur des Surfaces & Cartes", theme.section_surface_color],
    ["Couleur du Texte", theme.text_color],
    ["Couleur du Pied de page", theme.footer_bg_color],
  ]

  for (const [name, val] of fieldsToCheck) {
    if (!val || !hexRegex.test(val.trim())) {
      throw new Error(`Le code couleur pour « ${name} » doit être un code hexadécimal valide à 6 caractères (ex : #0B2A5B). Valeur reçue : ${val}`)
    }
  }

  const db = await createAdminClient()

  // First check if there is an existing theme_settings row
  const { data: existing } = await (db as any)
    .from("theme_settings")
    .select("id")
    .limit(1)
    .maybeSingle()

  const payload = {
    id: theme.id && !theme.id.startsWith("theme-") ? theme.id : existing?.id || undefined,
    primary_color: theme.primary_color.trim(),
    accent_color: theme.accent_color.trim(),
    background_color: theme.background_color.trim(),
    section_surface_color: theme.section_surface_color.trim(),
    text_color: theme.text_color.trim(),
    footer_bg_color: theme.footer_bg_color.trim(),
    advanced_overrides: theme.advanced_overrides ?? {},
    is_active: true,
    updated_at: new Date().toISOString(),
  }

  const { data, error } = await (db as any)
    .from("theme_settings")
    .upsert(payload)
    .select()
    .single()

  if (error) {
    throw new Error(`Erreur lors de l'enregistrement des couleurs du thème: ${error.message}`)
  }

  revalidatePath("/", "layout")
  return { success: true, theme: data }
}

/**
 * Save Store General Settings (Name, tagline, logo, email, phone, whatsapp, address, hours, vat)
 */
export async function saveGeneralStoreSettingsAction(data: {
  store_name?: string
  description?: string
  logo_url?: string | null
  contact_email?: string
  contact_phone?: string
  whatsapp_number?: string
  address?: string
  opening_hours?: string
  price_includes_vat?: boolean
}) {
  await assertAdmin()
  const db = await createAdminClient()

  // Validate email if present
  if (data.contact_email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.contact_email.trim())) {
    throw new Error("Format d'adresse email invalide.")
  }

  // Validate logo URL (safe path or https)
  if (data.logo_url) {
    const url = data.logo_url.trim()
    if (!url.startsWith("/") && !url.startsWith("https://")) {
      throw new Error("L'URL du logo doit être un chemin relatif débutant par '/' ou une URL sécurisée 'https://'.")
    }
  }

  const { error } = await (db as any)
    .from("store_settings")
    .upsert({
      id: 1,
      store_name: data.store_name?.trim() || "Papeterie Pro Excel",
      description: data.description?.trim() || "",
      logo_url: data.logo_url?.trim() || null,
      contact_email: data.contact_email?.trim() || "",
      contact_phone: data.contact_phone?.trim() || "",
      whatsapp_number: data.whatsapp_number?.trim() || "",
      address: data.address?.trim() || "",
      opening_hours: data.opening_hours?.trim() || "",
      price_includes_vat: data.price_includes_vat ?? true,
      updated_at: new Date().toISOString(),
    })

  if (error) {
    throw new Error(`Erreur lors de l'enregistrement des paramètres de la boutique: ${error.message}`)
  }

  revalidatePath("/", "layout")
  revalidatePath("/contact")
  return { success: true }
}

/**
 * Save Delivery & Returns Settings
 */
export async function saveDeliveryAndReturnSettingsAction(data: {
  free_shipping_threshold?: number
  shipping_fee?: number
  cod_enabled?: boolean
  delivery_delay_text?: string
  delivery_zones?: Array<{ name: string; delay: string; price: number }>
  return_window_days?: number
  refund_delay_text?: string
  return_shipping_policy?: string
}) {
  await assertAdmin()
  const db = await createAdminClient()

  const threshold = typeof data.free_shipping_threshold === "number" ? Math.max(0, data.free_shipping_threshold) : 299
  const fee = typeof data.shipping_fee === "number" ? Math.max(0, data.shipping_fee) : 35
  const returnDays = typeof data.return_window_days === "number" ? Math.max(1, data.return_window_days) : 7

  const { error } = await (db as any)
    .from("store_settings")
    .update({
      free_shipping_threshold: threshold,
      shipping_fee: fee,
      cod_enabled: data.cod_enabled ?? true,
      delivery_delay_text: data.delivery_delay_text?.trim() || "24/48h",
      delivery_zones: data.delivery_zones ?? [],
      return_window_days: returnDays,
      refund_delay_text: data.refund_delay_text?.trim() || "sous 48h ouvrées",
      return_shipping_policy: data.return_shipping_policy?.trim() || "",
      updated_at: new Date().toISOString(),
    })
    .eq("id", 1)

  if (error) {
    throw new Error(`Erreur lors de l'enregistrement des paramètres de livraison et retours: ${error.message}`)
  }

  revalidatePath("/", "layout")
  revalidatePath("/livraison")
  revalidatePath("/retours")
  return { success: true }
}

/**
 * Save Social Media Links
 */
export async function saveSocialSettingsAction(data: {
  social_links: {
    instagram?: string
    facebook?: string
    whatsapp?: string
    tiktok?: string
    linkedin?: string
    youtube?: string
  }
}) {
  await assertAdmin()
  const db = await createAdminClient()

  const links = data.social_links || {}
  for (const [key, val] of Object.entries(links)) {
    if (val && typeof val === "string" && val.trim().length > 0) {
      const trimmed = val.trim()
      if (key !== "whatsapp" && !trimmed.startsWith("https://") && !trimmed.startsWith("/")) {
        throw new Error(`Le lien pour ${key} doit commencer par https://`)
      }
    }
  }

  const { error } = await (db as any)
    .from("store_settings")
    .update({
      social_links: links,
      updated_at: new Date().toISOString(),
    })
    .eq("id", 1)

  if (error) {
    throw new Error(`Erreur lors de l'enregistrement des réseaux sociaux: ${error.message}`)
  }

  revalidatePath("/", "layout")
  return { success: true }
}

/**
 * Save Footer Configuration
 */
export async function saveFooterConfigAction(footerConfig: Record<string, any>) {
  await assertAdmin()
  const db = await createAdminClient()

  const { error } = await (db as any)
    .from("store_settings")
    .update({
      footer_config: footerConfig,
      updated_at: new Date().toISOString(),
    })
    .eq("id", 1)

  if (error) {
    throw new Error(`Erreur lors de l'enregistrement de la configuration du footer: ${error.message}`)
  }

  revalidatePath("/", "layout")
  return { success: true }
}

/**
 * Upsert FAQ Category
 */
export async function saveFaqCategoryAction(category: {
  id?: string
  name: string
  slug: string
  icon?: string
  display_order?: number
  is_active?: boolean
}) {
  await assertAdmin()
  if (!category.name || category.name.trim().length === 0) {
    throw new Error("Le nom de la catégorie FAQ est requis.")
  }

  const slug = (category.slug || category.name)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")

  const db = await createAdminClient()
  const { data, error } = await (db as any)
    .from("faq_categories")
    .upsert({
      id: category.id && !category.id.startsWith("faq-cat-") ? category.id : undefined,
      name: category.name.trim(),
      slug: slug,
      icon: category.icon?.trim() || "HelpCircle",
      display_order: category.display_order ?? 0,
      is_active: category.is_active ?? true,
      updated_at: new Date().toISOString(),
    })
    .select()
    .single()

  if (error) {
    throw new Error(`Erreur lors de l'enregistrement de la catégorie FAQ: ${error.message}`)
  }

  revalidatePath("/faq")
  revalidatePath("/")
  return { success: true, category: data }
}

/**
 * Delete FAQ Category
 */
export async function deleteFaqCategoryAction(id: string) {
  await assertAdmin()
  const db = await createAdminClient()
  const { error } = await (db as any).from("faq_categories").delete().eq("id", id)
  if (error) {
    throw new Error(`Erreur lors de la suppression de la catégorie FAQ: ${error.message}`)
  }
  revalidatePath("/faq")
  revalidatePath("/")
  return { success: true }
}

/**
 * Upsert FAQ Item
 */
export async function saveFaqItemAction(item: {
  id?: string
  category_id?: string | null
  question: string
  answer: string
  show_on_home?: boolean
  display_order?: number
  is_active?: boolean
}) {
  await assertAdmin()
  if (!item.question || item.question.trim().length === 0) {
    throw new Error("La question est requise.")
  }
  if (!item.answer || item.answer.trim().length === 0) {
    throw new Error("La réponse est requise.")
  }

  const db = await createAdminClient()
  const { data, error } = await (db as any)
    .from("faq_items")
    .upsert({
      id: item.id && !item.id.startsWith("faq-item-") ? item.id : undefined,
      category_id: item.category_id || null,
      question: item.question.trim(),
      answer: item.answer.trim(),
      show_on_home: item.show_on_home ?? false,
      display_order: item.display_order ?? 0,
      is_active: item.is_active ?? true,
      updated_at: new Date().toISOString(),
    })
    .select()
    .single()

  if (error) {
    throw new Error(`Erreur lors de l'enregistrement de la question FAQ: ${error.message}`)
  }

  revalidatePath("/faq")
  revalidatePath("/")
  return { success: true, item: data }
}

/**
 * Delete FAQ Item
 */
export async function deleteFaqItemAction(id: string) {
  await assertAdmin()
  const db = await createAdminClient()
  const { error } = await (db as any).from("faq_items").delete().eq("id", id)
  if (error) {
    throw new Error(`Erreur lors de la suppression de la question FAQ: ${error.message}`)
  }
  revalidatePath("/faq")
  revalidatePath("/")
  return { success: true }
}

/**
 * Upsert Static Page
 */
export async function saveStaticPageAction(page: {
  id?: string
  slug: string
  title: string
  intro?: string | null
  blocks?: any[]
  seo_title?: string | null
  seo_description?: string | null
  is_published: boolean
}) {
  await assertAdmin()
  if (!page.title || page.title.trim().length === 0) {
    throw new Error("Le titre de la page est requis.")
  }
  if (!page.slug || page.slug.trim().length === 0) {
    throw new Error("L'identifiant URL (slug) est requis.")
  }

  const cleanSlug = page.slug
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-|-$/g, "")

  const db = await createAdminClient()
  const { data, error } = await (db as any)
    .from("static_pages")
    .upsert({
      id: page.id && !page.id.startsWith("page-") ? page.id : undefined,
      slug: cleanSlug,
      title: page.title.trim(),
      intro: page.intro?.trim() || null,
      blocks: page.blocks ?? [],
      seo_title: page.seo_title?.trim() || null,
      seo_description: page.seo_description?.trim() || null,
      is_published: page.is_published,
      updated_at: new Date().toISOString(),
    }, { onConflict: "slug" })
    .select()
    .single()

  if (error) {
    throw new Error(`Erreur lors de l'enregistrement de la page : ${error.message}`)
  }

  revalidatePath("/", "layout")
  revalidatePath(`/${cleanSlug}`)
  return { success: true, page: data }
}


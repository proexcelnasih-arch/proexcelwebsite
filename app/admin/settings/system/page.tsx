import { assertAdmin } from "@/lib/auth/admin-guard"
import { createAdminClient } from "@/lib/supabase/server"
import { SystemDiagnosticClient } from "./SystemDiagnosticClient"

export const dynamic = "force-dynamic"

export type DiagnosticArea = "Catalogue" | "Vitrine" | "Contenu" | "Réglages" | "Commandes"

export interface DiagnosticProbe {
  id: string
  label: string
  area: DiagnosticArea
  table: string
  columns: string
  migrationFile: string
  isOk: boolean
  errorMessage?: string
}

const REQUIRED_PROBES: Omit<DiagnosticProbe, "isOk" | "errorMessage">[] = [
  // ── 1. Catalogue ──────────────────────────────────────────
  {
    id: "products",
    label: "Catalogue Produits",
    area: "Catalogue",
    table: "products",
    columns: "id, name, slug, price, is_active",
    migrationFile: "003_categories_products_product_images.sql",
  },
  {
    id: "categories_core",
    label: "Catégories (Base)",
    area: "Catalogue",
    table: "categories",
    columns: "id, name, slug, is_active",
    migrationFile: "003_categories_products_product_images.sql",
  },
  {
    id: "categories_cms",
    label: "Catégories (Colonnes CMS Vitrine)",
    area: "Catalogue",
    table: "categories",
    columns: "show_on_home, show_in_menu, subtitle",
    migrationFile: "022_add_storefront_cms_tables.sql",
  },
  {
    id: "brands_core",
    label: "Marques Partenaires (Base)",
    area: "Catalogue",
    table: "brands",
    columns: "id, name, slug, logo_url",
    migrationFile: "002_profiles_addresses_brands.sql",
  },
  {
    id: "brands_cms",
    label: "Marques Partenaires (Colonnes Ordre & Actif)",
    area: "Catalogue",
    table: "brands",
    columns: "is_active, display_order",
    migrationFile: "022_add_storefront_cms_tables.sql",
  },

  // ── 2. Vitrine ────────────────────────────────────────────
  {
    id: "hero_slides_core",
    label: "Slides Carrousel (Base)",
    area: "Vitrine",
    table: "hero_slides",
    columns: "id, title, subtitle, image_url, cta_text, cta_link, is_active",
    migrationFile: "009_storefront_tables.sql",
  },
  {
    id: "hero_slides_cms",
    label: "Slides Carrousel (Colonnes Avancées)",
    area: "Vitrine",
    table: "hero_slides",
    columns: "mobile_image_url, alt_text, eyebrow, cta2_text, cta2_link, text_color, overlay_opacity",
    migrationFile: "022_add_storefront_cms_tables.sql",
  },
  {
    id: "promo_tiles_core",
    label: "Pavés Promotionnels (Base)",
    area: "Vitrine",
    table: "promo_tiles",
    columns: "id, title, subtitle, link, is_active",
    migrationFile: "009_storefront_tables.sql",
  },
  {
    id: "promo_tiles_cms",
    label: "Pavés Promotionnels (Colonnes Image & Label)",
    area: "Vitrine",
    table: "promo_tiles",
    columns: "image_url, link_label",
    migrationFile: "022_add_storefront_cms_tables.sql",
  },
  {
    id: "homepage_sections",
    label: "Sections d'Accueil (Ordonnancement)",
    area: "Vitrine",
    table: "homepage_sections",
    columns: "id, key, name, is_visible, sort_order",
    migrationFile: "022_add_storefront_cms_tables.sql",
  },
  {
    id: "service_items",
    label: "Engagements de Service (Bandeau)",
    area: "Vitrine",
    table: "service_items",
    columns: "id, icon, title, subtitle, display_order, is_active",
    migrationFile: "022_add_storefront_cms_tables.sql",
  },
  {
    id: "theme_settings",
    label: "Apparence & Couleurs de la Vitrine",
    area: "Vitrine",
    table: "theme_settings",
    columns:
      "id, primary_color, accent_color, background_color, section_surface_color, text_color, footer_bg_color, is_active",
    migrationFile: "022_add_storefront_cms_tables.sql",
  },

  // ── 3. Contenu ────────────────────────────────────────────
  {
    id: "faq_categories",
    label: "Catégories FAQ",
    area: "Contenu",
    table: "faq_categories",
    columns: "id, name, slug, icon, display_order, is_active",
    migrationFile: "022_add_storefront_cms_tables.sql",
  },
  {
    id: "faq_items",
    label: "Questions & Réponses FAQ",
    area: "Contenu",
    table: "faq_items",
    columns: "id, category_id, question, answer, show_on_home, display_order, is_active",
    migrationFile: "022_add_storefront_cms_tables.sql",
  },
  {
    id: "static_pages",
    label: "Pages de Contenu Institutionnelles",
    area: "Contenu",
    table: "static_pages",
    columns: "id, slug, title, intro, blocks, is_published",
    migrationFile: "022_add_storefront_cms_tables.sql",
  },

  // ── 4. Réglages ───────────────────────────────────────────
  {
    id: "store_settings_core",
    label: "Paramètres de Boutique (Base)",
    area: "Réglages",
    table: "store_settings",
    columns: "id, store_name, contact_phone, contact_email, address, social_links",
    migrationFile: "010_store_settings.sql",
  },
  {
    id: "store_settings_cms",
    label: "Paramètres de Boutique (Colonnes CMS)",
    area: "Réglages",
    table: "store_settings",
    columns:
      "whatsapp_number, opening_hours, delivery_delay_text, shipping_fee, return_window_days, refund_delay_text, return_shipping_policy, price_includes_vat, footer_config, slider_settings",
    migrationFile: "022_add_storefront_cms_tables.sql",
  },

  // ── 5. Commandes ──────────────────────────────────────────
  {
    id: "orders",
    label: "Commandes Clients",
    area: "Commandes",
    table: "orders",
    columns: "id, order_number, total, status",
    migrationFile: "006_orders_order_items_status_history.sql",
  },
  {
    id: "profiles",
    label: "Profils & Rôles Administrateurs",
    area: "Commandes",
    table: "profiles",
    columns: "id, role",
    migrationFile: "002_profiles_addresses_brands.sql",
  },
]

export default async function SystemDiagnosticPage() {
  await assertAdmin()
  const db = await createAdminClient()

  const probeResults: DiagnosticProbe[] = await Promise.all(
    REQUIRED_PROBES.map(async (p) => {
      try {
        const { error } = await (db as any)
          .from(p.table)
          .select(p.columns)
          .limit(0)

        if (error) {
          return {
            ...p,
            isOk: false,
            errorMessage: error.message || "Table ou colonne introuvable dans le cache de schéma.",
          }
        }

        return {
          ...p,
          isOk: true,
        }
      } catch (err: any) {
        return {
          ...p,
          isOk: false,
          errorMessage: err.message || "Erreur de connexion.",
        }
      }
    })
  )

  return <SystemDiagnosticClient probes={probeResults} />
}

-- ============================================================
-- 022_add_storefront_cms_tables.sql
-- Additive tables and columns for complete storefront management
-- SAFE & IDEMPOTENT: CREATE TABLE IF NOT EXISTS / ADD COLUMN IF NOT EXISTS
-- ============================================================

-- ── 1. Security Hardening: is_admin() and Role Protection ─────
-- Ensure public.is_admin() is SECURITY DEFINER with fixed search_path
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

-- Defense-in-depth: Trigger preventing non-admin from modifying the 'role' column on profiles
-- When called from the SQL Editor or service role, auth.uid() is NULL, so we bypass
-- the restriction only when auth.uid() is NULL (admin console/migrations/triggers).
CREATE OR REPLACE FUNCTION public.prevent_role_escalation()
RETURNS trigger AS $$
BEGIN
  IF auth.uid() IS NOT NULL AND NEW.role IS DISTINCT FROM OLD.role AND NOT public.is_admin() THEN
    RAISE EXCEPTION 'Privilege escalation denied: cannot modify user role.';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp;

DROP TRIGGER IF EXISTS trg_prevent_role_escalation ON public.profiles;
CREATE TRIGGER trg_prevent_role_escalation
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_role_escalation();

-- ── 2. Add Columns to Existing Categories ──────────────────────
ALTER TABLE public.categories
  ADD COLUMN IF NOT EXISTS subtitle TEXT,
  ADD COLUMN IF NOT EXISTS show_on_home BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS show_in_menu BOOLEAN NOT NULL DEFAULT true;

-- ── 3. Add Columns to Existing Brands ──────────────────────────
ALTER TABLE public.brands
  ADD COLUMN IF NOT EXISTS website_url TEXT,
  ADD COLUMN IF NOT EXISTS display_order INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT true;

-- ── 4. Add Columns to Existing Hero Slides ─────────────────────
-- text_color has no default and overlay_opacity DEFAULT 0 so existing slides look identical
ALTER TABLE public.hero_slides
  ADD COLUMN IF NOT EXISTS mobile_image_url TEXT,
  ADD COLUMN IF NOT EXISTS alt_text TEXT,
  ADD COLUMN IF NOT EXISTS eyebrow TEXT,
  ADD COLUMN IF NOT EXISTS cta2_text TEXT,
  ADD COLUMN IF NOT EXISTS cta2_link TEXT,
  ADD COLUMN IF NOT EXISTS text_color TEXT,
  ADD COLUMN IF NOT EXISTS overlay_opacity INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS starts_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS ends_at TIMESTAMPTZ;

-- ── 5. Add Columns to Existing Promo Tiles ─────────────────────
ALTER TABLE public.promo_tiles
  ADD COLUMN IF NOT EXISTS image_url TEXT,
  ADD COLUMN IF NOT EXISTS link_label TEXT DEFAULT 'Découvrir';

-- ── 6. Add Columns to Store Settings ───────────────────────────
-- No default for shipping_fee, return_window_days, or price_includes_vat (falls back to lib/site-config.ts)
ALTER TABLE public.store_settings
  ADD COLUMN IF NOT EXISTS whatsapp_number TEXT,
  ADD COLUMN IF NOT EXISTS opening_hours TEXT,
  ADD COLUMN IF NOT EXISTS delivery_delay_text TEXT,
  ADD COLUMN IF NOT EXISTS shipping_fee NUMERIC,
  ADD COLUMN IF NOT EXISTS return_window_days INTEGER,
  ADD COLUMN IF NOT EXISTS refund_delay_text TEXT,
  ADD COLUMN IF NOT EXISTS return_shipping_policy TEXT,
  ADD COLUMN IF NOT EXISTS price_includes_vat BOOLEAN,
  ADD COLUMN IF NOT EXISTS footer_config JSONB DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS slider_settings JSONB DEFAULT '{"autoplay": true, "interval": 5, "transition": "glissement"}'::jsonb;

-- ── 7. New Table: Homepage Sections Manager ────────────────────
CREATE TABLE IF NOT EXISTS public.homepage_sections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  eyebrow TEXT,
  title TEXT,
  subtitle TEXT,
  is_visible BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  config JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── 8. New Table: Service / Advantages Strip (4 Items) ─────────
CREATE TABLE IF NOT EXISTS public.service_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  icon TEXT NOT NULL,
  title TEXT NOT NULL,
  subtitle TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'service_items_title_key'
  ) THEN
    ALTER TABLE public.service_items ADD CONSTRAINT service_items_title_key UNIQUE (title);
  END IF;
END $$;

-- ── 9. New Tables: FAQ Categories & Items ──────────────────────
CREATE TABLE IF NOT EXISTS public.faq_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  icon TEXT DEFAULT 'HelpCircle',
  display_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.faq_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID REFERENCES public.faq_categories(id) ON DELETE SET NULL,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  show_on_home BOOLEAN NOT NULL DEFAULT false,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'faq_items_question_key'
  ) THEN
    ALTER TABLE public.faq_items ADD CONSTRAINT faq_items_question_key UNIQUE (question);
  END IF;
END $$;

-- ── 10. New Table: Static Content Pages ────────────────────────
CREATE TABLE IF NOT EXISTS public.static_pages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  intro TEXT,
  blocks JSONB DEFAULT '[]'::jsonb,
  seo_title TEXT,
  seo_description TEXT,
  is_published BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── 11. New Table: Theme Settings (Appearance Manager) ─────────
CREATE TABLE IF NOT EXISTS public.theme_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  primary_color TEXT NOT NULL DEFAULT '#0B2A5B',
  accent_color TEXT NOT NULL DEFAULT '#DC2626',
  background_color TEXT NOT NULL DEFAULT '#FFFFFF',
  section_surface_color TEXT NOT NULL DEFAULT '#F6F8FC',
  text_color TEXT NOT NULL DEFAULT '#0F172A',
  footer_bg_color TEXT NOT NULL DEFAULT '#071A3D',
  advanced_overrides JSONB DEFAULT '{}'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── 12. RLS Security Policies for All New Tables ───────────────
ALTER TABLE public.homepage_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faq_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faq_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.static_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.theme_settings ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any to ensure idempotency
DROP POLICY IF EXISTS "homepage_sections_public_read" ON public.homepage_sections;
DROP POLICY IF EXISTS "homepage_sections_admin_all" ON public.homepage_sections;
DROP POLICY IF EXISTS "service_items_public_read" ON public.service_items;
DROP POLICY IF EXISTS "service_items_admin_all" ON public.service_items;
DROP POLICY IF EXISTS "faq_categories_public_read" ON public.faq_categories;
DROP POLICY IF EXISTS "faq_categories_admin_all" ON public.faq_categories;
DROP POLICY IF EXISTS "faq_items_public_read" ON public.faq_items;
DROP POLICY IF EXISTS "faq_items_admin_all" ON public.faq_items;
DROP POLICY IF EXISTS "static_pages_public_read" ON public.static_pages;
DROP POLICY IF EXISTS "static_pages_admin_all" ON public.static_pages;
DROP POLICY IF EXISTS "theme_settings_public_read" ON public.theme_settings;
DROP POLICY IF EXISTS "theme_settings_admin_all" ON public.theme_settings;

-- Public read policies
CREATE POLICY "homepage_sections_public_read"
  ON public.homepage_sections FOR SELECT
  USING (is_visible = true);

CREATE POLICY "service_items_public_read"
  ON public.service_items FOR SELECT
  USING (is_active = true);

CREATE POLICY "faq_categories_public_read"
  ON public.faq_categories FOR SELECT
  USING (is_active = true);

CREATE POLICY "faq_items_public_read"
  ON public.faq_items FOR SELECT
  USING (is_active = true);

CREATE POLICY "static_pages_public_read"
  ON public.static_pages FOR SELECT
  USING (is_published = true);

CREATE POLICY "theme_settings_public_read"
  ON public.theme_settings FOR SELECT
  USING (is_active = true);

-- Admin full access policies
CREATE POLICY "homepage_sections_admin_all"
  ON public.homepage_sections FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "service_items_admin_all"
  ON public.service_items FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "faq_categories_admin_all"
  ON public.faq_categories FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "faq_items_admin_all"
  ON public.faq_items FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "static_pages_admin_all"
  ON public.static_pages FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "theme_settings_admin_all"
  ON public.theme_settings FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ============================================================
-- ROLLBACK NOTES (Do not run unless reverting migration 022)
-- ============================================================
-- To revert all changes made by migration 022, execute the following statements in order:
--
-- 1. Remove RLS policies:
-- DROP POLICY IF EXISTS "theme_settings_admin_all" ON public.theme_settings;
-- DROP POLICY IF EXISTS "theme_settings_public_read" ON public.theme_settings;
-- DROP POLICY IF EXISTS "static_pages_admin_all" ON public.static_pages;
-- DROP POLICY IF EXISTS "static_pages_public_read" ON public.static_pages;
-- DROP POLICY IF EXISTS "faq_items_admin_all" ON public.faq_items;
-- DROP POLICY IF EXISTS "faq_items_public_read" ON public.faq_items;
-- DROP POLICY IF EXISTS "faq_categories_admin_all" ON public.faq_categories;
-- DROP POLICY IF EXISTS "faq_categories_public_read" ON public.faq_categories;
-- DROP POLICY IF EXISTS "service_items_admin_all" ON public.service_items;
-- DROP POLICY IF EXISTS "service_items_public_read" ON public.service_items;
-- DROP POLICY IF EXISTS "homepage_sections_admin_all" ON public.homepage_sections;
-- DROP POLICY IF EXISTS "homepage_sections_public_read" ON public.homepage_sections;
--
-- 2. Drop newly created tables (CASCADE handles foreign keys):
-- DROP TABLE IF EXISTS public.theme_settings CASCADE;
-- DROP TABLE IF EXISTS public.static_pages CASCADE;
-- DROP TABLE IF EXISTS public.faq_items CASCADE;
-- DROP TABLE IF EXISTS public.faq_categories CASCADE;
-- DROP TABLE IF EXISTS public.service_items CASCADE;
-- DROP TABLE IF EXISTS public.homepage_sections CASCADE;
--
-- 3. Drop newly added columns from pre-existing tables:
-- ALTER TABLE public.store_settings
--   DROP COLUMN IF EXISTS slider_settings,
--   DROP COLUMN IF EXISTS footer_config,
--   DROP COLUMN IF EXISTS price_includes_vat,
--   DROP COLUMN IF EXISTS return_shipping_policy,
--   DROP COLUMN IF EXISTS refund_delay_text,
--   DROP COLUMN IF EXISTS return_window_days,
--   DROP COLUMN IF EXISTS shipping_fee,
--   DROP COLUMN IF EXISTS delivery_delay_text,
--   DROP COLUMN IF EXISTS opening_hours,
--   DROP COLUMN IF EXISTS whatsapp_number;
--
-- ALTER TABLE public.promo_tiles
--   DROP COLUMN IF EXISTS link_label,
--   DROP COLUMN IF EXISTS image_url;
--
-- ALTER TABLE public.hero_slides
--   DROP COLUMN IF EXISTS ends_at,
--   DROP COLUMN IF EXISTS starts_at,
--   DROP COLUMN IF EXISTS overlay_opacity,
--   DROP COLUMN IF EXISTS text_color,
--   DROP COLUMN IF EXISTS cta2_link,
--   DROP COLUMN IF EXISTS cta2_text,
--   DROP COLUMN IF EXISTS eyebrow,
--   DROP COLUMN IF EXISTS alt_text,
--   DROP COLUMN IF EXISTS mobile_image_url;
--
-- ALTER TABLE public.brands
--   DROP COLUMN IF EXISTS is_active,
--   DROP COLUMN IF EXISTS display_order,
--   DROP COLUMN IF EXISTS website_url;
--
-- ALTER TABLE public.categories
--   DROP COLUMN IF EXISTS show_in_menu,
--   DROP COLUMN IF EXISTS show_on_home,
--   DROP COLUMN IF EXISTS subtitle;
--
-- 4. Revert trigger and function:
-- DROP TRIGGER IF EXISTS trg_prevent_role_escalation ON public.profiles;
-- DROP FUNCTION IF EXISTS public.prevent_role_escalation();
--
-- 5. Reload PostgREST schema cache:
-- NOTIFY pgrst, 'reload schema';

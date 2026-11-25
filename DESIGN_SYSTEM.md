# ProExcel Design System Specification

> **Version:** 2.0.0  
> **Target:** Storefront & Admin Portal  
> **Status:** Live on Homepage (Migration in progress for secondary routes)  
> **Core Palette:** Navy (#0B2A5B) + Pure White (#FFFFFF) + Surface (#F6F8FC) + Red Accent (#DC2626)

---

## Table of Contents
1. [Brand Vision & Color Roles](#1-brand-vision--color-roles)
2. [Design Tokens & Variables](#2-design-tokens--variables)
3. [The 15% Red Rule](#3-the-15-red-rule)
4. [Section Background Alternation](#4-section-background-alternation)
5. [Typography](#5-typography)
6. [Spacing & Grid](#6-spacing--grid)
7. [Border Radius & Shadows](#7-border-radius--shadows)
8. [Core Component Primitives](#8-core-component-primitives)
9. [SafeImage & Media Rules](#9-safeimage--media-rules)
10. [Page Migration Checklist](#10-page-migration-checklist)
11. [Complete Route Audit & Migration Plan](#11-complete-route-audit--migration-plan)

---

## 1. Brand Vision & Color Roles

The ProExcel identity reflects a premium Moroccan stationery and educational bookstore.
- **Navy** provides academic structure, trust, and architectural framing.
- **Red** is exclusively an action, conversion, and promotional accent.
- **Neutrals** create high-contrast legibility without warm/yellow undertones.
- **Eliminated completely**: Cream, ivory, warm beige, gold, and burgundy/maroon (#8C1A2B, #5E0F1D, #4A0A16).

### Strict Color Roles

| Role | Color Token | Hex | Where It MUST Be Used | Where It MUST NOT Be Used |
| :--- | :--- | :--- | :--- | :--- |
| **Structure & Primary Brand** | `navy-900` | `#0B2A5B` | Hero gradients, announcement bar, primary headings, section eyebrow labels, active nav states, secondary button outlines | Background of product cards, full-page backgrounds |
| **Deep Structural Frame** | `navy-950` | `#071A3D` | Storefront footer, sub-navigation dark accents, promo banner deep stops | General body copy, light mode backgrounds |
| **Structure Hover** | `navy-800` | `#123B7A` | Gradient highlights, hero gradient transitions | Standalone small text |
| **Structural Tint** | `navy-50` | `#EEF3FB` | Eyebrow pill backgrounds, badge backgrounds, icon container circles | Card borders, text |
| **Action & Sale Accent** | `red-600` | `#DC2626` | Primary CTA buttons, "Ajouter au panier", discounted sale prices, discount percentage badges, active "Promotions" links | Section backgrounds, headers, footers, regular prices, icons |
| **Action Hover** | `red-700` | `#B91C1C` | Hover state of primary buttons and red links | Text bodies |
| **Action Tint** | `red-50` | `#FEF2F2` | Flash-sale container highlights | Large card surfaces |
| **High-Contrast Text** | `ink` | `#0F172A` | Primary headings, product titles, regular product prices, input text | Subtle hints |
| **Secondary Text** | `muted` | `#475569` | Body paragraphs, category tags, descriptions, helper text, breadcrumbs | Primary CTAs |
| **Card & Section Surface**| `surface` | `#F6F8FC` | Alternating section backgrounds, product card image frames, filter pill backgrounds | Text |
| **Clean White** | `white` | `#FFFFFF` | Primary section backgrounds, card backgrounds, dropdown surfaces | - |
| **Dividers & Strokes** | `border` | `#E2E8F0` | Card borders, table dividers, input borders, hairline section separators | Bold highlights |
| **WhatsApp Accent** | `whatsapp`| `#25D366` | WhatsApp button icons and active messaging badges exclusively | General site buttons or accents |

---

## 2. Design Tokens & Variables

Defined in `app/globals.css`:

```css
:root {
  /* Navy Family (Structure) */
  --color-navy-950: #071A3D;
  --color-navy-900: #0B2A5B;
  --color-navy-800: #123B7A;
  --color-navy-50:  #EEF3FB;

  /* Red Family (Action & Promotions) */
  --color-red-600:  #DC2626;
  --color-red-700:  #B91C1C;
  --color-red-50:   #FEF2F2;

  /* Neutrals & Surfaces */
  --color-ink:      #0F172A;
  --color-muted:    #475569;
  --color-border-new: #E2E8F0;
  --color-surface-new: #F6F8FC;
  --color-white:    #FFFFFF;
  --color-whatsapp: #25D366;
}
```

Tailwind v4 inline mapping:
- `bg-navy-950` / `text-navy-950`: `#071A3D`
- `bg-navy-900` / `text-navy-900`: `#0B2A5B`
- `bg-navy-800` / `text-navy-800`: `#123B7A`
- `bg-navy-50` / `text-navy-50`: `#EEF3FB`
- `bg-red-600` / `text-red-600`: `#DC2626`
- `bg-red-700` / `text-red-700`: `#B91C1C`
- `bg-red-50` / `text-red-50`: `#FEF2F2`
- `text-ink`: `#0F172A`
- `text-muted`: `#475569`
- `border-border-new`: `#E2E8F0`
- `bg-surface-new`: `#F6F8FC`
- `text-whatsapp`: `#25D366`

---

## 3. The 15% Red Rule

Red (`#DC2626`) is a high-salience conversion color. It must **never** exceed **15% of total screen surface area** on any page.

### Permitted Uses of Red
1. **Primary Action Buttons**: "Découvrir la boutique", "Valider la commande", "S'inscrire".
2. **Product Action**: "Ajouter au panier" button border & hover fill.
3. **Discount Badges**: `-20%`, `-35%` discount pill badges.
4. **Discounted Prices**: The actual discounted price (e.g., `28,00 DH`), while the crossed-out comparison price is in `muted` (`#475569`).
5. **Nav Promo Accent**: The "Promotions" nav link in the main category navbar.

### Forbidden Uses of Red
1. **Never** use red as a page or section background (e.g. no full-width red banners).
2. **Never** render non-discounted regular prices in red (regular prices must always be `text-[#0F172A]`).
3. **Never** style secondary or informational buttons in red (use `secondary` navy outline or `ghost`).
4. **Never** style FAQ accordion headers in red when opened (use `navy-900` `#0B2A5B` with `#EEF3FB` background).
5. **Never** use red for decorative borders, card outlines, or icons unless representing an alert or discount.

---

## 4. Section Background Alternation

To eliminate harsh horizontal dividing rules while maintaining strong visual rhythm, sections must **strictly alternate** down every storefront page:
- **`#FFFFFF` (Pure White)**: Clean canvas for cards, media, and interactive forms.
- **`#F6F8FC` (Surface)**: Soft cool neutral separating dense product clusters.

**Rule:** A section must **never** share the same background color as the section directly preceding or succeeding it.

### Homepage Alternating Structure:
```
1. Header / Navbar           -> White / Navy Topbar
2. Hero Section              -> Navy Gradient (Structure) on Surface (#F6F8FC)
3. Shipping Bar              -> Pure White (#FFFFFF)
4. Main Categories Grid (8)  -> Surface (#F6F8FC)
5. School Supply List        -> Pure White (#FFFFFF) (holds Navy WhatsApp CTA card)
6. Best Sellers Products     -> Surface (#F6F8FC)
7. New Arrivals Products     -> Pure White (#FFFFFF)
8. Promotions / Best Offers  -> Surface (#F6F8FC)
9. Brand Logos Strip (8)     -> Pure White (#FFFFFF)
10. Customer Reviews         -> Surface (#F6F8FC)
11. FAQ Accordion            -> Pure White (#FFFFFF)
12. Newsletter Island        -> Surface (#F6F8FC) (holds Navy card)
13. Footer                   -> Deep Navy (#071A3D)
```

---

## 5. Typography

- **Primary Sans / Body:** `Plus Jakarta Sans` / `Inter`, system fallback sans-serif (`font-sans`).
- **Headings & Display:** `Plus Jakarta Sans` (`font-display`).
- **Currency Format:** Strictly French Moroccan notation: `"28,00 DH"`.

| Scale | Tailwind | Size / Line Height | Tracking | Weight | Used For |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Display 2XL** | `text-4xl sm:text-5xl lg:text-6xl` | 36-60px / 1.1 | -0.025em | Extrabold (800) | Hero title |
| **Display XL**  | `text-2xl sm:text-3xl lg:text-4xl` | 24-36px / 1.2 | -0.02em  | Bold (700) | Section titles, feature banners |
| **Heading LG**  | `text-xl sm:text-2xl` | 20-24px / 1.25 | -0.015em | Bold (700) | Sub-headings, card titles |
| **Heading MD**  | `text-base sm:text-lg` | 16-18px / 1.35 | normal | Semibold (600) | Modal headers, product detail headers |
| **Body**        | `text-sm sm:text-base` | 14-16px / 1.5 | normal | Regular (400) / Medium (500) | Article body, review text, FAQ answers |
| **Small / UI**  | `text-xs sm:text-sm` | 12-14px / 1.4 | normal | Medium (500) / Semibold (600) | Product card titles, button labels |
| **Micro / Tag** | `text-[10px] sm:text-[11px]` | 10-11px / 1.3 | +0.05em | Extrabold (800) uppercase | Category labels, badges, eyebrows |

---

## 6. Spacing & Grid

- **Base Unit:** 8px (`0.5rem = 8px`, `1rem = 16px`, `1.5rem = 24px`, `2rem = 32px`, `3rem = 48px`, `4rem = 64px`).
- **Container Max-Width:** `1280px` (`max-w-[1280px]` or `.container-site`).
- **Horizontal Container Padding:** `px-4 sm:px-6 lg:px-8`.
- **Vertical Section Padding:** `py-12 lg:py-16` (standard sections), `py-8 lg:py-10` (compact strips).
- **Product Grids:**
  - Mobile (320px - 639px): 2 columns, gap of `12px` (`gap-3`).
  - Tablet (640px - 1023px): 3 columns, gap of `16px` (`gap-4`).
  - Desktop (1024px+): 4 columns, gap of `20px` (`gap-5`).

---

## 7. Border Radius & Shadows

### Border Radius
- `rounded-xl` (`12px`): Form inputs, standard buttons, product card image frames.
- `rounded-2xl` (`16px`): Product cards, category cards, review cards, FAQ items.
- `rounded-3xl` (`24px`): Island banners, hero promo containers, newsletter container.
- `rounded-full` (`9999px`): Badges, discount pills, filter pills, round icon buttons.

### Shadows
- Shadows are used **only** on light backgrounds (`#FFFFFF` or `#F6F8FC`).
- **Never** render dark outer shadows on dark backgrounds (`#0B2A5B` or `#071A3D`).
- Default elevation scale:
  - `shadow-2xs`: subtle cards, badges.
  - `shadow-xs`: resting product cards.
  - `shadow-md`: hovered cards, floating search dropdowns.
  - `shadow-xl`: modals, cart drawer.

---

## 8. Core Component Primitives

### Button (`components/ui/Button.tsx`)
```tsx
import { Button } from "@/components/ui/Button"

// Primary Action (Red)
<Button variant="primary" size="md">Découvrir la boutique</Button>

// Secondary Action (Navy Outline)
<Button variant="secondary" size="md">Voir les kits scolaires</Button>

// Ghost / Subtle Action
<Button variant="ghost" size="sm">Fermer</Button>

// Hero Dark-Bg Contrast Action
<Button variant="white" size="md">En savoir plus</Button>
```

### Badge (`components/ui/Badge.tsx`)
```tsx
import { Badge } from "@/components/ui/Badge"

<Badge variant="sale">-25%</Badge>
<Badge variant="info">Nouveau</Badge>
<Badge variant="success">En stock</Badge>
```

### SectionHeader (`components/ui/SectionHeader.tsx`)
```tsx
import { SectionHeader } from "@/components/ui/SectionHeader"

<SectionHeader
  id="popular-heading"
  eyebrow="Sélection populaire"
  title="Produits Populaires"
  href="/boutique?sort=popular"
  linkLabel="Voir tout"
/>
```

### ProductCard (`components/products/ProductCard.tsx`)
Features:
- **Single Frame Architecture**: Borderless outer wrapper with a single crisp border on the 1:1 aspect-square image frame (`bg-[#F6F8FC] border border-[#E2E8F0] rounded-2xl`).
- **Seamless White Image Blending**: `mix-blend-multiply` applied over `#F6F8FC` so product photos with white backgrounds blend naturally with no white rectangular boxes.
- **80% Fill Ratio**: Maximum 8px padding (`p-2`) ensuring small stationery items (pens, rulers, compasses) fill ~80% of the visual frame.
- **Automatic Title Normalization**: `formatProductTitle()` converts ALL-CAPS to Title Case, preserves official brand names (BIC, PILOT, STABILO, Maped, Casio), strips leading articles, and clamps to 2 lines.
- **True Reviews Only**: Completely omits star rating when no verified reviews exist in the database.
- **Strict Price Roles**: Regular prices in `ink` (`#0F172A`); discounted sale prices in `red` (`#DC2626`).
- **Direct Action**: Always-visible red-outline "Ajouter au panier" button.

---

## 9. SafeImage & Media Rules

`components/ui/SafeImage.tsx` wraps `next/image` to prevent broken layouts:
1. Always shows neutral `#F6F8FC` skeleton during loading.
2. Falls back to a clean gray `#F6F8FC` placeholder with a centered `BookOpen` icon on image error (never broken raw alt text).
3. Handles Supabase Storage URLs and local assets.
4. Pass `unoptimized` for SVG icons or local assets that bypass image optimization.

---

## 10. Page Migration Checklist

When updating another page in the ProExcel application:

1. **Audit & Scope**:
   - Check existing colors against design tokens.
   - Verify all prices use `formatPrice()` with `"DH"`.
   - Verify product titles use `formatProductTitle()`.
2. **Color Replacement**:
   - Replace `#8C1A2B`, `#5E0F1D`, `#4A0A16`, `#991B1B` with `#0B2A5B` (structure) or `#DC2626` (action).
   - Replace `#C9A227`, gold, and amber accents with `#0B2A5B` or `#DC2626`.
   - Replace cream, ivory, or warm beige `#FAF8F5` backgrounds with `#FFFFFF` or `#F6F8FC`.
3. **Primitive Replacement**:
   - Replace ad-hoc buttons with `<Button variant="..." />`.
   - Replace raw badge spans with `<Badge variant="..." />`.
   - Replace ad-hoc section headers with `<SectionHeader ... />`.
   - Wrap product cards with standard `<ProductCard />`.
4. **Layout & Alternation**:
   - Check container is `max-w-[1280px]` (`container-site`).
   - Check section backgrounds alternate between `#FFFFFF` and `#F6F8FC`.
5. **Quality Gate**:
   - Run `npx tsc --noEmit`.
   - Run `npx next build --webpack`.
   - Check responsive behavior at 320px, 768px, 1024px, 1440px.

---

## 11. Complete Route Audit & Migration Plan

Audit of storefront, checkout, and admin routes — all pages migrated to the unified ProExcel Design System:

| Route | Status | Applied ProExcel Design System Tokens & Patterns |
| :--- | :--- | :--- |
| **`/` (Accueil)** | **Complété** | ProExcel Navy `#0B2A5B`, Action Red `#DC2626`, centered 3-column header, balanced hero collage |
| **`/boutique`** | **Complété** | Single-frame ProductCards, Navy category pills `#0B2A5B`, Red price slider thumb, `#F6F8FC` filter cards |
| **`/category/[slug]`** | **Complété** | SectionHeader, subcategory chips in Navy `#0B2A5B` / `#EEF3FB`, aligned 1:1 ProductCards |
| **`/product/[slug]`** | **Complété** | Action buy button in Red `#DC2626`, trust icons in Navy `#0B2A5B`, quantity selector with border `#E2E8F0` |
| **`/panier`** | **Complété** | Free shipping progress in Navy `#0B2A5B`, primary checkout CTA in Red `#DC2626`, summary card on `#F6F8FC` |
| **`/checkout`** | **Complété** | Distraction-free header with ProExcel brand pill, step indicators in Navy `#0B2A5B`, confirmation CTA in Red `#DC2626` |
| **`/checkout/success`** | **Complété** | Emerald checkmark badge, order reference card in Navy `#0B2A5B`, "Continuer mes achats" in Red `#DC2626` |
| **`/recherche` & `/search`** | **Complété** | Results count in Navy `#0B2A5B`, empty state CTA in Red `#DC2626`, ProductCard grid |
| **`/wishlist`** | **Complété** | Heart badge in `red-50 text-[#DC2626]`, "Tout ajouter au panier" in Red `#DC2626`, empty state CTA in Red `#DC2626` |
| **`/contact`** | **Complété** | Centralized contact details from `lib/site-config.ts`, submit button in Red `#DC2626`, info cards in `#F6F8FC` |
| **`/faq`** | **Complété** | Category tabs in Navy `#0B2A5B`, accordion headers in `#F6F8FC`, help banner with WhatsApp link |
| **`/livraison` & `/retours`** | **Complété** | Shipping guarantees in `#EEF3FB` + Navy `#0B2A5B`, 3-step return cards, banner with ProExcel Navy gradient |
| **`/suivre-commande`** | **Complété** | Search button in Navy `#0B2A5B`, timeline stepper with Emerald completed and Navy active steps |
| **`/account`** | **Complété** | Active sidebar tab in Navy `#0B2A5B` with subtle pill, profile forms, order details modal |
| **`(auth)/*`** | **Complété** | Auth card on `#F6F8FC`, split card on desktop with Navy `#0B2A5B` brand panel, submit button in Red `#DC2626` |
| **`/admin/*`** | **Complété** | Light & airy soft-glass dashboard, `#F3F5F9` canvas, translucent cards, responsive tables, real-time KPIs |

---

## 12. Component Guidelines (Migrated Routes: /boutique, /product/[slug], /contact, /login)

### 12.1 ProductCard Specification
- **Architecture**: Single frame. Outer card wrapper is `bg-transparent p-0 border-0 shadow-none`.
- **Image Frame**: `aspect-square w-full rounded-xl bg-[#F6F8FC] border border-[#E2E8F0] overflow-hidden flex items-center justify-center p-2`.
- **SafeImage Inside**: `object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-105`.
- **Badges**:
  - Discount: `absolute top-2.5 left-2.5 z-10 px-2 py-0.5 text-[10px] font-bold text-white bg-[#DC2626] rounded-md shadow-2xs`.
  - New: `absolute top-2.5 left-2.5 z-10 px-2 py-0.5 text-[10px] font-bold text-[#0B2A5B] bg-[#EEF3FB] border border-[#0B2A5B]/20 rounded-md shadow-2xs`.
- **Wishlist Heart**: Top-right on the image frame (`w-8 h-8 rounded-full bg-white/95 border border-slate-200 shadow-2xs`, heart icon red on active).
- **Category Label**: `text-[12px] font-medium text-[#475569] uppercase tracking-wider truncate`.
- **Title Container**: Fixed `min-h-[2.5em]` with `line-clamp-2`, `text-[13px] sm:text-[14px] font-medium text-[#0F172A] hover:text-[#0B2A5B]`.
- **Rating**: Rendered only when `review_count > 0` and `average_rating > 0`; otherwise rendered as null.
- **Pinned Bottom Row**: `mt-auto pt-2 flex flex-col gap-2 px-0.5` ensures that buttons across a grid row are pixel-aligned regardless of title lines or review presence.
- **Price Hierarchy**: Regular price in `#0F172A`; discounted price in `#DC2626` with comparison price struck through in `#475569`.
- **Action Button**: Full-width `border border-[#DC2626] text-[#DC2626] hover:bg-[#DC2626] hover:text-white rounded-xl py-2 px-3 text-xs font-bold`.

### 12.2 Badge & Chip Rules
- **Category Filter Chips**:
  - Active: `bg-[#0B2A5B] text-white shadow-xs`
  - Inactive: `bg-white hover:bg-[#F6F8FC] text-[#475569] hover:text-[#0B2A5B] border border-[#E2E8F0]`
  - Scroll row: horizontal scroll with `scrollbar-none`, `[ Filtres ]` trigger pinned on the left.
- **Active Filter Removal Tags**: `bg-[#F6F8FC] border border-[#E2E8F0] text-[#0F172A]`, remove X icon turns red (`hover:text-[#DC2626]`).
- **Économisez Chip**: `bg-red-50 text-red-700 font-semibold px-2.5 py-1 rounded-md text-xs`.

### 12.3 Pagination Specification
- **Container**: `border-t border-[#E2E8F0] flex items-center justify-center gap-1 sm:gap-1.5`.
- **Active Page Circle**: `w-8 h-8 rounded-full bg-[#0B2A5B] text-white font-semibold shadow-xs` (never black).
- **Inactive Page Circles**: `w-8 h-8 rounded-full bg-white border border-[#E2E8F0] text-[#475569] hover:text-[#0B2A5B] hover:bg-[#F6F8FC] font-medium`.
- **Navigation Arrows**: White rounded circles with border `#E2E8F0`, muted text.

### 12.4 Tabs Specification
- **Tab Header**: Horizontal flex row with border `#E2E8F0`.
- **Active Tab**: `text-[#0B2A5B]` with animated indicator `<motion.div layoutId="activeTabIndicator" className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#0B2A5B]" />`.
- **Inactive Tab**: `text-[#475569] hover:text-[#0B2A5B]`.
- **Data-Driven Visibility**: Empty tabs (e.g. description is empty/null) are completely excluded from the tabs array — no empty placeholder messages.
- **Shipping Tab**: Automatically driven by `site-config.ts` (`deliveryDelay`, `freeShippingThreshold`, `shippingFee`).

### 12.5 Form Fields Specification
- **Labels**: `text-sm font-medium text-[#0F172A]`, sentence-case, red asterisk `<span className="text-[#DC2626]">*</span>`.
- **Inputs**: `h-11 px-4 rounded-xl border border-[#E2E8F0] text-sm text-[#0F172A] bg-white placeholder:text-[#94A3B8] outline-none focus:border-[#0B2A5B] focus:ring-2 focus:ring-[#0B2A5B]/10`.
- **Dropdowns / Selects**: Styled with `appearance-none`, padding right `pr-10`, and an absolute `<ChevronDown className="w-4 h-4 text-[#475569] pointer-events-none" />`.
- **Textarea**: `p-4 rounded-xl border border-[#E2E8F0] text-sm text-[#0F172A] bg-white placeholder:text-[#94A3B8] outline-none focus:border-[#0B2A5B] focus:ring-2 focus:ring-[#0B2A5B]/10 resize-none`.

### 12.6 Auth Layout Specification
- **Background**: Light surface `#F6F8FC` with centered card.
- **Desktop Split Card**:
  - Left panel: `navy-900` (`#0B2A5B`) background, red `PE` badge, "Bienvenue sur ProExcel", 3 checkmark benefits, WhatsApp help link.
  - Right panel: Clean white background, "Retour au site" navigation, sentence-case title, clean input fields, red submit button.
- **Mobile**: Clean centered white card with subtle border `#E2E8F0` and red `PE` badge.
- **Glassmorphism & Dark Vignettes**: Completely removed in favor of high-contrast readability.

---

## 13. Admin Portal Design System (Light, Airy, Soft Glass Aesthetic)

The ProExcel Admin Portal features a clean, professional, light, airy aesthetic inspired by modern soft-glass dashboards.

### 13.1 Layout & Surfaces
- **Page Background**: `#F3F5F9` with a subtle navy-50 radial gradient glow in the top-right corner:
  `radial-gradient(circle 800px at 100% 0%, rgba(11, 42, 91, 0.04) 0%, transparent 70%)`.
- **Cards**: Pure white (`#FFFFFF`) or translucent white (`white/80`), 1px border `#E8ECF3` (or `white/60`), border radius 16–24px (`rounded-2xl`), very soft shadow `shadow-2xs` / `shadow-xs`.
- **Soft Surfaces**: `#F6F8FC` used for KPI stat cards, sticky table headers, secondary detail boxes, and table filter tracks.
- **Spacing**: Strict 8px grid increments (`p-4`, `p-6`, `gap-4`, `gap-6`, `space-y-6`).
- **No Accent Strips**: Multi-color vertical accent bars on card titles (maroon, gold, green) are completely prohibited. Card headers are clean and typography-focused.

### 13.2 Color Tokens & Roles
- **Structure & Active States (`#0B2A5B`)**: ProExcel Navy-900 is used for active navigation items, selected pills, primary CTA buttons (except create/delete), and chart curves.
- **Active Navigation Styling**: Translucent soft surface `bg-[#EEF3FB]` + text `#0B2A5B` semibold + icon filled/accent (high contrast, never invisible or dark navy blocks).
- **Red (`#DC2626`) Rule**: Red is reserved EXCLUSIVELY for:
  1. Notification count badges (e.g. pending orders badge in sidebar/topbar).
  2. Destructive actions (e.g. "Supprimer", "Annuler").
  3. Urgent alerts / stock ruptures.
  4. Primary create action button (e.g. "+ Nouveau produit").
- **Semantic Status Badges**:
  - **Delivered / Livrée / Actif**: Emerald `bg-emerald-50 text-emerald-700 border-emerald-200/80` with emerald dot.
  - **Confirmed / Shipped / Processing**: Blue `bg-blue-50 text-blue-700 border-blue-200/80` with blue dot.
  - **Pending / En attente / Stock faible**: Amber `bg-amber-50 text-amber-700 border-amber-200/80` with amber dot.
  - **Cancelled / Annulée / Rupture**: Rose `bg-rose-50 text-rose-700 border-rose-200/80` with rose dot.

### 13.3 Glass Popups System (`.glass`, `.glass-panel`)
Shared utility for all floating overlays:
```css
.glass,
.glass-panel {
  background-color: rgba(255, 255, 255, 0.72);
  backdrop-filter: blur(20px) saturate(150%);
  -webkit-backdrop-filter: blur(20px) saturate(150%);
  border: 1px solid rgba(255, 255, 255, 0.6);
  border-radius: 1rem;
  box-shadow: 0 20px 60px -20px rgba(11, 42, 91, 0.25);
}
```
- **Fallback**: Solid `rgba(255, 255, 255, 0.96)` under `@supports not (backdrop-filter: blur(1px))` and under `prefers-reduced-transparency: reduce`.
- **Backdrop Overlay**: `bg-[#071A3D]/30 backdrop-blur-xs` or `bg-[#071A3D]/35`.
- **Applied to**:
  - `AdminDrawer`: Slide-in quick preview panel for orders and products.
  - `ConfirmDialog`: Destructive confirmation dialog with item name highlighted and red confirm button.
  - `AdminTopbar` Popovers: Notifications panel and Profile dropdown menu.
  - Chart Tooltips: Interactive hover card on revenue points.
- **Accessibility & Motion**:
  - `Escape` key closes drawers, dialogs, and popovers.
  - Body scroll lock during drawer/modal display.
  - Smooth 150-200ms ease-out entrance, respecting `prefers-reduced-motion`.

### 13.4 Shell & Navigation Structure
- **Desktop Sidebar (`AdminSidebar`)**:
  - Width: 264px (`w-[264px]`), collapsible to 76px (`w-[76px]`).
  - Collapse state persisted in `localStorage` inside `try { ... } catch {}`.
  - Translucent background: `bg-white/80 backdrop-blur-md border-r border-[#E8ECF3]`.
  - **Group 1 ("Menu principal")**: Vue d'ensemble (`/admin`), Commandes (`/admin/orders` - collapsible with sub-items and real red pill pending count), Produits (`/admin/products` - Tous les produits, Ajouter un produit), Catégories (`/admin/categories`), Stock (`/admin/inventory`), Clients (`/admin/customers`), Marketing (`/admin/coupons`).
  - **Group 2 ("Boutique en ligne")**: Vitrine (`/admin/storefront`), Voir la boutique (`/` - external link with ↗).
  - **Group 3 ("Système")**: Paramètres (`/admin/settings/store`).
  - **Bottom Profile Card**: Shows initials avatar, administrator role, and Déconnexion action.
- **Topbar (`AdminTopbar`)**:
  - Translucent background: `bg-white/80 backdrop-blur-md border-b border-[#E8ECF3]`, height 64px (`h-16`).
  - **Dashboard Header**: Greeting ("Bonjour, {prénom}") + subtitle + French date pill (e.g. "Vendredi 20 nov. 2026").
  - **Other Pages**: Dynamic section title + descriptive subtitle.
  - **Search Pill**: Centered input with `⌘K` / `Ctrl+K` keyboard shortcut that focuses the search field.
  - **Notification Bell**: Shows unread count badge in red `#DC2626` ONLY when real pending orders or low stock alerts exist.
  - **Glass Profile Menu**: Click opens glass card with user identity, store settings, storefront link, and logout.

### 13.5 Component Primitives Inventory
1. **`StatCard`**:
   - Soft surface `#F6F8FC`, border `#E8ECF3`, rounded-2xl, soft shadow.
   - Icon inside circular white badge (`w-11 h-11 rounded-full bg-white border border-[#E8ECF3] text-[#0B2A5B] shadow-2xs`).
   - Large metric value: 32–40px (`text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900`).
   - Muted label: 12–13px (`text-xs sm:text-[13px] text-slate-500 font-medium`).
   - Delta pill vs previous period ONLY if computable (`+12.4% vs mois dernier` with `TrendingUp`/`TrendingDown` in emerald/rose). If comparison is undefined, delta pill is omitted cleanly.
   - Hover lift: `hover:-translate-y-0.5 hover:shadow-sm transition-all duration-200`.
2. **`DataTable`**:
   - Sticky header with `#F6F8FC` surface and `#E8ECF3` border.
   - Row hover: `hover:bg-[#EEF3FB]/50`.
   - Checkbox column for batch selection.
   - Row click handler for opening quick drawer previews.
   - **Responsive Transformation**: Below 768px (`<md`), table automatically transforms into a clean stacked cards layout so columns never compress or overflow awkwardly.
   - Filter tabs with count badges and active pill in navy `#0B2A5B`.
   - Action CTA in red `#DC2626`.
3. **`AdminDrawer`**:
   - Slide-in drawer from right side (`max-w-md sm:max-w-lg`).
   - Glass header and footer with backdrop overlay.
   - Integrated with recent orders and orders table for instant read-only inspection without page navigation.
4. **`RevenueAreaChart`**:
   - Navy line `#0B2A5B` with subtle navy-to-transparent SVG area gradient fill.
   - Y-axis ticks formatted in Moroccan Dirhams (`formatPrice`).
   - Range control toggle (6 derniers mois / Tout) displayed only when multiple periods exist.
   - Interactive mouse hover guide line and floating glass tooltip.
5. **`OrdersStatusDonut`**:
   - Multi-segment SVG donut ring with semantic status colors (Delivered, In Progress, Pending, Cancelled).
   - Centered total order count.
   - 2-column legend grid with counts and percentages.
6. **`ConfirmDialog`**:
   - Glass popup with destructive action in red `#DC2626` and target item name highlighted.
   - Keyboard `Escape` support and focus trap.
7. **`PageHeader`**, **`SegmentedControl`**, **`Toolbar`**, **`FormSection`**:
   - Standardized reusable building blocks for all admin sub-pages.




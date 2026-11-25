import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Layers,
  Boxes,
  Users,
  Tag,
  Palette,
  Settings,
  LucideIcon,
} from "lucide-react"

export interface AdminNavItem {
  title: string
  href: string
  badge?: string | number
  badgeColor?: string
}

export interface AdminNavGroup {
  id: string
  title: string
  icon: LucideIcon
  items: AdminNavItem[]
}

export const ADMIN_NAVIGATION: AdminNavGroup[] = [
  {
    id: "main",
    title: "Principal",
    icon: LayoutDashboard,
    items: [
      { title: "Tableau de bord", href: "/admin" },
    ],
  },
  {
    id: "orders",
    title: "Commandes",
    icon: ShoppingCart,
    items: [
      { title: "Toutes les commandes", href: "/admin/orders" },
      { title: "En attente", href: "/admin/orders?status=pending", badge: "3", badgeColor: "bg-amber-100 text-amber-800" },
      { title: "Confirmées", href: "/admin/orders?status=confirmed" },
      { title: "En préparation", href: "/admin/orders?status=processing" },
      { title: "Expédiées", href: "/admin/orders?status=shipped" },
      { title: "Livrées", href: "/admin/orders?status=delivered" },
      { title: "Annulées", href: "/admin/orders?status=cancelled" },
    ],
  },
  {
    id: "products",
    title: "Produits",
    icon: Package,
    items: [
      { title: "Tous les produits", href: "/admin/products" },
      { title: "Ajouter un produit", href: "/admin/products/new" },
    ],
  },
  {
    id: "categories",
    title: "Catégories",
    icon: Layers,
    items: [
      { title: "Toutes les catégories", href: "/admin/categories" },
      { title: "Ajouter une catégorie", href: "/admin/categories/new" },
      { title: "Sous-catégories", href: "/admin/categories?tab=subcategories" },
      { title: "Marques partenaires", href: "/admin/brands" },
    ],
  },
  {
    id: "inventory",
    title: "Stock & Inventaire",
    icon: Boxes,
    items: [
      { title: "Aperçu du stock", href: "/admin/inventory" },
      { title: "Stock faible", href: "/admin/inventory/low-stock", badge: "4", badgeColor: "bg-red-100 text-red-700" },
      { title: "Historique des mouvements", href: "/admin/inventory/history" },
    ],
  },
  {
    id: "customers",
    title: "Clients",
    icon: Users,
    items: [
      { title: "Tous les clients", href: "/admin/customers" },
    ],
  },
  {
    id: "marketing",
    title: "Marketing",
    icon: Tag,
    items: [
      { title: "Codes promo", href: "/admin/coupons" },
      { title: "Avis clients", href: "/admin/reviews", badge: "2", badgeColor: "bg-blue-100 text-blue-700" },
    ],
  },
  {
    id: "storefront",
    title: "Vitrine",
    icon: Palette,
    items: [
      { title: "Vue d'ensemble", href: "/admin/storefront" },
      { title: "Carrousel & Slides Hero", href: "/admin/storefront/hero-slides" },
      { title: "Pavés promotionnels (2 tuiles)", href: "/admin/storefront/promo-tiles" },
      { title: "Rayons en vitrine", href: "/admin/storefront/featured-categories" },
      { title: "Produits en vedette", href: "/admin/storefront/featured-products" },
      { title: "Marques partenaires", href: "/admin/storefront/brands" },
      { title: "Bandeau Avantages & Services", href: "/admin/storefront/benefits" },
      { title: "Bannière Liste WhatsApp", href: "/admin/storefront/whatsapp-banner" },
      { title: "FAQ (Questions fréquentes)", href: "/admin/faq" },
      { title: "Pages & Contenu légal", href: "/admin/pages" },
      { title: "Pied de page (Footer)", href: "/admin/storefront/footer" },
    ],
  },
  {
    id: "settings",
    title: "Paramètres",
    icon: Settings,
    items: [
      { title: "Boutique", href: "/admin/settings/store" },
      { title: "Apparence & Couleurs", href: "/admin/settings/appearance" },
      { title: "Livraison & Retours", href: "/admin/settings/delivery" },
      { title: "Commandes", href: "/admin/settings/orders" },
      { title: "Réseaux sociaux", href: "/admin/settings/social" },
      { title: "Diagnostic système", href: "/admin/settings/system" },
    ],
  },
]

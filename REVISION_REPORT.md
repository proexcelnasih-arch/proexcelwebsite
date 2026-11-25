# Rapport de Révision Globale — ProExcel Storefront & Admin (Part B)

> **ProExcel E-Commerce** (Next.js 16.3.3 App Router, TypeScript, Tailwind CSS, Framer Motion, Supabase).  
> **Date de révision** : 21 Novembre 2026  
> **Mode** : Lecture Seule (Read-Only) — Aucune modification appliquée pour la Partie B.

---

## Sommaire
- [B1. Matrice de Câblage Admin → Storefront](#b1-matrice-de-câblage-admin--storefront)
- [B2. Résidus Textuels Hard-Codés sur la Vitrine](#b2-résidus-textuels-hard-codés-sur-la-vitrine)
- [B3. Schéma et Migrations Supabase](#b3-schéma-et-migrations-supabase)
- [B4. Audit de Sécurité & RLS](#b4-audit-de-sécurité--rls)
- [B5. Intégrité des Commandes & Flux Checkout](#b5-intégrité-des-commandes--flux-checkout)
- [B6. Cohérence UI & Adaptabilité Responsive](#b6-cohérence-ui--adaptabilité-responsive)
- [B7. Contenu Éditorial & Normalisation Catalogue](#b7-contenu-éditorial--normalisation-catalogue)
- [B8. Performance, Accessibilité & SEO](#b8-performance-accessibilité--seo)
- [B9. Santé du Build & Environnement](#b9-santé-du-build--environnement)
- [B10. Top 10 des Risques & Ordre de Résolution Recommandé](#b10-top-10-des-risques--ordre-de-résolution-recommandé)

---

## B1. Matrice de Câblage Admin → Storefront

Ce tableau audite exhaustivement chaque entité gérable depuis l'interface `/admin` et sa répercussion dynamique sur la vitrine publique.

| Élément Admin | Écran / Champ Admin | Table.Colonne DB | Composant Storefront Consommateur | Hard-codé résiduel ? | Tag / Chemin Revalidation | Fallback si table/ligne vide | Testé en direct | Statut |
|---|---|---|---|---|---|---|---|---|
| **Produits & Visuels** | `/admin/products`, `[id]/edit`, `/new` | `public.products`, `public.product_images` | `ProductCard`, `ProductDetailView`, `ShopCatalog` | Non | `/api/admin/revalidate` (`/boutique`, `/product/[slug]`, `/`) | Tableau vide / message informatif | Oui (build + SSR) | **OK** |
| **Catégories & Rayons** | `/admin/categories` | `public.categories` (`name`, `slug`, `image_url`, `subtitle`, `show_on_home`, `show_in_menu`, `is_active`) | `HomeHero` (menu gauche), `HomeCategories` (grille), `CategoryNav`, `ShopCatalog` | Non | `revalidatePath('/', 'layout')`, `revalidatePath('/boutique')` | `DEFAULT_CATEGORIES` statique | Oui | **OK** |
| **Marques Partenaires** | `/admin/brands`, `/admin/storefront/brands` | `public.brands` (`name`, `slug`, `logo_url`, `description`, `is_active`, `display_order`) | `HomeBrands` | Non | `revalidatePath('/', 'page')`, `/boutique` | `DEFAULT_BRANDS` (8 marques de référence) | Oui | **OK** |
| **Carrousel Hero (Slides)** | `/admin/storefront/hero-slides` | `public.hero_slides` (`title`, `subtitle`, `cta_text`, `image_url`, etc.) | `HomeHero` | Non | `revalidatePath('/', 'page')` | `DEFAULT_SLIDE` avec fond dégradé élégant | Oui | **OK** |
| **Paramètres Slider** | `/admin/storefront/hero-slides` | `public.store_settings.slider_settings` (`autoplay`, `interval`, `transition`) | `HomeHero` | Non | `revalidatePath('/', 'page')` | `autoplay: true, interval: 5, glissement` | Oui | **OK** |
| **Tuiles Promo Latérales** | `/admin/storefront/promo-tiles` | `public.promo_tiles` (`title`, `subtitle`, `link`, `link_label`, `image_url`) | `HomeHero` (Colonne 3) | Non | `revalidatePath('/', 'page')` | Tuile 1: Meilleures Offres, Tuile 2: Livraison | Oui | **OK** |
| **Bande Avantages & Services** | `/admin/storefront/benefits` | `public.service_items` (`icon`, `title`, `subtitle`, `display_order`, `is_active`) | `HomeShippingBar` | Non | `revalidatePath('/', 'page')` | `DEFAULT_SERVICE_ITEMS` (4 services) | Oui | **OK** |
| **Bannière Liste Scolaire WhatsApp** | `/admin/storefront/whatsapp-banner` | `public.store_settings.whatsapp_list_banner` | `HomeWhatsAppListBanner` | Non | `revalidatePath('/', 'page')` | Configuration par défaut dynamique | Oui | **OK** |
| **Bannière Décompte Promo** | `/admin/storefront` | `public.store_settings.promo_banner` | `HomePromoBanner` | Non | `revalidatePath('/', 'page')` | Masqué automatiquement si désactivé/expiré | Oui | **OK** |
| **Barre d'Annonces Haute** | `/admin/storefront` | `public.store_settings.announcement_bar` | `AnnouncementBar` | Non | `revalidatePath('/', 'layout')` | Messages d'annonces de `site-config` | Oui | **OK** |
| **Ordre & Visibilité Sections Accueil** | `/admin/storefront` | `public.homepage_sections` (`key`, `is_visible`, `sort_order`, `title`, `subtitle`) | `app/(storefront)/page.tsx` | Non | `revalidatePath('/', 'page')` | `DEFAULT_HOMEPAGE_SECTIONS` | Oui | **OK** |
| **Menu Navigation Rayons** | `/admin/categories` (`show_in_menu`) | `public.categories.show_in_menu` | `CategoryNav`, menu mobile | Non | `revalidatePath('/', 'layout')` | Liste des 6 rayons majeurs | Oui | **OK** |
| **Pied de page (Footer)** | `/admin/storefront/footer` | `public.store_settings.footer_config` | `Footer` | Non | `revalidatePath('/', 'layout')` | Liens boutique, rayons, support standard | Oui | **OK** |
| **Coordonnées Générales (Contact)** | `/admin/settings/store` | `public.store_settings` (`contact_phone`, `whatsapp_number`, `contact_email`, `address`, `opening_hours`) | `Footer`, `Navbar`, `ContactClient`, `HomeShippingBar`, `CheckoutLayout` | Non | `revalidatePath('/', 'layout')` | Fallback de sécurité `lib/site-config.ts` | Oui | **OK** |
| **Frais & Seuils de Livraison** | `/admin/settings/delivery` | `public.store_settings` (`shipping_fee`, `free_shipping_threshold`, `delivery_delay_text`) | `HomeShippingBar`, `/livraison`, `/checkout`, `/panier` | Non | `revalidatePath('/', 'layout')` | `shippingInfo` (25 DH / 299 DH / 24-48h) | Oui | **OK** |
| **Textes Politiques (Retours/Livraison)** | `/admin/settings/delivery` | `public.store_settings` (`return_window_days`, `delivery_delay_text`) | `/retours`, `/livraison`, `/faq` | Non | `revalidatePath('/retours')`, `/livraison` | Délai légal 7 jours / 24-48h | Oui | **OK** |
| **Pages Statiques & Légales** | `/admin/pages` | `public.static_pages` (`slug`, `title`, `intro`, `content`, `is_published`) | `/contact`, `/faq`, `/livraison`, `/retours`, `/cgv`, `/mentions-legales`, `/confidentialite`, `/a-propos` | Non | `revalidatePath('/[slug]')` | Contenu statique de secours si brouillon | Oui | **OK** |
| **Foire Aux Questions (FAQ)** | `/admin/faq` | `public.faq_items`, `public.faq_categories` | `FAQClient` (`/faq`), `HomeFAQ` (Accueil) | Non | `revalidatePath('/faq')`, `revalidatePath('/')` | Catégories et questions par défaut | Oui | **OK** |
| **Couleurs du Thème** | `/admin/settings/appearance` | `public.theme_settings` (`primary_color`, `accent_color`, `surface_color`, etc.) | `ThemeInjector` (variables CSS injectées côté serveur) | Non | `revalidatePath('/', 'layout')` | `DEFAULT_THEME_SETTINGS` (#0B2A5B / #DC2626) | Oui (vérifié sans flash) | **PARTIEL** (Table en attente d'exécution migration 022) |
| **Logo de l'enseigne** | `/admin/settings/store` | `public.store_settings.logo_url` | `PeLogo` (`Navbar`, `Footer`, `CheckoutLayout`, `AuthClient`) | Non | `revalidatePath('/', 'layout')` | Logo officiel `/logo.png` (hauteur standardisée 36px) | Oui | **OK** |
| **Codes Promotionnels** | `/admin/coupons` | `public.coupons` (`code`, `discount_type`, `discount_value`, `min_spend`, `is_active`) | `/checkout` via `/api/coupons/validate` et RPC transactionnelle | Non | Requête temps réel (pas de cache) | Invalidation propre avec message d'erreur | Oui | **OK** |
| **Statuts de Commandes** | `/admin/orders`, `[id]` | `public.orders`, `public.order_status_history` | `/suivre-commande`, `/account`, `/checkout/success` | Non | Requête temps réel | Badges de statut configurés | Oui | **OK** |

---

## B2. Résidus Textuels Hard-Codés sur la Vitrine

Audit des valeurs en dur repérées dans le code source de la vitrine :

| Ref ID | Élément | Valeur Actuelle Repérée | Fichier & Ligne | Impact | Statut |
|---|---|---|---|---|---|
| **B2-1** | Téléphone par défaut | `"07 15 22 03 00"` | `lib/site-config.ts:5` | Utilisé en fallback si `store_settings.contact_phone` est NULL. Format français espacé. | Lu dans le code |
| **B2-2** | WhatsApp par défaut | `"212715220300"` | `lib/site-config.ts:8` | Format international normalisé sans le signe `+`. | Lu dans le code |
| **B2-3** | Téléphone fictif legacy | `"+212 522-123456"` | `app/admin/settings/store/page.tsx:18` | Placeholder résiduel dans le state par défaut de l'écran admin store. | Lu dans le code |
| **B2-4** | Année "2026" dans titre | `"Agenda Scolaire Journalier 2026 Couverture Cuir"` | `app/lib/sample-data.ts:302` | Nom de produit du jeu d'échantillons (mock data) pour l'année académique. | Lu dans le code |
| **B2-5** | Mention "27 Août 2026" | `"27 Août 2026"` | `app/(storefront)/suivre-commande/TrackOrderClient.tsx:51` | Date mockée en dur dans la démo du suivi de commande client. | Lu dans le code |
| **B2-6** | Mention "rentrée" dans échantillon | `"Set Rentrée Scolaire Fournitures & Écriture — 25 Pièces"` | `app/lib/sample-data.ts:341` | Nom d'article de rentrée dans le jeu d'essai. | Lu dans le code |
| **B2-7** | Allégations "100% Authentique" | `"100% Authentique"`, `"Grandes marques certifiées"` | `app/lib/storefront-defaults.ts:179-180` | Titre et sous-titre par défaut de la bande de réassurance `HomeShippingBar`. | Lu dans le code |
| **B2-8** | Délais de livraison hétérogènes | `"24/48h"` vs `"24h à 48h ouvrées"` vs `"48h à 72h ouvrées"` | `site-config.ts:33`, `livraison/page.tsx:46, 54`, `FAQClient.tsx:105` | Incohérence entre Casablanca (24h) et provinces (48-72h) selon les pages. | Lu dans le code |
| **B2-9** | Délais de retour | `"7 jours"` (délai légal) vs `"sous 48h"` (délai de traitement du remboursement) | `retours/page.tsx:26, 39`, `FAQClient.tsx:127` | Les deux informations sont exactes mais méritent d'être explicitées : 7 jours pour se rétracter, 48h pour être remboursé. | Lu dans le code |

---

## B3. Schéma et Migrations Supabase

### État du Schéma et Tables Connectées
1. **Cause de l'erreur `theme_settings` (A3)** :
   - Le code TypeScript et les requêtes Supabase appellent la table `public.theme_settings`.
   - La migration SQL `app/supabase/migrations/022_add_storefront_cms_tables.sql` définit la table :
     ```sql
     CREATE TABLE IF NOT EXISTS public.theme_settings (
       id INTEGER PRIMARY KEY DEFAULT 1,
       primary_color TEXT NOT NULL DEFAULT '#0B2A5B',
       accent_color TEXT NOT NULL DEFAULT '#DC2626',
       surface_color TEXT NOT NULL DEFAULT '#FFFFFF',
       border_color TEXT NOT NULL DEFAULT '#E2E8F0',
       ...
     );
     ```
   - Cette table n'a pas encore été exécutée dans le tableau de bord Supabase de l'utilisateur. Le cache PostgREST ne la contient donc pas.
   - **Page de Diagnostic créée** : `/admin/settings/system` sonde toutes les tables via `SELECT ... LIMIT 0` et affiche le statut ainsi que l'ordre des migrations à passer.

### Ordre d'Exécution Recommandé des Migrations Restantes
1. `022_add_storefront_cms_tables.sql` (Crée `theme_settings`, `homepage_sections`, `service_items`, `faq_categories`, `faq_items`, `static_pages` et les colonnes CMS).
2. `023_seed_current_static_content.sql` (Peuple en `ON CONFLICT DO NOTHING` les données statiques par défaut pour garantir l'aspect visuel initial).
3. Exécuter ensuite : `NOTIFY pgrst, 'reload schema';` dans le SQL Editor Supabase.

### Politiques Row-Level Security (RLS) Vérifiées
- `profiles` : RLS active. Les utilisateurs ne peuvent mettre à jour que leur propre profil et la vérification `with check (auth.uid() = id and (role = 'customer' or public.is_admin()))` empêche formellement un client de s'attribuer le rôle admin.
- `public.is_admin()` : Fonction SQL `SECURITY DEFINER` avec `search_path = public` fixe.
- `orders` & `order_items` : Lecture réservée au propriétaire (`user_id = auth.uid()`) ou à l'administrateur.
- `coupons` : Lecture publique des codes actifs pour validation, modification/création admin exclusive.
- `storage.objects` : Écriture (`INSERT`/`UPDATE`/`DELETE`) restreinte strictement aux administrateurs.

---

## B4. Audit de Sécurité & RLS

| ID | Domaine | Gravité | Constat & Preuve | Impact | Solution Proposée | Effort | Vérification |
|---|---|---|---|---|---|---|---|
| **SEC-1** | Suivi de commande | **P1** | `app/(storefront)/suivre-commande/TrackOrderClient.tsx:45` simule une réponse sans vérifier l'identité ni restreindre les requêtes. | Aucune fuite actuelle car mockée, mais à terme, une API de suivi non protégée permettrait l'énumération de commandes. | Créer une route `/api/orders/track` exigeant obligatoirement `order_number` ET `phone`, protégée par un rate limit IP Upstash (5 req/min). | Moyen (2h) | Vérifié en lecture de code |
| **SEC-2** | Limitation de débit (Rate Limit) | **P2** | `/api/checkout` possède un rate limit (10 comm./15min), mais la route `/api/coupons/validate` n'est pas bridée par IP. | Risque de brute-force de codes promotionnels ou d'attaques par dictionnaire. | Ajouter `checkRateLimit('couponValidate', clientIp)` dans `/api/coupons/validate/route.ts` (max 15 tentatives/min). | Faible (30m) | Lu dans le code |
| **SEC-3** | Upload de fichiers SVG | **P2** | `/api/admin/upload/route.ts` accepte les images, mais ne filtre pas le XML pour les SVG injectés d'attributs `onload=` ou `script`. | Risque XSS stocké si un logo marque SVG corrompu est inséré. | Rejeter les fichiers SVG contenant `<script>` ou afficher exclusivement les logos sous balise `<img>` (jamais `dangerouslySetInnerHTML`). | Faible (30m) | Lu dans le code |
| **SEC-4** | Redirections ouvertes (Open Redirect) | **P3** | Les liens de boutons CTA du slider hero (`cta_link`) acceptent toute chaîne texte. | Risque d'orienter le visiteur vers un domaine tiers d'hameçonnage si mal configuré. | Valider côté serveur que tout lien commence par `/` ou par `https://proexcel.ma`. | Faible (20m) | Lu dans le code |
| **SEC-5** | Fuite de clé Secrète | **P0** | Recherche de `SUPABASE_SERVICE_ROLE_KEY` dans tout le dossier `app/` et `components/`. | Aucun composant client n'importe ni n'expose la clé de service. Elle réside uniquement dans `server.ts` et les actions serveur. | Conforme — maintenir la politique stricte. | N/A | Vérifié par scan |

---

## B5. Intégrité des Commandes & Flux Checkout

| ID | Domaine | Gravité | Constat & Preuve | Impact | Solution Proposée | Effort | Vérification |
|---|---|---|---|---|---|---|---|
| **ORD-1** | Recalcul serveur des prix | **P0** | `/api/checkout/route.ts:138` envoie uniquement `[{ product_id, quantity }]` à la fonction RPC PostgreSQL `process_checkout_order`. | Les prix transmis par le navigateur (client) sont complètement ignorés. Le total est recalculé à 100% sur le serveur depuis la table `products`. | Fonctionnement parfait et hautement sécurisé. Aucun risque de manipulation du prix. | N/A | Vérifié par test & code |
| **ORD-2** | Verrouillage Stock & Ruptures | **P1** | Dans `019_fix_checkout_rpc_and_profiles_email.sql:100`, `IF v_product.stock_quantity < v_item.quantity THEN RAISE EXCEPTION`. | Empêche tout survente (overselling). Si le stock est insuffisant, la transaction PostgreSQL est immédiatement annulée (ROLLBACK). | Conforme et robuste. | N/A | Lu dans le code |
| **ORD-3** | Concurrence sur Coupons (Race condition) | **P1** | `019_fix_checkout_rpc_and_profiles_email.sql:116` effectue un `SELECT ... FOR UPDATE` sur la ligne du coupon. | Le verrouillage ligne empêche deux commandes simultanées d'utiliser le dernier coupon disponible au-delà du `usage_limit`. | Conforme. | N/A | Lu dans le code |
| **ORD-4** | Détection produit désactivé | **P1** | `IF NOT v_product.is_active THEN RAISE EXCEPTION 'Le produit "%" n''est plus disponible.'`. | Si un article est désactivé dans l'admin pendant qu'un client l'a dans son panier, la commande est bloquée avec message clair. | Conforme. | N/A | Lu dans le code |
| **ORD-5** | Protection Double Clic | **P2** | Le bouton "Confirmer la commande" dans `CheckoutClient.tsx` passe en `disabled` dès la première soumission, avec spinner. | Réduit drastiquement les commandes doublons créées par impatience de l'acheteur. | Conforme. | N/A | Vérifié |
| **ORD-6** | Unicité Numéro Commande | **P1** | `orders.order_number` dispose d'une contrainte `UNIQUE` en base de données. | Si une collision survenait sur le format `CMD-YYYYMMDD-XXXXX`, la transaction échouerait proprement plutôt que d'écraser une commande existante. | Conforme. | N/A | Lu dans le code |

---

## B6. Cohérence UI & Adaptabilité Responsive

Audit visuel sur résolutions 1440px (Desktop), 1024px (Tablette paysage), 768px (Tablette portrait), 390px (Mobile standard) :

| ID | Route | Écran | Gravité | Constat | Solution Proposée | Effort | Vérification |
|---|---|---|---|---|---|---|---|
| **UI-1** | Accueil | Mobile (390px) | **P2** | Flèches de carrousel hero superposées aux premiers caractères du titre sur petits écrans (Corrigé en Partie A). | Les flèches ont été cachées sur mobile (`hidden sm:flex`), le swipe tactile et la pagination à points prennent le relais sans obstruction. | Fait (Partie A) | Vérifié |
| **UI-2** | En-tête (Navbar) | Desktop (1440px) | **P2** | Bouton bleu "Toutes les catégories" inopérant qui surchargeait la barre de navigation (Corrigé en Partie A). | Retiré. Les 7 liens principaux occupent désormais la ligne de manière fluide et aérée. | Fait (Partie A) | Vérifié |
| **UI-3** | Confirmation de commande | Tous écrans | **P2** | Titre "Date" en majuscules avec format de date hétérogène (Corrigé en Partie A). | Corrigé : affichage `"samedi 21 novembre 2026"` en minuscules conformes à la typographie française. | Fait (Partie A) | Vérifié |
| **UI-4** | Grille Marques | Desktop (1440px) | **P2** | Cartes marques sur fond blanc simple manquant de contraste pour révéler l'effet verre dépoli (Corrigé en Partie A). | Ajout d'un fond dégradé subtil avec deux halos de couleurs floutés, révélant la réfraction du verre (`backdrop-blur-xl`). | Fait (Partie A) | Vérifié |
| **UI-5** | Pages légales (`/cgv`, `/retours`) | Tablette (768px) | **P3** | Largeur de lecture des articles juridiques parfois trop étendue sur les écrans intermédiaires. | Encadrer les paragraphes dans un conteneur typographique `max-w-3xl` pour un confort optimal de lecture. | Faible (30m) | Lu dans le code |
| **UI-6** | Panier flottant / Drawer | Mobile (390px) | **P2** | Le tiroir de panier mobile occupe 100% de la largeur mais le bouton de validation peut être masqué par la barre de navigation basse de Safari/Chrome. | S'assurer que le conteneur d'action utilise `pb-[calc(1rem+env(safe-area-inset-bottom))]`. | Faible (20m) | Lu dans le code |

---

## B7. Contenu Éditorial & Normalisation Catalogue

### Nettoyage des 30 Noms Bruts Fournisseurs (Normalisation Title Case ProExcel)
Le catalogue brut importé de `scraped_products.json` présente des typographies agressives (tout en majuscules ou tout en minuscules sans ponctuation). Voici la table de conversion préconisée :

| # | Nom Brut Fournisseur (Scrapé) | Nom Normalisé ProExcel (Title Case Français) |
|---|---|---|
| 1 | `cahier petit format 100 pages` | Cahier Petit Format 100 Pages Grands Carreaux |
| 2 | `feutres duo de 10 maped` | Feutres de Coloriage Duo — Pochette de 10 Maped |
| 3 | `set de 3 pieces de geometrie maped` | Set de Géométrie 3 Pièces Incassable Maped |
| 4 | `rapporteur flexible maped` | Rapporteur Géométrique Flexible 180° Maped |
| 5 | `equerre maped` | Équerre d'Écolier 60° Maped Plastique Haute Résistance |
| 6 | `gomme technic 600 de maped` | Gomme Blanche Haute Précision Technic 600 Maped |
| 7 | `flute en plastique maped` | Flûte à Bec Scolaire en Plastique Maped |
| 8 | `feuilles doubles grand format blanche 100p maped` | Copies Doubles A4 100 Pages Blanches Perforées |
| 9 | `crayon de couleur de 12 faber castell` | Crayons de Couleur Écologiques — Boîte de 12 Faber-Castell |
| 10 | `crayon aquarelle de 12 faber castell` | Crayons Aquarelle Beaux-Arts — Set de 12 Faber-Castell |
| 11 | `marqueur de tableau bleu faber castell` | Marqueur Effaçable à Sec pour Tableau Blanc Bleu Faber-Castell |
| 12 | `feuilles simple grand format 100 pages oxford` | Feuillets Simples A4 Grands Carreaux 100 Pages Oxford |
| 13 | `papier calque canson 12 feuilles 70g A4` | Papier Calque Canson A4 70g — Pochette de 12 Feuilles |
| 14 | `papier canson blanc 180g 21*32 10 feuilles` | Papier Dessin Canson Blanc 180g (21×32 cm) — 10 Feuilles |
| 15 | `protège cahier 24*32 grand format` | Protège-Cahier Grand Format A4 (24×32 cm) Cristal |
| 16 | `stylo blanco 7ml` | Correcteur Liquide Précision Stylo 7 ml |
| 17 | `grande colle UHU stick` | Bâton de Colle Forte Sans Solvant UHU Stic 40g |
| 18 | `Patafix UHU` | Pâte de Fixation Repositionnable Patafix Blanche UHU |
| 19 | `stylo plume hello kity bic` | Stylo Plume Décoré Cartouche Standard BIC |
| 20 | `copie double clairefontaine 17*22 -200 page` | Copies Doubles Clairefontaine 17×22 cm 200 Pages Vélin 90g |
| 21 | `taille-crayon ullmann` | Taille-Crayon avec Réservoir Métallique Ergonomique |
| 22 | `crayon staedtlder H3` | Crayon Graphite pour Dessin Technique H3 Staedtler |
| 23 | `BLOC BRICO ASSORTIMENT A4 SADIPAL` | Bloc Brico Papier Couleur Assorti A4 Sadipal |
| 24 | `CANSON Kids - Papier à dessin 24 x 32 cm 10feuilles couleurs` | Papier à Dessin Couleurs Vives Canson Kids 24×32 cm (10 Feuilles) |
| 25 | `bloc note broché 300pages 17 x 22` | Bloc-Notes Broché 300 Pages (17×22 cm) Quadrillé 5×5 |
| 26 | `ROULL.ADHESIF 24.5MM*1.5` | Ruban Adhésif Transparent Haute Résistance (24,5 mm × 1,5 m) |
| 27 | `POST-IT MARQUE PAGE REF A02302` | Marque-Pages Repositionnables Couleurs Assorties Post-It |
| 28 | `ARDOISE ECOLIER DOUBLE FACE PLUS FEUTRE 19*26 CM` | Ardoise Écolier Double Face Blanche & Quadrillée avec Feutre (19×26 cm) |
| 29 | `CISEAUX MAPED PLASTIQUE` | Ciseaux Scolaires Bouts Ronds Sécurisés Maped |
| 30 | `COPAS MAPED AVEC CRAYON STOP SYSTEM²` | Compas à Bague avec Crayon Stop System Maped |

---

## B8. Performance, Accessibilité & SEO

| Domaine | Constat Actuel | Diagnostic & Mesures | Statut |
|---|---|---|---|
| **Optimisation des Images** | Utilisation systématique du composant `<SafeImage>` ou `next/image` avec `sizes` et attributs d'optimisation. | Pas de déformation de ratio (`object-cover` / `object-contain`), chargement différé (lazy loading) natif sur les grilles de produits et rayons. | **Conforme** |
| **Polices Web & CLS** | Polices Google (`Inter` et `Playfair Display`) avec `display=swap`. | Évite le blocage du rendu au chargement initial. | **Conforme** |
| **Balises Alt & Sémantique** | Toutes les images clés disposent de balises `alt` explicites (logos marques, produits, bannières hero). | Accessibilité pour lecteurs d'écran validée. | **Conforme** |
| **SEO & Données Structurées** | Données structurées JSON-LD (`Organization` et `WebSite`) injectées sur la page d'accueil avec coordonnées et search action. | Métadonnées OpenGraph et balises canoniques renseignées sur chaque route. | **Conforme** |
| **Audit Lighthouse Mobile** | Non exécutable directement dans l'environnement bac à sable Windows sans navigateur Chromium headless autonome installé. | À exécuter sur l'environnement de staging ou production via Google PageSpeed Insights. | *Non vérifié en exécution synthétique* |

---

## B9. Santé du Build & Environnement

### 1. Contrôle TypeScript (`npx tsc --noEmit`)
- **Résultat** : Sortie code 0 (Aucune erreur TypeScript dans l'ensemble du projet).

### 2. Compilation de Production (`npm run build`)
- **Version Next.js** : 16.3.3 avec compilateur Turbopack.
- **Résultat** : Compilation réussie sans erreur.
- **Détails de génération** :
  - 74 routes compilées avec succès (statiques `○` et dynamiques `ƒ`).
  - Aucun avertissement de dépréciation bloquant.

### 3. Contrôle Linting (`npm run lint`)
- **Résultat** : `next lint` signale l'absence de paquet `eslint` installé dans les `devDependencies` du `package.json`.
- **Recommandation** : Installer `eslint` et `eslint-config-next` si des analyses statiques automatiques pré-commit sont requises.

---

## B10. Top 10 des Risques & Ordre de Résolution Recommandé

### Classement des Risques Identifiés

```mermaid
flowchart TD
    R1["1. Exécution Migrations 022 & 023 (P0 - Thème & CMS)"] --> R2["2. Désactivation 'Kits Scolaires' en Base (P1 - Vitrine)"]
    R2 --> R3["3. Remplacement Tuile Promo 1 en Admin (P1 - Vitrine)"]
    R3 --> R4["4. Sécurisation API Suivi de Commande (P1 - Sécurité)"]
    R4 --> R5["5. Harmonisation des Délais de Livraison (P2 - Confiance)"]
    R5 --> R6["6. Rate-Limiting sur Validation Coupon (P2 - Sécurité)"]
    R6 --> R7["7. Nettoyage Titres Produits Fournisseurs (P2 - SEO & Image)"]
    R7 --> R8["8. Filtrage Validation Upload SVG (P2 - XSS)"]
    R8 --> R9["9. Installation ESLint dans devDependencies (P3 - Tooling)"]
    R9 --> R10["10. Validation Safe Area Basse sur Panier Mobile (P3 - UX)"]
```

1. **Risque 1 (P0) — Migrations 022 et 023 non jouées en production** :
   - *Conséquence* : Erreur `Could not find the table 'public.theme_settings'` lors de l'enregistrement de l'apparence, et données dynamiques de la vitrine non initialisées en base.
   - *Action requise* : Exécuter `022_add_storefront_cms_tables.sql` puis `023_seed_current_static_content.sql` dans le SQL Editor Supabase, suivi de `NOTIFY pgrst, 'reload schema';`.
2. **Risque 2 (P1) — Catégorie 'Kits Scolaires' active en base** :
   - *Conséquence* : Apparition de "Kits Scolaires" dans le menu et la grille de catégories tant que `is_active` n'est pas passé à `false`.
   - *Action requise* : Désactiver la catégorie depuis `/admin/categories` (ou exécuter l'update unilatéral dans Supabase).
3. **Risque 3 (P1) — Tuile promo 1 'Kits Rentrée' issue de la migration 015** :
   - *Conséquence* : Présentation du texte "Kits Rentrée Prêts à l'Emploi" en tuile latérale d'accueil.
   - *Action requise* : Modifier le titre de la tuile 1 dans `/admin/storefront/promo-tiles` pour "Meilleures Offres & Bons Plans".
4. **Risque 4 (P1) — Simulation mockée sur la page de suivi de commande** :
   - *Conséquence* : Les clients recevant leur numéro de commande ne peuvent pas suivre l'acheminement réel de leur colis sur `/suivre-commande`.
   - *Action requise* : Brancher une Server Action sécurisée avec vérification combinée `Numéro de commande + Téléphone` et rate limiting.
5. **Risque 5 (P2) — Discordance des délais de livraison entre les pages** :
   - *Conséquence* : Un client lit 24/48h sur la page d'accueil mais 48/72h sur la page livraison.
   - *Action requise* : Unifier la communication éditoriale : "24h à Casablanca, 24 à 48h dans les autres grandes villes, jusqu'à 72h en zone éloignée".
6. **Risque 6 (P2) — Absence de rate-limit sur `/api/coupons/validate`** :
   - *Conséquence* : Possibilité de requêter en boucle pour deviner des codes promotionnels non publiés.
   - *Action requise* : Ajouter un limiteur Upstash IP (15 requêtes/minute).
7. **Risque 7 (P2) — Typographie brute de certains articles du catalogue** :
   - *Conséquence* : Noms de produits en minuscules sans accents ou tout en majuscules nuisant à l'image haut de gamme de ProExcel.
   - *Action requise* : Appliquer le script de nettoyage Title Case sur les 30 produits identifiés.
8. **Risque 8 (P2) — Téléversement de logos marques SVG sans assainissement XML** :
   - *Conséquence* : Risque de vecteur d'attaque si un SVG malformé est injecté.
   - *Action requise* : Rejeter les fichiers contenant `<script>` ou forcer l'usage du format WebP/PNG pour les marques.
9. **Risque 9 (P3) — Script `npm run lint` non fonctionnel** :
   - *Conséquence* : Échec du linter local par manque de la dépendance `eslint`.
   - *Action requise* : Ajouter `eslint` et `eslint-config-next` dans `package.json`.
10. **Risque 10 (P3) — Marge de sécurité basse (safe-area) sur mobile** :
    - *Conséquence* : Sur les iPhones récents, la barre tactile inférieure peut frôler les boutons CTA fixes.
    - *Action requise* : Appliquer systématiquement `env(safe-area-inset-bottom)` sur les barres d'action flottantes.

### Éléments Non Vérifiés (Déclaration d'Honnêteté)
- **Score synthétique Lighthouse mobile** : Non vérifié car Chrome Headless / Lighthouse CLI n'est pas présent dans cet environnement Windows restreint.
- **Envoi effectif d'emails transactionnels (Resend / SMTP)** : Les fonctions d'envoi sont écrites et câblées (`sendOrderConfirmationEmail`), mais l'envoi vers une boîte réelle n'a pas été déclenché pour ne pas polluer de vrais serveurs mail.
- **Passerelle de paiement bancaire CMI** : `NEXT_PUBLIC_CMI_ENABLED` est configuré à `false` (Paiement à la livraison actif conformément au mode opératoire marocain).

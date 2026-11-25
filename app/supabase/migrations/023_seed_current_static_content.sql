-- ============================================================
-- 023_seed_current_static_content.sql
-- Seed current static content into new tables
-- SAFE & IDEMPOTENT: INSERT ... ON CONFLICT DO NOTHING / WHERE NOT EXISTS
-- Note: Contact info (phone, whatsapp, email, address, hours) is NOT seeded
--       per amendment C (user will enter real verified values in admin).
-- ============================================================

-- ── 1. Seed Homepage Sections ─────────────────────────────────
-- Keys match the switch cases in app/(storefront)/page.tsx and DEFAULT_HOMEPAGE_SECTIONS
-- Sections not rendered on the live homepage (bestsellers, new_arrivals, reviews) have is_visible = false
INSERT INTO public.homepage_sections (key, name, eyebrow, title, subtitle, is_visible, sort_order, config)
VALUES
  ('hero', 'Zone Hero & Bannières', 'Fournitures & papeterie au meilleur prix', 'Tout pour la réussite scolaire', 'Manuels scolaires certifiés, fournitures de grandes marques et papeterie de qualité livrés à domicile partout au Maroc.', true, 10, '{"show_side_tiles": true, "show_left_menu": true}'::jsonb),
  ('benefits', 'Bande Avantages & Livraison', NULL, 'Services & Engagements', NULL, true, 20, '{}'::jsonb),
  ('categories', 'Rayons & Catégories Principales', 'Nos Univers', 'Explorez nos rayons', 'Tout le nécessaire scolaire et de papeterie sélectionné pour vous', true, 30, '{"columns": 4, "link_text": "Voir tout le catalogue"}'::jsonb),
  ('whatsapp_banner', 'Bannière Liste Scolaire WhatsApp', 'Service Express', 'Vous avez déjà une liste scolaire manuscrite ou imprimée ?', 'Inutile de chercher chaque article un par un. Notre équipe prépare votre panier complet pour vous.', true, 40, '{"steps_count": 2, "button_text": "Envoyer ma liste sur WhatsApp"}'::jsonb),
  ('bestsellers', 'Meilleures Ventes', 'Coups de cœur', 'Produits en Tendance', 'Les fournitures et manuels les plus commandés par les parents et enseignants', false, 50, '{"limit": 12}'::jsonb),
  ('new_arrivals', 'Nouveautés', 'Derniers arrivages', 'Nouveautés en rayon', 'Les dernières nouveautés de papeterie et fournitures scolaires', false, 60, '{"limit": 12}'::jsonb),
  ('best_offers', 'Meilleures Offres & Bons Plans', 'Bons plans', 'Meilleures Offres & Promos', 'Profitez de réductions exceptionnelles sur une sélection d''articles essentiels', true, 70, '{"limit": 12}'::jsonb),
  ('brands', 'Marques Partenaires', 'Garantie qualité', 'Nos marques de confiance', 'Marques de référence sélectionnées pour vous', true, 80, '{"autoplay": true, "grayscale": true}'::jsonb),
  ('reviews', 'Avis Clients & Témoignages', 'Témoignages Vérifiés', 'Ce que disent nos clients', 'La satisfaction de nos clients est notre plus belle réussite', false, 90, '{"limit": 6}'::jsonb),
  ('faq', 'Foire Aux Questions Accueil', 'Besoin d''aide ?', 'Questions Fréquentes', 'Trouvez rapidement les réponses à vos questions sur les commandes et la livraison', true, 100, '{"limit": 4}'::jsonb),
  ('newsletter', 'Inscription Newsletter', 'Restez informés', 'Restez informé de nos offres', 'Recevez nos promotions et nos conseils.', true, 110, '{}'::jsonb)
ON CONFLICT (key) DO NOTHING;

-- ── 2. Seed Service / Advantages Items (Shipping Bar) ─────────
-- Exact texts from app/components/home/HomeShippingBar.tsx & lib/site-config.ts
INSERT INTO public.service_items (icon, title, subtitle, display_order, is_active)
VALUES
  ('Truck', 'Livraison partout au Maroc', 'À domicile en 24/48h', 10, true),
  ('ShieldCheck', 'Livraison offerte dès 299 DH', 'Frais fixes de 25 DH sinon', 20, true),
  ('Banknote', 'Paiement à la livraison', 'Réglez en espèces à réception', 30, true),
  ('CheckCircle', '100% Authentique', 'Grandes marques certifiées', 40, true)
ON CONFLICT (title) DO NOTHING;

-- ── 3. Seed FAQ Categories & Items ────────────────────────────
-- Extracted from FAQ_DATA in app/(storefront)/faq/FAQClient.tsx
INSERT INTO public.faq_categories (name, slug, icon, display_order, is_active)
VALUES
  ('Commandes', 'commandes', 'ShoppingCart', 10, true),
  ('Paiement', 'paiement', 'CreditCard', 20, true),
  ('Livraison & Délais', 'livraison', 'Truck', 30, true),
  ('Retours & Échanges', 'retours', 'RotateCcw', 40, true),
  ('Produits & Authenticité', 'produits', 'ShieldCheck', 50, true),
  ('Compte & Données', 'compte', 'User', 60, true)
ON CONFLICT (slug) DO NOTHING;

-- Insert FAQ Items referencing category slugs
DO $$
DECLARE
  v_cmd_id UUID;
  v_pai_id UUID;
  v_liv_id UUID;
  v_ret_id UUID;
  v_prd_id UUID;
  v_cpt_id UUID;
BEGIN
  SELECT id INTO v_cmd_id FROM public.faq_categories WHERE slug = 'commandes';
  SELECT id INTO v_pai_id FROM public.faq_categories WHERE slug = 'paiement';
  SELECT id INTO v_liv_id FROM public.faq_categories WHERE slug = 'livraison';
  SELECT id INTO v_ret_id FROM public.faq_categories WHERE slug = 'retours';
  SELECT id INTO v_prd_id FROM public.faq_categories WHERE slug = 'produits';
  SELECT id INTO v_cpt_id FROM public.faq_categories WHERE slug = 'compte';

  -- 1. Commandes (from FAQClient.tsx + HomeFAQ.tsx)
  INSERT INTO public.faq_items (category_id, question, answer, show_on_home, display_order, is_active)
  VALUES
    (v_cmd_id, 'Comment passer commande sur ProExcel ?', 'Pour commander, parcourez notre catalogue, ajoutez vos articles au panier en cliquant sur « Ajouter au panier », puis rendez-vous sur la page panier. Remplissez simplement votre nom, numéro de téléphone et adresse de livraison au Maroc. Aucun paiement en ligne obligatoire : vous réglez en espèces à la réception de votre colis.', true, 10, true),
    (v_cmd_id, 'Comment envoyer ma liste scolaire ?', 'Photographiez votre liste officielle et envoyez-la sur notre WhatsApp. Notre équipe prépare votre commande et vous rappelle pour confirmer les disponibilités et le total avant l''expédition.', true, 20, true),
    (v_cmd_id, 'Puis-je modifier ou annuler ma commande ?', 'Tant que votre commande n''a pas été remise au transporteur (statut En préparation), vous pouvez la modifier ou l''annuler rapidement en contactant notre service client par WhatsApp ou par téléphone.', false, 30, true),
    (v_cmd_id, 'Vais-je recevoir une confirmation de commande ?', 'Oui ! Dès la validation de votre panier, vous recevez un récapitulatif détaillé ainsi qu''un message de confirmation par WhatsApp / SMS avec votre numéro de suivi.', false, 40, true)
  ON CONFLICT (question) DO NOTHING;

  -- 2. Paiement (from FAQClient.tsx + HomeFAQ.tsx)
  INSERT INTO public.faq_items (category_id, question, answer, show_on_home, display_order, is_active)
  VALUES
    (v_pai_id, 'Puis-je payer à la livraison ?', 'Oui. Nous proposons le paiement en espèces à la réception de votre colis (Cash on Delivery) partout au Maroc. Aucune carte bancaire n''est requise pour commander.', true, 10, true),
    (v_pai_id, 'Quels sont les modes de paiement acceptés ?', 'Nous proposons principalement le Paiement à la livraison (Cash on Delivery) partout au Maroc : vous ne payez qu''au moment où le livreur vous remet votre colis en main propre. Le virement bancaire pour les professionnels est également disponible sur demande.', false, 20, true),
    (v_pai_id, 'Y a-t-il des frais supplémentaires pour le paiement à la livraison ?', 'Non, aucun frais caché ni supplément de paiement à la livraison. Le montant total affiché dans votre panier est exactement le montant à régler.', false, 30, true)
  ON CONFLICT (question) DO NOTHING;

  -- 3. Livraison & Délais (from FAQClient.tsx + HomeFAQ.tsx)
  INSERT INTO public.faq_items (category_id, question, answer, show_on_home, display_order, is_active)
  VALUES
    (v_liv_id, 'Quels sont les délais de livraison ?', 'Nous livrons partout au Maroc sous 24/48h ouvrées après confirmation de votre commande. La livraison est offerte à partir de 299 DH d''achats (25 DH pour Casablanca et 35 DH pour les autres villes en dessous de ce seuil).', true, 10, true),
    (v_liv_id, 'Quels sont les frais de livraison ?', 'La livraison est 100% GRATUITE pour toute commande à partir de 299 DH d''achats. Pour les commandes inférieures à ce montant, les frais s''élèvent à 25 DH pour Casablanca et 35 DH pour les autres villes du Royaume.', false, 20, true),
    (v_liv_id, 'Comment suivre l''acheminement de mon colis ?', 'Vous pouvez suivre votre commande à tout moment depuis notre page « Suivre ma commande » en renseignant votre numéro de commande (ex: CMD-XXXX). Notre livreur vous contacte également par téléphone avant son passage.', false, 30, true)
  ON CONFLICT (question) DO NOTHING;

  -- 4. Retours & Échanges (from FAQClient.tsx + HomeFAQ.tsx)
  INSERT INTO public.faq_items (category_id, question, answer, show_on_home, display_order, is_active)
  VALUES
    (v_ret_id, 'Que faire si un article arrive endommagé ou non conforme ?', 'Contactez-nous dans les 48 h suivant la réception sur WhatsApp. Nous procéderons immédiatement au remplacement gratuit ou au remboursement intégral à nos frais.', true, 10, true),
    (v_ret_id, 'Quelle est votre politique de retour ?', 'Vous bénéficiez d''un délai légal de 7 jours après réception pour demander un retour ou un échange si le produit ne correspond pas à vos attentes, sous réserve qu''il soit neuf, non utilisé et dans son emballage d''origine.', false, 20, true)
  ON CONFLICT (question) DO NOTHING;

  -- 5. Produits & Authenticité (from FAQClient.tsx)
  INSERT INTO public.faq_items (category_id, question, answer, show_on_home, display_order, is_active)
  VALUES
    (v_prd_id, 'Vos manuels scolaires et livres sont-ils originaux ?', 'Oui, 100% de nos livres scolaires, parascolaires et fournitures sont certifiés originaux et proviennent directement des éditeurs officiels (Hachette, Nathan, Bordas, etc.) et des marques partenaires (Clairefontaine, BIC, Casio, Faber-Castell, etc.).', false, 10, true),
    (v_prd_id, 'Proposez-vous des remises pour les listes scolaires ou les écoles ?', 'Oui ! Pour les achats groupés d''associations de parents d''élèves, d''écoles ou de commandes en gros, nous proposons des tarifs préférentiels et des devis personnalisés. Contactez notre équipe commerciale via notre page Contact.', false, 20, true)
  ON CONFLICT (question) DO NOTHING;

  -- 6. Compte & Données (from FAQClient.tsx)
  INSERT INTO public.faq_items (category_id, question, answer, show_on_home, display_order, is_active)
  VALUES
    (v_cpt_id, 'Ai-je besoin d''un compte pour commander ?', 'Non, la création de compte n''est pas obligatoire. Vous pouvez passer commande en mode invité rapidement. Toutefois, créer un compte vous permet de sauvegarder vos adresses et de retrouver l''historique complet de vos achats.', false, 10, true),
    (v_cpt_id, 'Mes données personnelles sont-elles protégées ?', 'Absolument. Vos informations personnelles sont strictement confidentielles et ne sont utilisées que pour le traitement et la livraison de vos commandes conformément aux normes de protection des données (CNDP).', false, 20, true)
  ON CONFLICT (question) DO NOTHING;
END $$;

-- ── 4. Seed Static Pages ──────────────────────────────────────
-- Published content pages with live structured blocks matching live pages
INSERT INTO public.static_pages (slug, title, intro, is_published, blocks, seo_title, seo_description)
VALUES
  (
    'contact',
    'Nous Sommes à Votre Écoute',
    'Une question sur un produit, une commande ou une liste scolaire ? Notre équipe vous accompagne du lundi au samedi.',
    true,
    '[
      {
        "type": "contact_channels",
        "title": "Canaux d''assistance directe",
        "channels": [
          {"channel": "whatsapp", "title": "WhatsApp", "note": "Réponse rapide en moins de 2h"},
          {"channel": "phone", "title": "Téléphone", "note": "Lun - Sam : 09:00 — 19:30"},
          {"channel": "email", "title": "Email", "note": "Réponse sous 24h ouvrées"}
        ]
      }
    ]'::jsonb,
    'Contact & Service Client — ProExcel',
    'Contactez le service client ProExcel par téléphone, WhatsApp ou email.'
  ),
  (
    'faq',
    'Centre d''aide & Foire Aux Questions',
    'Trouvez des réponses rapides et claires à toutes vos questions sur les commandes, la livraison et nos produits.',
    true,
    '[]'::jsonb,
    'Foire Aux Questions (FAQ) — ProExcel',
    'Toutes les réponses à vos questions sur vos achats chez ProExcel.'
  ),
  (
    'livraison',
    'Modalités & Tarifs de Livraison',
    'Chez ProExcel, nous mettons tout en œuvre pour préparer et livrer vos livres scolaires, fournitures et papeterie dans les plus brefs délais et avec le plus grand soin.',
    true,
    '[
      {
        "type": "zones_table",
        "title": "Zones de livraison & Délais",
        "zones": [
          {
            "zone": "Zone 1 : Casablanca & Environs",
            "cities": "Casablanca, Mohammedia, Bouskoura, Dar Bouazza, Nouaceur",
            "delay": "24h ouvrées (ou le jour même si commande avant 12h)",
            "price": "25 DH",
            "freeThreshold": "Gratuit dès 299 DH",
            "highlight": true
          },
          {
            "zone": "Zone 2 : Grandes Villes du Royaume",
            "cities": "Rabat, Salé, Marrakech, Tanger, Fès, Meknès, Agadir, Kénitra, Tétouan, Oujda, El Jadida",
            "delay": "24h à 48h ouvrées",
            "price": "35 DH",
            "freeThreshold": "Gratuit dès 299 DH",
            "highlight": false
          },
          {
            "zone": "Zone 3 : Autres Villes & Provinces",
            "cities": "Toutes les autres villes et communes du Maroc sans exception",
            "delay": "48h à 72h ouvrées",
            "price": "35 DH",
            "freeThreshold": "Gratuit dès 299 DH",
            "highlight": false
          }
        ]
      },
      {
        "type": "features_grid",
        "title": "Les garanties de livraison ProExcel",
        "items": [
          {"icon": "CreditCard", "title": "Paiement à la livraison", "description": "Réglez en espèces à réception en toute sérénité."},
          {"icon": "Clock", "title": "Expédition sous 24/48h", "description": "Préparation soignée et départ rapide de votre commande."},
          {"icon": "ShieldCheck", "title": "Livraison sécurisée", "description": "Colis scellé et vérifié par notre équipe avant envoi."},
          {"icon": "PhoneCall", "title": "Suivi personnalisé", "description": "Notification WhatsApp et appel du livreur avant passage."}
        ]
      }
    ]'::jsonb,
    'Livraison & Expédition au Maroc — ProExcel',
    'Découvrez nos délais et tarifs de livraison express partout au Maroc.'
  ),
  (
    'retours',
    'Politique de Retours & Échanges',
    'Votre satisfaction est notre priorité absolue. Si un article ne vous convient pas, nous facilitons vos retours et échanges en toute transparence.',
    true,
    '[
      {
        "type": "steps",
        "title": "Comment effectuer un retour en 3 étapes simples ?",
        "steps": [
          {"step": 1, "title": "Demande de retour", "description": "Contactez notre service client par WhatsApp ou par téléphone dans un délai de 7 jours après réception en indiquant votre numéro de commande."},
          {"step": 2, "title": "Enlèvement du colis", "description": "Notre livreur partenaire passe directement à votre adresse récupérer le produit dans son emballage d''origine intact."},
          {"step": 3, "title": "Échange ou Remboursement", "description": "Dès vérification de l''article, nous procédons à l''envoi du produit de remplacement ou au remboursement sous 48h selon votre préférence."}
        ]
      },
      {
        "type": "conditions",
        "title": "Conditions de retour",
        "eligible": [
          "Demande effectuée dans les 7 jours ouvrables suivant la livraison.",
          "Articles neufs, non utilisés, non écrits, et dans leur emballage d''origine complet.",
          "Erreur de référence de notre part ou article défectueux (frais de retour 100% à notre charge).",
          "Présentation du bon de livraison ou du numéro de commande."
        ],
        "ineligible": [
          "Manuels ou cahiers annotés, surlignés ou ayant subi des détériorations.",
          "Fournitures consommables descellées (stylos ouverts, feutres entamés, peinture utilisée).",
          "Articles retournés au-delà du délai légal de 7 jours."
        ]
      }
    ]'::jsonb,
    'Politique de Retours & Remboursements — ProExcel',
    'Consultez les conditions de retour et de remboursement sous 7 jours de ProExcel.'
  )
ON CONFLICT (slug) DO NOTHING;

-- Unpublished draft pages (drafts with NO invented legal text per Amendment C)
INSERT INTO public.static_pages (slug, title, intro, is_published, blocks, seo_title, seo_description)
VALUES
  ('cgv', 'Conditions Générales de Vente', 'Document en cours de rédaction.', false, '[]'::jsonb, 'Conditions Générales de Vente — ProExcel', 'Conditions Générales de Vente de la librairie en ligne ProExcel.'),
  ('mentions-legales', 'Mentions Légales', 'Document en cours de rédaction.', false, '[]'::jsonb, 'Mentions Légales — ProExcel', 'Mentions Légales et informations administratives de ProExcel.'),
  ('confidentialite', 'Politique de Confidentialité', 'Document en cours de rédaction.', false, '[]'::jsonb, 'Politique de Confidentialité — ProExcel', 'Protection des données personnelles et respect de la vie privée chez ProExcel.'),
  ('a-propos', 'À Propos de ProExcel', 'Document en cours de rédaction.', false, '[]'::jsonb, 'À Propos — ProExcel', 'Découvrez l''histoire et les engagements de la librairie ProExcel.')
ON CONFLICT (slug) DO NOTHING;

-- ── 5. Seed Default Theme Settings ────────────────────────────
-- Idempotent: inserted only if theme_settings table is currently empty
-- footer_bg_color is '#071A3D' matching the live footer background
INSERT INTO public.theme_settings (
  primary_color,
  accent_color,
  background_color,
  section_surface_color,
  text_color,
  footer_bg_color,
  advanced_overrides,
  is_active
)
SELECT
  '#0B2A5B',
  '#DC2626',
  '#FFFFFF',
  '#F6F8FC',
  '#0F172A',
  '#071A3D',
  '{}'::jsonb,
  true
WHERE NOT EXISTS (
  SELECT 1 FROM public.theme_settings
);

-- ============================================================
-- ROLLBACK NOTES (Do not run unless clearing seeded data)
-- ============================================================
-- DELETE FROM public.homepage_sections WHERE key IN ('hero', 'benefits', 'categories', 'whatsapp_banner', 'bestsellers', 'new_arrivals', 'best_offers', 'brands', 'reviews', 'faq', 'newsletter');
-- DELETE FROM public.service_items WHERE title IN ('Livraison partout au Maroc', 'Livraison offerte dès 299 DH', 'Paiement à la livraison', '100% Authentique');
-- DELETE FROM public.faq_items WHERE question LIKE '%ProExcel%' OR question LIKE '%livraison%' OR question LIKE '%scolaire%';
-- DELETE FROM public.faq_categories WHERE slug IN ('commandes', 'paiement', 'livraison', 'retours', 'produits', 'compte');
-- DELETE FROM public.static_pages WHERE slug IN ('contact', 'faq', 'livraison', 'retours', 'cgv', 'mentions-legales', 'confidentialite', 'a-propos');
-- DELETE FROM public.theme_settings WHERE footer_bg_color = '#071A3D';

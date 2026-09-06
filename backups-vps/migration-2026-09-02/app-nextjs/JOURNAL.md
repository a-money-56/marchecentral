# JOURNAL DE BORD — PROJET DEALER

## [2026-08-17] — Initialisation / fondation technique

**Objectif de l'étape :** Squelette du monolithe Next.js modulaire, connexion Supabase, design system de base.

**Fichiers créés :**
- dealer-note-projet.txt — spec consolidée, source de vérité unique de la logique métier
- JOURNAL.md — journal de bord du projet
- .env.example / .env.local — variables d'environnement (Supabase, LLM, CinetPay)
- src/lib/supabase/client.ts — client Supabase navigateur (clé anon)
- src/lib/supabase/server.ts — client Supabase serveur (session + RLS)
- src/lib/supabase/admin.ts — client service_role, réservé back-office De-Lect
- src/modules/*/.gitkeep — squelette des 8 modules métier
- docs/mockups/ui-reference-v1.png — maquettes UI de référence (12 écrans)
- docs/diagrammes/*.txt — diagrammes séquence / cas d'usage / ER / états demande

**Fichiers modifiés :**
- src/app/globals.css — tokens design Dealer (primaire vert #059669, fonds slate, sidebar navy)
- src/app/layout.tsx — police Inter, lang fr, métadonnées

**Décisions prises pendant cette étape :**
- Repo/projet nommé `dealer` ; UI = Tailwind v4 + shadcn/ui ; région Supabase EU West (Paris)
- 3 clients Supabase séparés (browser / server-session / admin) pour respecter RLS et faciliter la migration
- Écarts au modèle de données VALIDÉS explicitement (OK 1-5) : ANNONCE += `marque` + `stock_quantite` ; étape "Documents" boutique optionnelle/non bloquante ; pas d'étoiles publiques → badge "Vérifié" ; DEMANDE += `quantite` + `numero_affichage` (DMD-AAAA-####)
- Écran 10 back-office : affiche nom + téléphone du vendeur choisi ET de tous les alternatifs (via DEMANDE_VENDEUR_ALTERNATIF), jamais côté client

**Écarts par rapport à la spec initiale :** les 5 écarts listés ci-dessus, tous validés explicitement avant implémentation

**Reste à faire sur ce module :**
- Ping anti-pause Supabase (GitHub Actions ou UptimeRobot)
- Déploiement VPS (PM2 + Nginx) — étape infra en fin de développement MVP
- Migrations SQL — créées au fil des modules métier

**Prochaine étape suggérée :**
- Module auth-profils (inscription/connexion OTP SMS via Supabase Auth + profil UTILISATEUR).



#####2
## [2026-08-17] — Push initial GitHub

**Objectif de l'étape :** Synchroniser le repo local avec GitHub.

**Fichiers créés :** aucun
**Fichiers modifiés :** aucun (configuration Git uniquement)

**Décisions prises pendant cette étape :**
- Remote Git corrigé vers https://github.com/a-money-56/dealer.git

**Écarts par rapport à la spec initiale :** aucun

**Reste à faire sur ce module :** terminé ✅

**Prochaine étape suggérée :**
- Module auth-profils (inscription/connexion OTP SMS + profil UTILISATEUR + activation boutique).



## [2026-08-18] — Module auth-profils (OTP SMS + profil + activation boutique)

**Objectif de l'étape :** Flux complet inscription/connexion OTP SMS (Twilio), profil utilisateur, activation de boutique (boutique_activee=true, verifie=false en attente d'appel De-Lect).

**Fichiers créés :**
- src/app/auth/page.tsx — page de connexion/inscription OTP avec normalisation +237 Cameroun
- src/app/profil/page.tsx — page profil protégée (redirection /auth si non connecté), affichage badges colorés
- src/app/profil/profil-form.tsx — formulaire de complétion du profil (nom, email, localisation)
- src/app/boutique/nouvelle/page.tsx — page de création de boutique (protégée, refuse si déjà activée)
- src/app/boutique/nouvelle/boutique-form.tsx — formulaire de création boutique + activation du flag
- src/components/logout-button.tsx — bouton de déconnexion (client)
- src/middleware.ts — middleware Next.js pour rafraîchir la session Supabase à chaque requête

**Fichiers modifiés :**
- src/components/ui/badge.tsx — ajout des variantes success/warning/destructive pour les statuts colorés

**Scripts SQL exécutés (Supabase) :**
- Création table `public.utilisateurs` (lié à auth.users via FK + trigger auto-création)
- Création table `public.boutiques` (contrainte unique sur utilisateur_id)
- Activation RLS + policies "own row only" sur les 2 tables
- Trigger `on_auth_user_created` pour créer automatiquement la ligne utilisateurs à l'inscription

**Décisions prises pendant cette étape :**
- Normalisation automatique du numéro au format +237 (Cameroun) côté client
- Badge "Vérifié" affiché publiquement uniquement quand verifie=true (pas de notation étoiles en V1, conformément à la spec)
- L'activation de la boutique n'active PAS la visibilité publique (flag `verifie` reste false) — respecte la section 7 : appel manuel De-Lect requis avant publication
- L'étape "Documents" du formulaire boutique n'a PAS été implémentée en V1 (conforme à la spec : "pas de KYC documentaire lourd")

**Écarts par rapport à la spec initiale :** aucun (le comportement est exactement celui décrit dans les sections 5.5 et 7)

**Reste à faire sur ce module :** terminé ✅

**Prochaine étape suggérée :**
- Module catalogue (table annonces, storage photos, calcul automatique de la marge, page "Mon catalogue" vendeur).





## [2026-08-18] — Module catalogue (annonces vendeur + catalogue public)

**Objectif de l'étape :** Publication/modification d'annonces par le vendeur (photo Storage, marge auto), catalogue public avec recherche, masquage du prix fournisseur.

**Fichiers créés :**
- src/lib/marge.ts — miroir TS du barème de marge (spec §4) pour aperçu UI uniquement
- src/app/catalogue/page.tsx — "Mon catalogue" vendeur (stats + table + lien Modifier)
- src/app/catalogue/nouvelle/page.tsx — page ajout d'annonce (protégée)
- src/app/catalogue/nouvelle/annonce-form.tsx — formulaire + upload photo Storage
- src/app/catalogue/[id]/modifier/page.tsx — page modification (protégée par RLS)
- src/app/catalogue/[id]/modifier/annonce-edit-form.tsx — formulaire d'édition
- src/components/public-header.tsx — header public (logo + recherche + Mon compte)
- src/components/annonce-card.tsx — carte produit publique (sans prix fournisseur)
- src/app/recherche/page.tsx — résultats de recherche publics (SSR)

**Fichiers modifiés :**
- src/app/page.tsx — remplacé par l'accueil public (hero + "Les plus demandés")
- src/app/profil/page.tsx — lien "Gérer mon catalogue"

**Scripts SQL exécutés (Supabase) :**
- Table public.annonces (+ marque, stock_quantite, disponible en colonne calculée) + index + trigger updated_at
- Function calculer_marge + trigger annonces_appliquer_marge (le prix public est TOUJOURS calculé en BDD)
- RLS annonces : public = vendeurs vérifiés uniquement ; vendeur = CRUD sur ses propres annonces
- Bucket Storage annonces-photos (lecture publique + insert authentifié)
- Policy lecture publique sur boutiques (nom public du vendeur, spec §5.1)

**Décisions prises pendant cette étape :**
- prix_vente/taux_marge jamais calculés côté client pour l'enregistrement (trigger = source de vérité)
- Catalogue public en Server Components : les requêtes partent du serveur, aucun champ privé ne transite vers le navigateur
- Nettoyage photo IA (rembg, spec §12) reporté à l'étape déploiement VPS (file asynchrone)

**Écarts par rapport à la spec initiale :** aucun nouveau (les 5 écarts validés à l'étape 1 déjà consignés)

**Reste à faire sur ce module :**
- Nettoyage photo IA sur VPS (rembg en tâche asynchrone)
- Bouton "Filtres" des résultats (écran 2) — filtre par catégorie, à ajouter si besoin après lancement

**Prochaine étape suggérée :**
- Module agent-negociation (state machine TS + LLM Groq + chat temps réel + création de Demande avec vendeurs alternatifs).
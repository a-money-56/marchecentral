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
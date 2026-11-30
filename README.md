# AI PATH

> **Learn. Build. Practice. Master.**

Application web personnelle pour piloter un parcours intensif de 6 mois en Intelligence Artificielle :
Python → Data Science → Machine Learning → Deep Learning → AI Engineering → MLOps.

Chaque matin, le Dashboard répond à : *qu'est-ce que je dois apprendre, pratiquer, terminer, réviser aujourd'hui,
et où en suis-je ?*

## Fonctionnalités

| Espace | Contenu |
| --- | --- |
| **Dashboard** | Progression globale, jours d'apprentissage, heures, tâches terminées / restantes, semaine et module en cours, tâches du jour, « Continuer mon parcours », échéances, alertes, graphique hebdomadaire |
| **Mon parcours** | 6 modules, 26 semaines : objectif, notions, leçons + ressources vérifiées, programme jour par jour (3 tâches/jour + jour de repos), exercices, critères de validation |
| **Mes tâches** | 468 tâches planifiées + tâches personnelles ; vues Aujourd'hui / Cette semaine / Toutes / En retard / Non planifiées / Terminées ; filtres module, semaine, priorité, statut, date ; création, modification, suppression, notes, chronomètre et temps réel |
| **Compétences** | 15 compétences au niveau **calculé** (Non commencé → Maîtrisé) ; validation impossible sans évaluation réussie |
| **Projets** | 6 projets du programme + projets personnels : étapes, statut, dates, GitHub, démo, notes |
| **Évaluations** | 26 évaluations hebdomadaires + 6 examens (QCM + exercice pratique), score, erreurs commentées, recommandations de révision, historique |
| **Journal** | Entrées datées (appris, réussi, difficultés, erreurs, à revoir, observations), recherche |
| **Progression** | Global, par module, semaine, compétence, projet ; rythme ; temps restant ; fin estimée ; alertes ; sessions |
| **Paramètres** | Prénom, objectif, date de début, heures/jour, jours/semaine, export JSON, réinitialisation |

### Règles de progression (résumé)
- La progression est **toujours calculée** (tâches terminées pondérées par leur durée + évaluations réussies), jamais saisie.
- Une **semaine est validée** seulement si toutes ses tâches sont terminées **et** son évaluation est réussie (≥ 70 %).
- Une **compétence** dépasse « En progression » uniquement via des évaluations réussies ; « Maîtrisé » exige l'examen du module ≥ 80 %.
- Les tâches **non planifiées** n'entrent pas dans la progression ; le **rythme** ne compte que les tâches prévues avant aujourd'hui.
- Toutes les dates sont calculées depuis la **date de début** des paramètres.

Détails : [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

## Stack

Next.js 16 (App Router, Server Actions) · TypeScript · Tailwind CSS v4 · composants style shadcn/ui · PostgreSQL (Supabase) ·
Recharts · lucide-react · zod · jose · Vitest · Playwright.

## Installation locale

Prérequis : Node.js ≥ 20.9 et une base PostgreSQL (projet Supabase gratuit ou PostgreSQL local).

```bash
npm install
```

```bash
cp .env.example .env.local
```

Renseigne `.env.local` :

1. `DATABASE_URL` — Supabase → *Project Settings → Database → Connection string* (URI). Utilise la connexion directe
   ou le *Session pooler* (port 5432). Le *Transaction pooler* (6543) fonctionne aussi (`prepare: false`).
2. `AUTH_EMAIL` — l'email de ton compte.
3. `AUTH_PASSWORD_HASH` — généré avec :

```bash
npm run hash-password -- "ton mot de passe"
```

4. `AUTH_SECRET` — 32 caractères aléatoires minimum :

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

Crée le schéma et charge le programme des 26 semaines (idempotent) :

```bash
npm run db:setup
```

Lance l'application puis ouvre http://localhost:3000 :

```bash
npm run dev
```

Pense ensuite à régler ta **date de début** dans *Paramètres*.

## Déploiement (Vercel + Supabase)

1. Pousse le dépôt sur GitHub et importe-le dans Vercel.
2. Ajoute les variables `DATABASE_URL`, `AUTH_EMAIL`, `AUTH_PASSWORD_HASH`, `AUTH_SECRET` (et optionnellement
   `APP_TIMEZONE`, défaut `Europe/Paris`) dans *Settings → Environment Variables*.
3. Exécute une fois `npm run db:setup` depuis ta machine avec la `DATABASE_URL` de production.
4. Sur Vercel, privilégie le *Transaction pooler* Supabase (port 6543) pour les connexions serverless.

## Sécurité

- **Aucune clé Supabase dans le navigateur** : la base n'est interrogée que par le serveur Next.js (`DATABASE_URL`
  sans préfixe `NEXT_PUBLIC_`). `supabase-js` et l'API REST publique ne sont pas utilisés.
- **RLS activé sur toutes les tables, sans aucune policy**, et privilèges retirés aux rôles `anon` / `authenticated` :
  même avec la clé publique du projet, l'API REST Supabase ne voit rien (vérifié par un test d'intégration).
- **Compte unique** : mot de passe haché avec scrypt (sel aléatoire, comparaison à temps constant), session JWT HS256
  dans un cookie `httpOnly`, `SameSite=Lax`, `Secure` en production ; 5 tentatives puis blocage 15 min.
- Chaque page est protégée par `src/proxy.ts` **et** chaque Server Action / route API revérifie la session.
- Toutes les entrées sont validées par zod côté serveur et par des contraintes SQL (CHECK, FK) ; requêtes paramétrées.
- En-têtes : `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`.

## Tests

```bash
npm test
```
Tests unitaires (programme, calendrier, progression, correction, mot de passe). Avec une base jetable, ajoute les
tests d'intégration (schéma, contraintes, triggers, seed, RLS) — **la base est entièrement effacée** :

```bash
TEST_DATABASE_URL=postgresql://user:pass@localhost:5432/aipath_test npm test
```

Tests end-to-end (build de production + base dédiée `aipath_e2e`, effacée à chaque exécution) :

```bash
E2E_DATABASE_URL=postgresql://user:pass@localhost:5432/aipath_e2e npm run test:e2e
```

La CI GitHub Actions (`.github/workflows/ci.yml`) exécute lint, typage, tests unitaires/intégration et e2e.

## Scripts

| Commande | Rôle |
| --- | --- |
| `npm run dev` / `build` / `start` | Développement / build / production |
| `npm run db:setup` | Migrations + programme (si absent) |
| `npm run db:reset` | ⚠️ Efface toute la progression et recharge le programme |
| `npm run hash-password -- "…"` | Hash pour `AUTH_PASSWORD_HASH` |
| `npm run lint` / `typecheck` | Qualité |
| `npm test` / `npm run test:e2e` | Tests |

## Structure

```
supabase/migrations/   schéma SQL (tables, contraintes, triggers, RLS)
scripts/               db-setup, hash-password
src/app/               pages (App Router) — (app)/ = espace authentifié
src/components/        ui/ (design system) + composants par domaine
src/content/           programme : 6 modules, 26 semaines, QCM, ressources, compétences, projets
src/lib/               db, auth, calendrier, progression, correction, requêtes, Server Actions
tests/                 unit/, integration/, e2e/
```

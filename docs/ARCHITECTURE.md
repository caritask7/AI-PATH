# AI PATH — Architecture

> Learn. Build. Practice. Master.

## 1. Analyse du cahier des charges

| Besoin | Réponse technique |
| --- | --- |
| Un seul utilisateur, auth simple et sûre | Compte unique défini par variables d'environnement (email + hash scrypt du mot de passe), session JWT signée (HS256) dans un cookie `httpOnly`, vérifiée par `src/proxy.ts` et à chaque Server Action. Pas de rôles. |
| Persistance Supabase / PostgreSQL | Base PostgreSQL Supabase, accédée **uniquement côté serveur** via une chaîne de connexion (`DATABASE_URL`). Aucune clé Supabase n'est envoyée au navigateur. |
| Sécurité BDD | RLS activé sur toutes les tables **sans aucune policy** pour `anon`/`authenticated` + `REVOKE` : l'API REST publique de Supabase ne voit rien. Seul le serveur Next.js (rôle propriétaire) lit/écrit. |
| Dates non codées en dur | Les tâches stockent `semaine` + `jour (1-6)`. La date prévue est calculée : `start_date + (semaine-1)*7 + (jour-1)`. Le jour 7 est le jour de repos / révision légère. |
| Progression calculée, jamais saisie | Fonctions pures dans `src/lib/progress.ts` (testées) alimentées par l'état réel des tâches, sessions et résultats d'évaluations. |
| Semaine validée = tâches + évaluation | `weekValidated = toutes les tâches de la semaine terminées && évaluation hebdo réussie`. |
| Compétence maîtrisée = preuve pratique | Niveau calculé depuis les tâches *et* les évaluations ; « Maîtrisé » exige l'examen du module réussi (≥ 80 %). |
| Contenu initial (26 semaines) | Programme rédigé en TypeScript (`src/content/`), source unique, inséré en base par `npm run db:seed` (idempotent). |

### Pourquoi pas Supabase Auth / supabase-js côté client ?
Pour un usage mono-utilisateur, exposer l'API REST Supabase au navigateur n'apporte rien et augmente la surface d'attaque. L'accès serveur uniquement garantit qu'aucune clé n'est exposée, et la base reste fermée à l'API publique (RLS sans policy). Supabase reste le fournisseur PostgreSQL (hébergement, sauvegardes, dashboard).

## 2. Stack

- **Next.js 16** (App Router, Server Components, Server Actions, `proxy.ts`), **TypeScript** strict
- **Tailwind CSS v4** + composants maison style shadcn/ui (`src/components/ui`)
- **PostgreSQL / Supabase** via le driver `postgres` (SQL paramétré, pas d'ORM)
- **jose** (JWT de session), **zod** (validation des formulaires)
- **Recharts** (graphiques sobres), **lucide-react** (icônes)
- **Vitest** (tests unitaires + intégration BDD), **Playwright** (e2e)

## 3. Structure des dossiers

```
supabase/migrations/      Schéma SQL (tables, contraintes, triggers, RLS)
scripts/                  migrate.ts, seed.ts, hash-password.ts
src/
  proxy.ts                Garde d'authentification (redirection /login)
  app/
    login/                Page + action de connexion
    (app)/                Espace authentifié (sidebar)
      page.tsx            Dashboard
      roadmap/            Parcours (modules → semaines → jours)
      tasks/              Gestionnaire de tâches
      skills/  projects/  evaluations/  journal/  progress/  settings/
  components/
    ui/                   Primitives (Button, Card, Badge, Input, Dialog…)
    layout/               Sidebar, navigation mobile
    <feature>/            Composants par domaine
  content/                Programme pédagogique (modules, semaines, QCM, ressources, compétences, projets)
  lib/
    db.ts                 Client PostgreSQL (server-only)
    auth.ts               Session, vérification du mot de passe
    calendar.ts           Calcul des dates à partir de start_date
    progress.ts           Calculs de progression (purs)
    scoring.ts            Correction des évaluations
    data/                 Requêtes SQL par domaine
    actions/              Server Actions (mutations)
tests/
  unit/                   Logique pure
  integration/            Schéma + seed + requêtes sur une vraie base
  e2e/                    Parcours utilisateur Playwright
```

## 4. Schéma de base de données

```
modules 1─* weeks 1─* lessons
                 1─* tasks *─1 lessons (optionnel)
                 1─1 evaluations (hebdo)        modules 1─1 evaluations (examen mensuel)
evaluations 1─* evaluation_results
modules 1─* skills          modules 1─1 projects 1─* project_steps
tasks 1─* study_sessions    journal_entries      user_settings (ligne unique id=1)
```

| Table | Rôle | Contraintes clés |
| --- | --- | --- |
| `modules` | 6 modules | `number` unique 1–6, `start_week <= end_week` |
| `weeks` | 26 semaines | `number` unique 1–26, FK `module_id` |
| `lessons` | Notions d'une semaine + ressources (jsonb) | FK `week_id` cascade, `(week_id, position)` unique |
| `tasks` | Tâches planifiées ou personnelles | statut ∈ {todo,in_progress,waiting,done}, priorité ∈ {low,medium,high}, `day` 1–7 requis si `week_id`, `actual_minutes` maintenu par trigger |
| `study_sessions` | Temps réellement consacré | `minutes` 1–720, FK `task_id` (set null) |
| `skills` | Compétences | `slug` unique, `weeks int[]`, FK `module_id` |
| `projects` / `project_steps` | 6 projets + étapes | statut ∈ {not_started,in_progress,paused,done}, `due_date >= start_date` |
| `evaluations` | 26 hebdo + 6 examens | `kind` ∈ {weekly,monthly}, cohérence kind/semaine par CHECK |
| `evaluation_results` | Historique des tentatives | `score` 0–100, réponses, erreurs, recommandations |
| `journal_entries` | Journal daté | `entry_date` |
| `user_settings` | Paramètres | singleton `id = 1`, `daily_hours` 0.5–12 |

## 5. Règles de progression

- **Progression d'une tâche** : 1 si `done`, sinon 0. Pondération par durée estimée.
- **Semaine** : `0.8 × (minutes terminées / minutes totales) + 0.2 × (évaluation hebdo réussie)`.
- **Globale** : `(Σ minutes terminées + Σ poids des évaluations réussies) / (Σ minutes planifiées + Σ poids des évaluations)`, poids : hebdo = 120 min, examen = 180 min. Les tâches personnelles **non planifiées** (sans semaine) sont exclues.
- **Rythme** : comparaison entre ce qui est terminé et ce qui était prévu **jusqu'à aujourd'hui** (les tâches futures ne pénalisent pas).
- **Compétence** : Non commencé → Débutant (tâches liées commencées) → En progression (≥ 50 % des tâches ou une évaluation tentée) → Intermédiaire (toutes les évaluations hebdo liées réussies) → Maîtrisé (+ examen du module ≥ 80 %). « À réviser » si la dernière tentative d'une évaluation liée est un échec.
- **Alertes** : tâche en retard, semaine passée non validée, évaluation échue non réalisée, compétence à réviser.

## 6. Priorités

1. Dashboard « que faire aujourd'hui » + tâches (cœur de l'usage quotidien)
2. Roadmap 26 semaines avec contenu réel
3. Évaluations (conditionnent la validation)
4. Compétences, projets, journal, progression, paramètres

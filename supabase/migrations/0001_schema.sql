-- AI PATH — schéma initial
-- Toutes les tables sont accessibles uniquement par le serveur Next.js
-- (connexion directe PostgreSQL). RLS est activé sans policy : l'API REST
-- publique de Supabase (rôles anon / authenticated) n'a accès à rien.

create table if not exists modules (
  id            serial primary key,
  number        smallint not null unique check (number between 1 and 6),
  slug          text not null unique,
  title         text not null,
  description   text not null default '',
  objectives    text[] not null default '{}',
  start_week    smallint not null check (start_week between 1 and 26),
  end_week      smallint not null check (end_week between 1 and 26),
  check (start_week <= end_week)
);

create table if not exists weeks (
  id                   serial primary key,
  module_id            integer not null references modules(id) on delete cascade,
  number               smallint not null unique check (number between 1 and 26),
  title                text not null,
  objective            text not null default '',
  notions              text[] not null default '{}',
  exercises            text[] not null default '{}',
  validation_criteria  text[] not null default '{}'
);
create index if not exists weeks_module_idx on weeks(module_id);

create table if not exists lessons (
  id         serial primary key,
  week_id    integer not null references weeks(id) on delete cascade,
  position   smallint not null,
  title      text not null,
  summary    text not null default '',
  resources  jsonb not null default '[]'::jsonb check (jsonb_typeof(resources) = 'array'),
  unique (week_id, position)
);

create table if not exists tasks (
  id                   serial primary key,
  week_id              integer references weeks(id) on delete set null,
  module_id            integer references modules(id) on delete set null,
  lesson_id            integer references lessons(id) on delete set null,
  day                  smallint check (day between 1 and 7),
  position             smallint not null default 0,
  kind                 text not null default 'custom'
                       check (kind in ('theory', 'practice', 'project', 'evaluation', 'custom')),
  title                text not null check (length(trim(title)) > 0),
  description          text not null default '',
  estimated_minutes    integer not null default 45 check (estimated_minutes between 5 and 720),
  actual_minutes       integer not null default 0 check (actual_minutes >= 0),
  priority             text not null default 'medium' check (priority in ('low', 'medium', 'high')),
  status               text not null default 'todo' check (status in ('todo', 'in_progress', 'waiting', 'done')),
  resources            jsonb not null default '[]'::jsonb check (jsonb_typeof(resources) = 'array'),
  validation_criteria  text[] not null default '{}',
  notes                text not null default '',
  is_seed              boolean not null default false,
  completed_at         timestamptz,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now(),
  -- une tâche planifiée a toujours un jour
  check ((week_id is null) or (day is not null)),
  -- cohérence statut / date de fin
  check ((status = 'done') = (completed_at is not null))
);
create index if not exists tasks_week_idx on tasks(week_id, day, position);
create index if not exists tasks_status_idx on tasks(status);

create table if not exists study_sessions (
  id            serial primary key,
  task_id       integer references tasks(id) on delete set null,
  session_date  date not null default current_date,
  minutes       integer not null check (minutes between 1 and 720),
  note          text not null default '',
  created_at    timestamptz not null default now()
);
create index if not exists study_sessions_task_idx on study_sessions(task_id);
create index if not exists study_sessions_date_idx on study_sessions(session_date);

create table if not exists skills (
  id           serial primary key,
  slug         text not null unique,
  name         text not null,
  description  text not null default '',
  module_id    integer not null references modules(id) on delete cascade,
  weeks        smallint[] not null default '{}',
  notes        text not null default ''
);

create table if not exists projects (
  id            serial primary key,
  module_id     integer unique references modules(id) on delete set null,
  name          text not null check (length(trim(name)) > 0),
  description   text not null default '',
  objective     text not null default '',
  technologies  text[] not null default '{}',
  status        text not null default 'not_started'
                check (status in ('not_started', 'in_progress', 'paused', 'done')),
  start_date    date,
  due_date      date,
  github_url    text not null default '',
  demo_url      text not null default '',
  notes         text not null default '',
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  check (start_date is null or due_date is null or due_date >= start_date)
);

create table if not exists project_steps (
  id          serial primary key,
  project_id  integer not null references projects(id) on delete cascade,
  position    smallint not null default 0,
  title       text not null check (length(trim(title)) > 0),
  done        boolean not null default false,
  done_at     timestamptz
);
create index if not exists project_steps_project_idx on project_steps(project_id, position);

create table if not exists evaluations (
  id           serial primary key,
  key          text not null unique,
  kind         text not null check (kind in ('weekly', 'monthly')),
  module_id    integer not null references modules(id) on delete cascade,
  week_id      integer references weeks(id) on delete cascade,
  title        text not null,
  description  text not null default '',
  pass_score   smallint not null default 70 check (pass_score between 1 and 100),
  questions    jsonb not null default '[]'::jsonb check (jsonb_typeof(questions) = 'array'),
  practical    jsonb not null default '{}'::jsonb,
  -- une évaluation hebdo est rattachée à une semaine, un examen mensuel non
  check ((kind = 'weekly') = (week_id is not null))
);
create unique index if not exists evaluations_weekly_week_idx on evaluations(week_id) where kind = 'weekly';
create unique index if not exists evaluations_monthly_module_idx on evaluations(module_id) where kind = 'monthly';

create table if not exists evaluation_results (
  id               serial primary key,
  evaluation_id    integer not null references evaluations(id) on delete cascade,
  taken_at         timestamptz not null default now(),
  score            numeric(5,2) not null check (score between 0 and 100),
  quiz_score       numeric(5,2) not null check (quiz_score between 0 and 100),
  practical_score  numeric(5,2) not null check (practical_score between 0 and 100),
  passed           boolean not null,
  answers          jsonb not null default '{}'::jsonb,
  practical_checks jsonb not null default '[]'::jsonb,
  mistakes         jsonb not null default '[]'::jsonb,
  recommendations  text[] not null default '{}',
  comment          text not null default ''
);
create index if not exists evaluation_results_eval_idx on evaluation_results(evaluation_id, taken_at desc);

create table if not exists journal_entries (
  id            serial primary key,
  entry_date    date not null default current_date,
  learned       text not null default '',
  achieved      text not null default '',
  difficulties  text not null default '',
  mistakes      text not null default '',
  to_review     text not null default '',
  observations  text not null default '',
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  check (length(learned || achieved || difficulties || mistakes || to_review || observations) > 0)
);
create index if not exists journal_entries_date_idx on journal_entries(entry_date desc);

create table if not exists user_settings (
  id              smallint primary key default 1 check (id = 1),
  display_name    text not null default '',
  goal            text not null default 'Devenir AI Engineer capable de concevoir, entraîner et déployer des applications d''IA.',
  start_date      date not null default current_date,
  daily_hours     numeric(4,2) not null default 3 check (daily_hours between 0.5 and 12),
  days_per_week   smallint not null default 6 check (days_per_week between 1 and 7),
  week_starts_on  smallint not null default 1 check (week_starts_on between 0 and 6),
  show_completed  boolean not null default true,
  updated_at      timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Triggers
-- ---------------------------------------------------------------------------

create or replace function touch_updated_at() returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists tasks_touch on tasks;
create trigger tasks_touch before update on tasks for each row execute function touch_updated_at();
drop trigger if exists projects_touch on projects;
create trigger projects_touch before update on projects for each row execute function touch_updated_at();
drop trigger if exists journal_touch on journal_entries;
create trigger journal_touch before update on journal_entries for each row execute function touch_updated_at();
drop trigger if exists settings_touch on user_settings;
create trigger settings_touch before update on user_settings for each row execute function touch_updated_at();

-- Statut terminé <-> completed_at
create or replace function tasks_completed_at() returns trigger language plpgsql as $$
begin
  if new.status = 'done' and new.completed_at is null then
    new.completed_at := now();
  elsif new.status <> 'done' then
    new.completed_at := null;
  end if;
  return new;
end $$;

drop trigger if exists tasks_completed on tasks;
create trigger tasks_completed before insert or update of status on tasks
  for each row execute function tasks_completed_at();

-- Étape de projet : done_at
create or replace function steps_done_at() returns trigger language plpgsql as $$
begin
  if new.done and new.done_at is null then new.done_at := now();
  elsif not new.done then new.done_at := null;
  end if;
  return new;
end $$;

drop trigger if exists steps_done on project_steps;
create trigger steps_done before insert or update of done on project_steps
  for each row execute function steps_done_at();

-- Temps réellement consacré = somme des sessions d'étude de la tâche
create or replace function sync_task_actual_minutes() returns trigger language plpgsql as $$
begin
  if tg_op in ('UPDATE', 'DELETE') and old.task_id is not null then
    update tasks set actual_minutes =
      (select coalesce(sum(minutes), 0) from study_sessions where task_id = old.task_id)
    where id = old.task_id;
  end if;
  if tg_op in ('INSERT', 'UPDATE') and new.task_id is not null then
    update tasks set actual_minutes =
      (select coalesce(sum(minutes), 0) from study_sessions where task_id = new.task_id)
    where id = new.task_id;
  end if;
  return null;
end $$;

drop trigger if exists study_sessions_sync on study_sessions;
create trigger study_sessions_sync after insert or update or delete on study_sessions
  for each row execute function sync_task_actual_minutes();

-- ---------------------------------------------------------------------------
-- Sécurité : RLS activé, aucune policy => l'API publique Supabase est fermée.
-- ---------------------------------------------------------------------------
alter table modules            enable row level security;
alter table weeks              enable row level security;
alter table lessons            enable row level security;
alter table tasks              enable row level security;
alter table study_sessions     enable row level security;
alter table skills             enable row level security;
alter table projects           enable row level security;
alter table project_steps      enable row level security;
alter table evaluations        enable row level security;
alter table evaluation_results enable row level security;
alter table journal_entries    enable row level security;
alter table user_settings      enable row level security;

do $$
begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    execute 'revoke all on all tables in schema public from anon';
    execute 'revoke all on all sequences in schema public from anon';
  end if;
  if exists (select 1 from pg_roles where rolname = 'authenticated') then
    execute 'revoke all on all tables in schema public from authenticated';
    execute 'revoke all on all sequences in schema public from authenticated';
  end if;
end $$;

insert into user_settings (id) values (1) on conflict (id) do nothing;

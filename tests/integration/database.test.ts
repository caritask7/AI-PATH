/**
 * Tests d'intégration sur une vraie base PostgreSQL.
 * Requiert TEST_DATABASE_URL (base jetable : elle est entièrement réinitialisée).
 *   TEST_DATABASE_URL=postgresql://aipath:aipath@localhost:5432/aipath_test npm test
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createSql, type Sql } from "@/lib/db";
import { migrate } from "@/lib/migrate";
import { isSeeded, seedDatabase } from "@/lib/seed";

const url = process.env.TEST_DATABASE_URL;
const d = url ? describe : describe.skip;

d("base de données", () => {
  let sql: Sql;

  beforeAll(async () => {
    sql = createSql(url!, 2);
    await sql.unsafe("drop schema if exists public cascade; create schema public;");
    await migrate(sql);
    await seedDatabase(sql);
  });

  afterAll(async () => {
    await sql?.end();
  });

  it("insère le programme complet avec les bonnes relations", async () => {
    const [c] = await sql<{ modules: number; weeks: number; lessons: number; tasks: number; minutes: number; evals: number; skills: number; projects: number }[]>`
      select (select count(*)::int from modules) modules, (select count(*)::int from weeks) weeks,
             (select count(*)::int from lessons) lessons, (select count(*)::int from tasks) tasks,
             (select sum(estimated_minutes)::int from tasks) minutes, (select count(*)::int from evaluations) evals,
             (select count(*)::int from skills) skills, (select count(*)::int from projects) projects`;
    expect(c).toEqual({ modules: 6, weeks: 26, lessons: 78, tasks: 468, minutes: 468 * 60, evals: 32, skills: 15, projects: 6 });

    // chaque tâche appartient au module de sa semaine
    const [bad] = await sql<{ n: number }[]>`
      select count(*)::int n from tasks t join weeks w on w.id = t.week_id where t.module_id <> w.module_id`;
    expect(bad.n).toBe(0);
    // chaque semaine du module est dans ses bornes
    const [outOfRange] = await sql<{ n: number }[]>`
      select count(*)::int n from weeks w join modules m on m.id = w.module_id where w.number not between m.start_week and m.end_week`;
    expect(outOfRange.n).toBe(0);
    // chaque leçon référencée par une tâche appartient à la même semaine
    const [lessonMismatch] = await sql<{ n: number }[]>`
      select count(*)::int n from tasks t join lessons l on l.id = t.lesson_id where l.week_id <> t.week_id`;
    expect(lessonMismatch.n).toBe(0);
  });

  it("le seed est idempotent", async () => {
    expect(await seedDatabase(sql)).toBe("skipped");
    const [c] = await sql<{ n: number }[]>`select count(*)::int n from tasks`;
    expect(c.n).toBe(468);
  });

  it("gère completed_at automatiquement selon le statut", async () => {
    const [t] = await sql<{ id: number }[]>`select id from tasks order by id limit 1`;
    const [done] = await sql<{ completedAt: Date | null }[]>`update tasks set status = 'done' where id = ${t.id} returning completed_at`;
    expect(done.completedAt).toBeInstanceOf(Date);
    const [undone] = await sql<{ completedAt: Date | null }[]>`update tasks set status = 'todo' where id = ${t.id} returning completed_at`;
    expect(undone.completedAt).toBeNull();
  });

  it("synchronise le temps réel d'une tâche avec ses sessions", async () => {
    const [t] = await sql<{ id: number }[]>`select id from tasks order by id limit 1 offset 1`;
    await sql`insert into study_sessions (task_id, minutes) values (${t.id}, 30), (${t.id}, 20)`;
    let [row] = await sql<{ actualMinutes: number }[]>`select actual_minutes from tasks where id = ${t.id}`;
    expect(row.actualMinutes).toBe(50);
    await sql`delete from study_sessions where task_id = ${t.id} and minutes = 30`;
    [row] = await sql<{ actualMinutes: number }[]>`select actual_minutes from tasks where id = ${t.id}`;
    expect(row.actualMinutes).toBe(20);
    // suppression de la tâche : la session est conservée sans lien
    await sql`delete from tasks where id = ${t.id}`;
    const [s] = await sql<{ n: number }[]>`select count(*)::int n from study_sessions where task_id is null and minutes = 20`;
    expect(s.n).toBe(1);
  });

  it("refuse les données invalides (contraintes)", async () => {
    await expect(sql`insert into tasks (title, status) values ('x', 'invalide')`).rejects.toThrow();
    await expect(sql`insert into tasks (title, estimated_minutes) values ('x', 0)`).rejects.toThrow();
    await expect(sql`insert into tasks (title) values ('   ')`).rejects.toThrow();
    await expect(sql`insert into tasks (title, week_id) values ('x', (select id from weeks limit 1))`).rejects.toThrow(); // jour manquant
    await expect(sql`insert into study_sessions (minutes) values (0)`).rejects.toThrow();
    await expect(sql`insert into study_sessions (minutes) values (721)`).rejects.toThrow();
    await expect(sql`insert into evaluation_results (evaluation_id, score, quiz_score, practical_score, passed) values ((select id from evaluations limit 1), 120, 0, 0, false)`).rejects.toThrow();
    await expect(sql`update projects set start_date = '2026-05-01', due_date = '2026-04-01' where id = (select min(id) from projects)`).rejects.toThrow();
    await expect(sql`insert into user_settings (id) values (2)`).rejects.toThrow();
    await expect(sql`update user_settings set daily_hours = 20`).rejects.toThrow();
    await expect(sql`insert into journal_entries (entry_date) values (current_date)`).rejects.toThrow(); // entrée vide
    await expect(sql`insert into evaluations (key, kind, module_id, title) values ('x', 'weekly', (select min(id) from modules), 'x')`).rejects.toThrow(); // hebdo sans semaine
  });

  it("supprime en cascade les résultats d'une évaluation et les étapes d'un projet", async () => {
    const [e] = await sql<{ id: number }[]>`select id from evaluations order by id limit 1`;
    await sql`insert into evaluation_results (evaluation_id, score, quiz_score, practical_score, passed) values (${e.id}, 80, 80, 80, true)`;
    await sql`delete from evaluations where id = ${e.id}`;
    const [r] = await sql<{ n: number }[]>`select count(*)::int n from evaluation_results where evaluation_id = ${e.id}`;
    expect(r.n).toBe(0);
    const [p] = await sql<{ id: number }[]>`select id from projects order by id limit 1`;
    await sql`delete from projects where id = ${p.id}`;
    const [s] = await sql<{ n: number }[]>`select count(*)::int n from project_steps where project_id = ${p.id}`;
    expect(s.n).toBe(0);
  });

  it("active RLS sur toutes les tables et ferme l'accès aux rôles publics Supabase", async () => {
    const rows = await sql<{ relname: string; relrowsecurity: boolean }[]>`
      select c.relname, c.relrowsecurity from pg_class c join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = 'public' and c.relkind = 'r'`;
    expect(rows.length).toBeGreaterThanOrEqual(12);
    for (const r of rows) expect(r.relrowsecurity, r.relname).toBe(true);
    const policies = await sql`select * from pg_policies where schemaname = 'public'`;
    expect(policies).toHaveLength(0);

    // simulation du rôle « anon » de Supabase : aucun accès en lecture ni en écriture
    await sql.unsafe(`do $$ begin if not exists (select 1 from pg_roles where rolname = 'anon') then create role anon nologin; end if; end $$;`);
    await sql`grant usage on schema public to anon`;
    await sql.unsafe(`grant select on all tables in schema public to anon`); // même avec un GRANT, RLS bloque
    const rowsSeen = await sql.begin(async (tx) => {
      await tx`set local role anon`;
      return tx<{ n: number }[]>`select count(*)::int n from tasks`;
    });
    expect(rowsSeen[0].n).toBe(0);
    await expect(
      sql.begin(async (tx) => {
        await tx`set local role anon`;
        await tx`insert into journal_entries (learned) values ('intrusion')`;
      }),
    ).rejects.toThrow();
    await sql.unsafe(`revoke all on all tables in schema public from anon`);
  });

  it("réinitialise le programme sur demande", async () => {
    await seedDatabase(sql, { reset: true });
    expect(await isSeeded(sql)).toBe(true);
    const [c] = await sql<{ tasks: number; results: number; projects: number }[]>`
      select (select count(*)::int from tasks) tasks, (select count(*)::int from evaluation_results) results,
             (select count(*)::int from projects) projects`;
    expect(c).toEqual({ tasks: 468, results: 0, projects: 6 });
  });
});

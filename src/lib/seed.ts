import type postgres from "postgres";
import type { Sql } from "./db";
import { ALL_WEEKS, MODULES, buildAllTasks, buildEvaluations, moduleOfWeek } from "@/content/curriculum";
import { resolveResources } from "@/content/resources";
import { SKILLS } from "@/content/skills";
import { PROJECTS } from "@/content/projects";

/** Tables du programme et des données personnelles, dans l'ordre de suppression. */
const ALL_TABLES = [
  "evaluation_results",
  "evaluations",
  "study_sessions",
  "tasks",
  "lessons",
  "project_steps",
  "projects",
  "skills",
  "journal_entries",
  "weeks",
  "modules",
];

export async function isSeeded(sql: Sql): Promise<boolean> {
  const [row] = await sql<{ count: number }[]>`select count(*)::int as count from modules`;
  return row.count > 0;
}

/**
 * Insère le programme complet (modules, semaines, leçons, tâches, compétences,
 * projets, évaluations). Idempotent : ne fait rien si le programme existe déjà,
 * sauf si `reset` est vrai (toutes les données de progression sont alors effacées).
 */
export async function seedDatabase(sql: Sql, opts: { reset?: boolean } = {}): Promise<"seeded" | "skipped"> {
  return sql.begin(async (tx) => {
    // verrou applicatif : évite deux seeds simultanés
    await tx`select pg_advisory_xact_lock(424242)`;
    if (opts.reset) {
      await tx.unsafe(`truncate ${ALL_TABLES.join(", ")} restart identity cascade`);
    } else if (await isSeeded(tx as unknown as Sql)) {
      return "skipped" as const;
    }

    const moduleIds = new Map<number, number>();
    for (const m of MODULES) {
      const [row] = await tx<{ id: number }[]>`
        insert into modules (number, slug, title, description, objectives, start_week, end_week)
        values (${m.number}, ${m.slug}, ${m.title}, ${m.description}, ${m.objectives},
                ${m.weeks[0].number}, ${m.weeks[m.weeks.length - 1].number})
        returning id`;
      moduleIds.set(m.number, row.id);
    }

    const weekIds = new Map<number, number>();
    const lessonIds = new Map<string, number>(); // `${week}:${index}`
    for (const w of ALL_WEEKS) {
      const m = moduleOfWeek(w.number);
      const exercises = w.days.map((d) => d.practice[0]);
      const [row] = await tx<{ id: number }[]>`
        insert into weeks (module_id, number, title, objective, notions, exercises, validation_criteria)
        values (${moduleIds.get(m.number)!}, ${w.number}, ${w.title}, ${w.objective},
                ${w.notions}, ${exercises}, ${w.validation})
        returning id`;
      weekIds.set(w.number, row.id);
      for (const [i, l] of w.lessons.entries()) {
        const [lr] = await tx<{ id: number }[]>`
          insert into lessons (week_id, position, title, summary, resources)
          values (${row.id}, ${i + 1}, ${l.title}, ${l.summary},
                  ${tx.json(resolveResources(l.resources) as unknown as postgres.JSONValue)})
          returning id`;
        lessonIds.set(`${w.number}:${i}`, lr.id);
      }
    }

    for (const t of buildAllTasks()) {
      const m = moduleOfWeek(t.week);
      await tx`
        insert into tasks (week_id, module_id, lesson_id, day, position, kind, title, description,
                           estimated_minutes, priority, resources, validation_criteria, is_seed)
        values (${weekIds.get(t.week)!}, ${moduleIds.get(m.number)!},
                ${t.lessonIndex === null ? null : lessonIds.get(`${t.week}:${t.lessonIndex}`) ?? null},
                ${t.day}, ${t.position}, ${t.kind}, ${t.title}, ${t.description},
                ${t.estimatedMinutes}, ${t.priority},
                ${tx.json(t.resources as unknown as postgres.JSONValue)}, ${t.validationCriteria}, true)`;
    }

    for (const s of SKILLS) {
      await tx`
        insert into skills (slug, name, description, module_id, weeks)
        values (${s.slug}, ${s.name}, ${s.description}, ${moduleIds.get(s.module)!}, ${s.weeks})`;
    }

    for (const p of PROJECTS) {
      const [row] = await tx<{ id: number }[]>`
        insert into projects (module_id, name, description, objective, technologies)
        values (${moduleIds.get(p.module)!}, ${p.name}, ${p.description}, ${p.objective}, ${p.technologies})
        returning id`;
      for (const [i, step] of p.steps.entries()) {
        await tx`insert into project_steps (project_id, position, title) values (${row.id}, ${i + 1}, ${step})`;
      }
    }

    for (const e of buildEvaluations()) {
      await tx`
        insert into evaluations (key, kind, module_id, week_id, title, description, pass_score, questions, practical)
        values (${e.key}, ${e.kind}, ${moduleIds.get(e.module)!}, ${e.week === null ? null : weekIds.get(e.week)!},
                ${e.title}, ${e.description}, ${e.passScore},
                ${tx.json(e.questions as unknown as postgres.JSONValue)},
                ${tx.json(e.practical as unknown as postgres.JSONValue)})`;
    }

    await tx`insert into user_settings (id) values (1) on conflict (id) do nothing`;
    return "seeded" as const;
  });
}


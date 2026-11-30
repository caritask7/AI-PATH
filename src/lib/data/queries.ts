import "server-only";
import { getSql } from "@/lib/db";
import { plannedDate, todayIso } from "@/lib/calendar";
import type { Resource } from "@/content/resources";
import type { EvalPractical, EvalQuestion, Mistake } from "@/lib/scoring";
import type { ProgressEvaluation, ProgressModule, ProgressTask, TaskStatus } from "@/lib/progress";
import type { PriorityValue, ProjectStatusValue, TaskKindValue } from "@/lib/labels";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
export interface Settings {
  displayName: string;
  goal: string;
  startDate: string;
  dailyHours: number;
  daysPerWeek: number;
  showCompleted: boolean;
}

export interface ModuleRow {
  id: number;
  number: number;
  slug: string;
  title: string;
  description: string;
  objectives: string[];
  startWeek: number;
  endWeek: number;
}

export interface WeekRow {
  id: number;
  number: number;
  moduleId: number;
  moduleNumber: number;
  title: string;
  objective: string;
  notions: string[];
  exercises: string[];
  validationCriteria: string[];
}

export interface LessonRow {
  id: number;
  weekId: number;
  position: number;
  title: string;
  summary: string;
  resources: Resource[];
}

export interface TaskRow {
  id: number;
  weekId: number | null;
  weekNumber: number | null;
  moduleId: number | null;
  moduleNumber: number | null;
  moduleTitle: string | null;
  lessonId: number | null;
  lessonTitle: string | null;
  day: number | null;
  position: number;
  kind: TaskKindValue;
  title: string;
  description: string;
  estimatedMinutes: number;
  actualMinutes: number;
  priority: PriorityValue;
  status: TaskStatus;
  resources: Resource[];
  validationCriteria: string[];
  notes: string;
  isSeed: boolean;
  completedAt: Date | null;
  updatedAt: Date;
  /** calculée depuis la date de début */
  plannedDate: string | null;
}

export interface StudySessionRow {
  id: number;
  taskId: number | null;
  taskTitle: string | null;
  sessionDate: string;
  minutes: number;
  note: string;
  createdAt: Date;
}

export interface EvaluationRow {
  id: number;
  key: string;
  kind: "weekly" | "monthly";
  moduleId: number;
  moduleNumber: number;
  moduleTitle: string;
  weekId: number | null;
  weekNumber: number | null;
  title: string;
  description: string;
  passScore: number;
  questions: EvalQuestion[];
  practical: EvalPractical;
  attempts: number;
  bestScore: number | null;
  lastScore: number | null;
  passed: boolean;
  lastFailed: boolean;
  lastTakenAt: Date | null;
}

export interface EvaluationResultRow {
  id: number;
  evaluationId: number;
  evaluationTitle: string;
  takenAt: Date;
  score: number;
  quizScore: number;
  practicalScore: number;
  passed: boolean;
  answers: Record<string, number>;
  practicalChecks: boolean[];
  mistakes: Mistake[];
  recommendations: string[];
  comment: string;
}

export interface SkillRow {
  id: number;
  slug: string;
  name: string;
  description: string;
  moduleId: number;
  moduleNumber: number;
  moduleTitle: string;
  weeks: number[];
  notes: string;
}

export interface ProjectStepRow {
  id: number;
  projectId: number;
  position: number;
  title: string;
  done: boolean;
}

export interface ProjectRow {
  id: number;
  moduleId: number | null;
  moduleNumber: number | null;
  moduleTitle: string | null;
  name: string;
  description: string;
  objective: string;
  technologies: string[];
  status: ProjectStatusValue;
  startDate: string | null;
  dueDate: string | null;
  githubUrl: string;
  demoUrl: string;
  notes: string;
  steps: ProjectStepRow[];
}

export interface JournalEntryRow {
  id: number;
  entryDate: string;
  learned: string;
  achieved: string;
  difficulties: string;
  mistakes: string;
  toReview: string;
  observations: string;
  createdAt: Date;
  updatedAt: Date;
}

// ---------------------------------------------------------------------------
// Paramètres
// ---------------------------------------------------------------------------
export async function getSettings(): Promise<Settings> {
  const sql = getSql();
  const [row] = await sql<Settings[]>`
    select display_name, goal, start_date, daily_hours::float8 as daily_hours, days_per_week, show_completed
    from user_settings where id = 1`;
  if (row) return row;
  await sql`insert into user_settings (id) values (1) on conflict (id) do nothing`;
  return { displayName: "", goal: "", startDate: todayIso(), dailyHours: 3, daysPerWeek: 6, showCompleted: true };
}

// ---------------------------------------------------------------------------
// Programme
// ---------------------------------------------------------------------------
export async function getModules(): Promise<ModuleRow[]> {
  return getSql()<ModuleRow[]>`select * from modules order by number`;
}

export async function getWeeks(): Promise<WeekRow[]> {
  return getSql()<WeekRow[]>`
    select w.*, m.number as module_number from weeks w join modules m on m.id = w.module_id order by w.number`;
}

export async function getWeek(number: number): Promise<WeekRow | null> {
  const [row] = await getSql()<WeekRow[]>`
    select w.*, m.number as module_number from weeks w join modules m on m.id = w.module_id where w.number = ${number}`;
  return row ?? null;
}

export async function getLessons(weekId: number): Promise<LessonRow[]> {
  return getSql()<LessonRow[]>`select * from lessons where week_id = ${weekId} order by position`;
}

export async function getAllLessons(): Promise<(LessonRow & { weekNumber: number })[]> {
  return getSql()<(LessonRow & { weekNumber: number })[]>`
    select l.*, w.number as week_number from lessons l join weeks w on w.id = l.week_id order by w.number, l.position`;
}

// ---------------------------------------------------------------------------
// Tâches
// ---------------------------------------------------------------------------
type RawTask = Omit<TaskRow, "plannedDate">;

const withDate = (startDate: string) => (t: RawTask): TaskRow => ({
  ...t,
  plannedDate: t.weekNumber !== null && t.day !== null ? plannedDate(startDate, t.weekNumber, t.day) : null,
});

export async function getTasks(startDate: string): Promise<TaskRow[]> {
  const rows = await getSql()<RawTask[]>`
    select t.*, w.number as week_number, m.number as module_number, m.title as module_title, l.title as lesson_title
    from tasks t
    left join weeks w on w.id = t.week_id
    left join modules m on m.id = coalesce(t.module_id, w.module_id)
    left join lessons l on l.id = t.lesson_id
    order by w.number nulls last, t.day nulls last, t.position, t.id`;
  return rows.map(withDate(startDate));
}

export async function getTask(id: number, startDate: string): Promise<TaskRow | null> {
  const [row] = await getSql()<RawTask[]>`
    select t.*, w.number as week_number, m.number as module_number, m.title as module_title, l.title as lesson_title
    from tasks t
    left join weeks w on w.id = t.week_id
    left join modules m on m.id = coalesce(t.module_id, w.module_id)
    left join lessons l on l.id = t.lesson_id
    where t.id = ${id}`;
  return row ? withDate(startDate)(row) : null;
}

export async function getSessions(opts: { taskId?: number; limit?: number } = {}): Promise<StudySessionRow[]> {
  const sql = getSql();
  return sql<StudySessionRow[]>`
    select s.*, t.title as task_title from study_sessions s left join tasks t on t.id = s.task_id
    ${opts.taskId ? sql`where s.task_id = ${opts.taskId}` : sql``}
    order by s.session_date desc, s.id desc
    ${opts.limit ? sql`limit ${opts.limit}` : sql``}`;
}

export interface StudyTotals {
  totalMinutes: number;
  studyDays: number;
  lastSession: { date: string; taskId: number | null; taskTitle: string | null } | null;
}

export async function getStudyTotals(): Promise<StudyTotals> {
  const sql = getSql();
  const [totals] = await sql<{ totalMinutes: number; studyDays: number }[]>`
    select coalesce(sum(minutes), 0)::int as total_minutes, count(distinct session_date)::int as study_days
    from study_sessions`;
  const [last] = await sql<{ date: string; taskId: number | null; taskTitle: string | null }[]>`
    select s.session_date as date, s.task_id, t.title as task_title
    from study_sessions s left join tasks t on t.id = s.task_id
    order by s.session_date desc, s.id desc limit 1`;
  return { ...totals, lastSession: last ?? null };
}

/** Jours d'activité = jours avec une session d'étude OU une tâche terminée. */
export async function getActivityDays(): Promise<number> {
  const [row] = await getSql()<{ n: number }[]>`
    select count(*)::int as n from (
      select session_date as d from study_sessions
      union
      select (completed_at at time zone ${process.env.APP_TIMEZONE || "Europe/Paris"})::date from tasks where completed_at is not null
    ) x`;
  return row.n;
}

export async function getActivitySeries(): Promise<{ sessions: { date: string; minutes: number }[]; completions: { date: string }[] }> {
  const sql = getSql();
  const tz = process.env.APP_TIMEZONE || "Europe/Paris";
  const sessions = await sql<{ date: string; minutes: number }[]>`
    select session_date as date, sum(minutes)::int as minutes from study_sessions group by session_date`;
  const completions = await sql<{ date: string }[]>`
    select ((completed_at at time zone ${tz})::date)::text as date from tasks where completed_at is not null`;
  return { sessions, completions };
}

export async function getLastCompletedTask(): Promise<{ id: number; title: string; completedAt: Date } | null> {
  const [row] = await getSql()<{ id: number; title: string; completedAt: Date }[]>`
    select id, title, completed_at from tasks where completed_at is not null order by completed_at desc limit 1`;
  return row ?? null;
}

// ---------------------------------------------------------------------------
// Évaluations
// ---------------------------------------------------------------------------
export async function getEvaluations(): Promise<EvaluationRow[]> {
  return getSql()<EvaluationRow[]>`
    select e.*, m.number as module_number, m.title as module_title, w.number as week_number,
      coalesce(r.attempts, 0)::int as attempts,
      r.best_score::float8 as best_score,
      r.last_score::float8 as last_score,
      coalesce(r.passed, false) as passed,
      coalesce(not r.last_passed, false) as last_failed,
      r.last_taken_at
    from evaluations e
    join modules m on m.id = e.module_id
    left join weeks w on w.id = e.week_id
    left join lateral (
      select count(*) as attempts, max(score) as best_score, bool_or(passed) as passed,
        (array_agg(passed order by taken_at desc))[1] as last_passed,
        (array_agg(score order by taken_at desc))[1] as last_score,
        max(taken_at) as last_taken_at
      from evaluation_results where evaluation_id = e.id
    ) r on true
    order by m.number, (e.kind = 'monthly'), w.number`;
}

export async function getEvaluation(id: number): Promise<EvaluationRow | null> {
  const all = await getEvaluations();
  return all.find((e) => e.id === id) ?? null;
}

export async function getEvaluationResults(evaluationId?: number): Promise<EvaluationResultRow[]> {
  const sql = getSql();
  return sql<EvaluationResultRow[]>`
    select r.*, r.score::float8 as score, r.quiz_score::float8 as quiz_score,
      r.practical_score::float8 as practical_score, e.title as evaluation_title
    from evaluation_results r join evaluations e on e.id = r.evaluation_id
    ${evaluationId ? sql`where r.evaluation_id = ${evaluationId}` : sql``}
    order by r.taken_at desc`;
}

export async function getEvaluationResult(id: number): Promise<EvaluationResultRow | null> {
  const [row] = await getSql()<EvaluationResultRow[]>`
    select r.*, r.score::float8 as score, r.quiz_score::float8 as quiz_score,
      r.practical_score::float8 as practical_score, e.title as evaluation_title
    from evaluation_results r join evaluations e on e.id = r.evaluation_id where r.id = ${id}`;
  return row ?? null;
}

// ---------------------------------------------------------------------------
// Compétences, projets, journal
// ---------------------------------------------------------------------------
export async function getSkills(): Promise<SkillRow[]> {
  return getSql()<SkillRow[]>`
    select s.*, m.number as module_number, m.title as module_title
    from skills s join modules m on m.id = s.module_id order by m.number, s.id`;
}

export async function getProjects(): Promise<ProjectRow[]> {
  const sql = getSql();
  const projects = await sql<Omit<ProjectRow, "steps">[]>`
    select p.*, m.number as module_number, m.title as module_title
    from projects p left join modules m on m.id = p.module_id
    order by m.number nulls last, p.id`;
  const steps = await sql<ProjectStepRow[]>`select * from project_steps order by project_id, position, id`;
  return projects.map((p) => ({ ...p, steps: steps.filter((s) => s.projectId === p.id) }));
}

export async function getProject(id: number): Promise<ProjectRow | null> {
  return (await getProjects()).find((p) => p.id === id) ?? null;
}

export async function getJournalEntries(): Promise<JournalEntryRow[]> {
  return getSql()<JournalEntryRow[]>`select * from journal_entries order by entry_date desc, id desc`;
}

export async function getJournalEntry(id: number): Promise<JournalEntryRow | null> {
  const [row] = await getSql()<JournalEntryRow[]>`select * from journal_entries where id = ${id}`;
  return row ?? null;
}

// ---------------------------------------------------------------------------
// Données de progression (alimentent tous les calculs de lib/progress.ts)
// ---------------------------------------------------------------------------
export interface ProgressData {
  settings: Settings;
  today: string;
  tasks: TaskRow[];
  progressTasks: ProgressTask[];
  evaluations: EvaluationRow[];
  progressEvals: ProgressEvaluation[];
  modules: ModuleRow[];
  progressModules: ProgressModule[];
  skills: SkillRow[];
}

export async function getProgressData(): Promise<ProgressData> {
  const settings = await getSettings();
  const [tasks, evaluations, modules, skills] = await Promise.all([
    getTasks(settings.startDate),
    getEvaluations(),
    getModules(),
    getSkills(),
  ]);
  return {
    settings,
    today: todayIso(),
    tasks,
    progressTasks: tasks.map((t) => ({
      id: t.id,
      weekNumber: t.weekNumber,
      moduleNumber: t.moduleNumber,
      day: t.day,
      status: t.status,
      estimatedMinutes: t.estimatedMinutes,
      actualMinutes: t.actualMinutes,
    })),
    evaluations,
    progressEvals: evaluations.map((e) => ({
      id: e.id,
      kind: e.kind,
      moduleNumber: e.moduleNumber,
      weekNumber: e.weekNumber,
      passScore: e.passScore,
      attempts: e.attempts,
      bestScore: e.bestScore,
      passed: e.passed,
      lastFailed: e.lastFailed,
    })),
    modules,
    progressModules: modules.map((m) => ({ number: m.number, startWeek: m.startWeek, endWeek: m.endWeek })),
    skills,
  };
}

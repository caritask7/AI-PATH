/**
 * Calculs de progression — fonctions pures, sans accès à la base.
 * La progression est TOUJOURS dérivée de l'état réel des tâches et des évaluations,
 * jamais d'une valeur saisie manuellement.
 */
import { addDays, diffDays, plannedDate, weekRange } from "./calendar";

export type TaskStatus = "todo" | "in_progress" | "waiting" | "done";

export interface ProgressTask {
  id: number;
  weekNumber: number | null;
  moduleNumber: number | null;
  day: number | null;
  status: TaskStatus;
  estimatedMinutes: number;
  actualMinutes: number;
}

export interface ProgressEvaluation {
  id: number;
  kind: "weekly" | "monthly";
  moduleNumber: number;
  weekNumber: number | null;
  passScore: number;
  attempts: number;
  bestScore: number | null;
  /** au moins une tentative réussie */
  passed: boolean;
  /** la dernière tentative est un échec */
  lastFailed: boolean;
}

export interface ProgressModule {
  number: number;
  startWeek: number;
  endWeek: number;
}

/** Poids d'une évaluation dans la progression globale, en minutes équivalentes. */
export const EVAL_WEIGHT = { weekly: 120, monthly: 180 } as const;
/** Part de l'évaluation dans la progression d'une semaine. */
export const WEEK_EVAL_SHARE = 0.2;
export const MASTERY_SCORE = 80;

const ratio = (done: number, total: number) => (total > 0 ? done / total : 0);
export const pct = (r: number) => Math.round(r * 100);

/** Une tâche est planifiée si elle est rattachée à une semaine du programme. */
export const isScheduled = (t: ProgressTask) => t.weekNumber !== null && t.day !== null;

export function taskPlannedDate(startDate: string, t: ProgressTask): string | null {
  return isScheduled(t) ? plannedDate(startDate, t.weekNumber!, t.day!) : null;
}

export function isOverdue(startDate: string, today: string, t: ProgressTask): boolean {
  const d = taskPlannedDate(startDate, t);
  return d !== null && t.status !== "done" && d < today;
}

// ---------------------------------------------------------------------------
// Semaine
// ---------------------------------------------------------------------------
export interface WeekProgress {
  week: number;
  tasksTotal: number;
  tasksDone: number;
  minutesTotal: number;
  minutesDone: number;
  actualMinutes: number;
  evaluation: ProgressEvaluation | null;
  evalPassed: boolean;
  tasksComplete: boolean;
  /** semaine validée = toutes les tâches terminées ET évaluation réussie */
  validated: boolean;
  ratio: number;
}

export function weekProgress(week: number, tasks: ProgressTask[], evals: ProgressEvaluation[]): WeekProgress {
  const wt = tasks.filter((t) => t.weekNumber === week);
  const done = wt.filter((t) => t.status === "done");
  const minutesTotal = wt.reduce((s, t) => s + t.estimatedMinutes, 0);
  const minutesDone = done.reduce((s, t) => s + t.estimatedMinutes, 0);
  const evaluation = evals.find((e) => e.kind === "weekly" && e.weekNumber === week) ?? null;
  const evalPassed = evaluation?.passed ?? false;
  const tasksComplete = wt.length > 0 && done.length === wt.length;
  const evalShare = evaluation ? WEEK_EVAL_SHARE : 0;
  const r = (1 - evalShare) * ratio(minutesDone, minutesTotal) + evalShare * (evalPassed ? 1 : 0);
  return {
    week,
    tasksTotal: wt.length,
    tasksDone: done.length,
    minutesTotal,
    minutesDone,
    actualMinutes: wt.reduce((s, t) => s + t.actualMinutes, 0),
    evaluation,
    evalPassed,
    tasksComplete,
    validated: tasksComplete && (evaluation ? evalPassed : true),
    ratio: r,
  };
}

// ---------------------------------------------------------------------------
// Module
// ---------------------------------------------------------------------------
export interface ModuleProgress {
  module: number;
  weeks: WeekProgress[];
  exam: ProgressEvaluation | null;
  examPassed: boolean;
  weeksValidated: number;
  validated: boolean;
  ratio: number;
}

export function moduleProgress(mod: ProgressModule, tasks: ProgressTask[], evals: ProgressEvaluation[]): ModuleProgress {
  const weeks: WeekProgress[] = [];
  for (let w = mod.startWeek; w <= mod.endWeek; w++) weeks.push(weekProgress(w, tasks, evals));
  const exam = evals.find((e) => e.kind === "monthly" && e.moduleNumber === mod.number) ?? null;
  const examPassed = exam?.passed ?? false;
  const moduleTasks = tasks.filter((t) => t.weekNumber !== null && t.weekNumber >= mod.startWeek && t.weekNumber <= mod.endWeek);
  const moduleEvals = evals.filter((e) => e.moduleNumber === mod.number);
  const weeksValidated = weeks.filter((w) => w.validated).length;
  return {
    module: mod.number,
    weeks,
    exam,
    examPassed,
    weeksValidated,
    validated: weeksValidated === weeks.length && (exam ? examPassed : true),
    ratio: weightedRatio(moduleTasks, moduleEvals),
  };
}

/** (minutes terminées + poids des évaluations réussies) / (minutes planifiées + poids des évaluations). */
function weightedRatio(tasks: ProgressTask[], evals: ProgressEvaluation[]): number {
  const scheduled = tasks.filter(isScheduled);
  const total =
    scheduled.reduce((s, t) => s + t.estimatedMinutes, 0) + evals.reduce((s, e) => s + EVAL_WEIGHT[e.kind], 0);
  const done =
    scheduled.filter((t) => t.status === "done").reduce((s, t) => s + t.estimatedMinutes, 0) +
    evals.filter((e) => e.passed).reduce((s, e) => s + EVAL_WEIGHT[e.kind], 0);
  return ratio(done, total);
}

// ---------------------------------------------------------------------------
// Global
// ---------------------------------------------------------------------------
export interface GlobalProgress {
  ratio: number;
  tasksTotal: number;
  tasksDone: number;
  tasksRemaining: number;
  minutesPlanned: number;
  minutesDone: number;
  evalsTotal: number;
  evalsPassed: number;
}

/**
 * Progression globale. Les tâches personnelles non planifiées (sans semaine)
 * sont exclues pour ne pas pénaliser artificiellement la progression.
 */
export function globalProgress(tasks: ProgressTask[], evals: ProgressEvaluation[]): GlobalProgress {
  const scheduled = tasks.filter(isScheduled);
  const done = scheduled.filter((t) => t.status === "done");
  return {
    ratio: weightedRatio(tasks, evals),
    tasksTotal: scheduled.length,
    tasksDone: done.length,
    tasksRemaining: scheduled.length - done.length,
    minutesPlanned: scheduled.reduce((s, t) => s + t.estimatedMinutes, 0),
    minutesDone: done.reduce((s, t) => s + t.estimatedMinutes, 0),
    evalsTotal: evals.length,
    evalsPassed: evals.filter((e) => e.passed).length,
  };
}

// ---------------------------------------------------------------------------
// Rythme : ce qui est fait vs ce qui était prévu JUSQU'À AUJOURD'HUI
// ---------------------------------------------------------------------------
export interface Pace {
  /** minutes prévues AVANT aujourd'hui (les tâches du jour ne comptent pas encore) */
  expectedMinutes: number;
  /** minutes terminées parmi les tâches prévues jusqu'à aujourd'hui */
  doneMinutes: number;
  /** tâches prévues avant aujourd'hui et non terminées */
  overdueCount: number;
  /** 1 = parfaitement à jour ; null si rien n'était encore prévu */
  ratio: number | null;
  status: "ahead" | "on_track" | "behind" | "not_started";
}

export function pace(startDate: string, today: string, tasks: ProgressTask[]): Pace {
  const due = tasks.filter((t) => {
    const d = taskPlannedDate(startDate, t);
    return d !== null && d < today;
  });
  const expectedMinutes = due.reduce((s, t) => s + t.estimatedMinutes, 0);
  const doneMinutes = due.filter((t) => t.status === "done").reduce((s, t) => s + t.estimatedMinutes, 0);
  const overdueCount = tasks.filter((t) => isOverdue(startDate, today, t)).length;
  const aheadMinutes = tasks
    .filter((t) => {
      const d = taskPlannedDate(startDate, t);
      return d !== null && d >= today && t.status === "done";
    })
    .reduce((s, t) => s + t.estimatedMinutes, 0);
  if (expectedMinutes === 0) {
    return { expectedMinutes, doneMinutes, overdueCount, ratio: null, status: aheadMinutes > 0 ? "ahead" : "not_started" };
  }
  const r = (doneMinutes + aheadMinutes) / expectedMinutes;
  const status = overdueCount === 0 && aheadMinutes > 0 ? "ahead" : r >= 0.9 && overdueCount <= 3 ? "on_track" : "behind";
  return { expectedMinutes, doneMinutes, overdueCount, ratio: r, status };
}

// ---------------------------------------------------------------------------
// Temps restant estimé
// ---------------------------------------------------------------------------
export interface RemainingEstimate {
  remainingMinutes: number;
  studyDays: number;
  calendarDays: number;
  estimatedEndDate: string;
}

export function remainingEstimate(
  tasks: ProgressTask[],
  today: string,
  dailyHours: number,
  daysPerWeek: number,
): RemainingEstimate {
  const remainingMinutes = tasks
    .filter((t) => isScheduled(t) && t.status !== "done")
    .reduce((s, t) => s + Math.max(0, t.estimatedMinutes - t.actualMinutes), 0);
  const perDay = Math.max(30, dailyHours * 60);
  const studyDays = Math.ceil(remainingMinutes / perDay);
  const perWeek = Math.min(7, Math.max(1, daysPerWeek));
  const calendarDays = Math.ceil((studyDays / perWeek) * 7);
  // aujourd'hui compte comme premier jour d'étude
  return { remainingMinutes, studyDays, calendarDays, estimatedEndDate: addDays(today, Math.max(0, calendarDays - 1)) };
}

// ---------------------------------------------------------------------------
// Compétences
// ---------------------------------------------------------------------------
export type SkillLevel = "not_started" | "beginner" | "progressing" | "intermediate" | "mastered";

export const SKILL_LEVELS: SkillLevel[] = ["not_started", "beginner", "progressing", "intermediate", "mastered"];

export interface SkillInput {
  moduleNumber: number;
  weeks: number[];
}

export interface SkillProgress {
  level: SkillLevel;
  levelIndex: number;
  validated: boolean;
  needsReview: boolean;
  tasksRatio: number;
  weeklyPassed: number;
  weeklyTotal: number;
  examScore: number | null;
  ratio: number;
}

/**
 * Niveau d'une compétence :
 * - Non commencé : aucune tâche liée terminée et aucune évaluation tentée
 * - Débutant : des tâches liées sont terminées
 * - En progression : ≥ 50 % des tâches liées OU une évaluation liée tentée/réussie partiellement
 * - Intermédiaire : TOUTES les évaluations hebdo liées sont réussies
 * - Maîtrisé : Intermédiaire + examen du module réussi avec ≥ 80 %
 * Terminer des tâches sans réussir d'évaluation ne dépasse jamais « En progression ».
 */
export function skillProgress(skill: SkillInput, tasks: ProgressTask[], evals: ProgressEvaluation[]): SkillProgress {
  const st = tasks.filter((t) => t.weekNumber !== null && skill.weeks.includes(t.weekNumber));
  const tasksRatio = ratio(st.filter((t) => t.status === "done").length, st.length);
  const weekly = evals.filter((e) => e.kind === "weekly" && e.weekNumber !== null && skill.weeks.includes(e.weekNumber));
  const exam = evals.find((e) => e.kind === "monthly" && e.moduleNumber === skill.moduleNumber) ?? null;
  const weeklyPassed = weekly.filter((e) => e.passed).length;
  const anyAttempt = weekly.some((e) => e.attempts > 0) || (exam?.attempts ?? 0) > 0;
  const examScore = exam?.bestScore ?? null;

  let level: SkillLevel = "not_started";
  if (tasksRatio > 0 || anyAttempt) level = "beginner";
  if (tasksRatio >= 0.5 || weeklyPassed > 0) level = "progressing";
  if (weekly.length > 0 && weeklyPassed === weekly.length) level = "intermediate";
  if (level === "intermediate" && exam?.passed && (examScore ?? 0) >= MASTERY_SCORE) level = "mastered";

  const related = exam ? [...weekly, exam] : weekly;
  const needsReview = related.some((e) => e.lastFailed);
  const levelIndex = SKILL_LEVELS.indexOf(level);
  return {
    level,
    levelIndex,
    validated: level === "intermediate" || level === "mastered",
    needsReview,
    tasksRatio,
    weeklyPassed,
    weeklyTotal: weekly.length,
    examScore,
    ratio: levelIndex / (SKILL_LEVELS.length - 1),
  };
}

// ---------------------------------------------------------------------------
// Alertes
// ---------------------------------------------------------------------------
export type AlertKind = "task_overdue" | "week_incomplete" | "evaluation_missing" | "skill_review";

export interface Alert {
  kind: AlertKind;
  severity: "warning" | "danger";
  message: string;
  href: string;
}

export interface AlertsInput {
  startDate: string;
  today: string;
  tasks: ProgressTask[];
  evals: ProgressEvaluation[];
  modules: ProgressModule[];
  skills: (SkillInput & { name: string; slug: string })[];
}

/** Date limite d'une évaluation : jour 6 de sa semaine (hebdo) ou de la dernière semaine du module (examen). */
export function evaluationDueDate(startDate: string, e: ProgressEvaluation, modules: ProgressModule[]): string | null {
  if (e.kind === "weekly" && e.weekNumber !== null) return plannedDate(startDate, e.weekNumber, 6);
  const m = modules.find((x) => x.number === e.moduleNumber);
  return m ? plannedDate(startDate, m.endWeek, 6) : null;
}

export function computeAlerts(input: AlertsInput): Alert[] {
  const { startDate, today, tasks, evals, modules, skills } = input;
  const alerts: Alert[] = [];

  const overdue = tasks.filter((t) => isOverdue(startDate, today, t));
  if (overdue.length > 0) {
    alerts.push({
      kind: "task_overdue",
      severity: overdue.length > 6 ? "danger" : "warning",
      message: `${overdue.length} tâche${overdue.length > 1 ? "s" : ""} en retard`,
      href: "/tasks?view=overdue",
    });
  }

  const weeks = new Set(tasks.filter(isScheduled).map((t) => t.weekNumber!));
  for (const w of [...weeks].sort((a, b) => a - b)) {
    if (weekRange(startDate, w).end >= today) continue;
    const wp = weekProgress(w, tasks, evals);
    if (!wp.validated) {
      const reason = !wp.tasksComplete ? `${wp.tasksTotal - wp.tasksDone} tâche(s) restante(s)` : "évaluation non réussie";
      alerts.push({
        kind: "week_incomplete",
        severity: "warning",
        message: `Semaine ${w} non validée — ${reason}`,
        href: `/roadmap/${w}`,
      });
    }
  }

  for (const e of evals) {
    const due = evaluationDueDate(startDate, e, modules);
    if (due && due < today && e.attempts === 0) {
      alerts.push({
        kind: "evaluation_missing",
        severity: "danger",
        message:
          e.kind === "weekly"
            ? `Évaluation de la semaine ${e.weekNumber} non réalisée (échéance ${diffDays(due, today)} j dépassée)`
            : `Examen du module ${e.moduleNumber} non réalisé`,
        href: `/evaluations/${e.id}`,
      });
    }
  }

  for (const s of skills) {
    const sp = skillProgress(s, tasks, evals);
    if (sp.needsReview) {
      alerts.push({
        kind: "skill_review",
        severity: "warning",
        message: `Compétence à réviser : ${s.name}`,
        href: `/skills#${s.slug}`,
      });
    }
  }
  return alerts;
}

// ---------------------------------------------------------------------------
// Historique hebdomadaire (graphique)
// ---------------------------------------------------------------------------
export interface WeeklyHistoryPoint {
  label: string;
  start: string;
  minutes: number;
  tasksDone: number;
}

/** Minutes étudiées et tâches terminées sur les `count` dernières semaines calendaires du programme. */
export function weeklyHistory(
  startDate: string,
  today: string,
  sessions: { date: string; minutes: number }[],
  completions: { date: string }[],
  count = 8,
): WeeklyHistoryPoint[] {
  const elapsed = Math.max(0, diffDays(startDate, today));
  const currentIdx = Math.floor(elapsed / 7);
  const firstIdx = Math.max(0, currentIdx - count + 1);
  const points: WeeklyHistoryPoint[] = [];
  for (let i = firstIdx; i <= currentIdx; i++) {
    const start = addDays(startDate, i * 7);
    const end = addDays(start, 6);
    points.push({
      label: `S${i + 1}`,
      start,
      minutes: sessions.filter((s) => s.date >= start && s.date <= end).reduce((a, s) => a + s.minutes, 0),
      tasksDone: completions.filter((c) => c.date >= start && c.date <= end).length,
    });
  }
  return points;
}

import { module1 } from "./modules/m1-python";
import { module2 } from "./modules/m2-data";
import { module3 } from "./modules/m3-ml";
import { module4 } from "./modules/m4-dl";
import { module5 } from "./modules/m5-ai-eng";
import { module6 } from "./modules/m6-mlops";
import { resolveResources, type Resource } from "./resources";
import type { ModuleDef, PracticalDef, WeekDef } from "./types";

export const MODULES: ModuleDef[] = [module1, module2, module3, module4, module5, module6];

/** Organisation quotidienne : 45 min théorie, 1 h 30 pratique, 45 min projet / révision. */
export const DAILY_SPLIT = { theory: 45, practice: 90, wrap: 45 } as const;
export const STUDY_DAYS_PER_WEEK = 6;
export const TOTAL_WEEKS = 26;

export type TaskKind = "theory" | "practice" | "project" | "evaluation" | "custom";
export type Priority = "low" | "medium" | "high";

export interface SeedTask {
  week: number;
  day: number;
  position: number;
  kind: TaskKind;
  title: string;
  description: string;
  estimatedMinutes: number;
  priority: Priority;
  lessonIndex: number | null;
  resources: Resource[];
  validationCriteria: string[];
}

export interface SeedQuestion {
  q: string;
  options: string[];
  answer: number;
  explanation: string;
  week: number;
  lesson: string;
}

export interface SeedEvaluation {
  key: string;
  kind: "weekly" | "monthly";
  module: number;
  week: number | null;
  title: string;
  description: string;
  passScore: number;
  questions: SeedQuestion[];
  practical: PracticalDef;
}

const CRITERIA = {
  theory: [
    "Je peux expliquer la notion en 3 phrases sans regarder mes notes",
    "J'ai noté au moins 3 idées clés",
  ],
  practice: [
    "Le code s'exécute sans erreur",
    "Le résultat correspond à l'énoncé",
    "Le code est sauvegardé et versionné",
  ],
  project: [
    "Le travail est documenté (README ou journal)",
    "Les notions à revoir sont identifiées",
  ],
  review: [
    "Les notes de la semaine sont relues",
    "Les exercices ratés ont été refaits",
  ],
};

export const PASS_SCORE = 70;
export const MASTERY_SCORE = 80;

function lessonResources(week: WeekDef, index: number): Resource[] {
  const lesson = week.lessons[index];
  return lesson ? resolveResources(lesson.resources) : [];
}

export function moduleOfWeek(weekNumber: number): ModuleDef {
  const m = MODULES.find((mod) => mod.weeks.some((w) => w.number === weekNumber));
  if (!m) throw new Error(`Semaine inconnue : ${weekNumber}`);
  return m;
}

export function isLastWeekOfModule(weekNumber: number): boolean {
  const m = moduleOfWeek(weekNumber);
  return m.weeks[m.weeks.length - 1].number === weekNumber;
}

/** Génère les 18 tâches (6 jours × 3) d'une semaine. */
export function buildWeekTasks(week: WeekDef): SeedTask[] {
  const tasks: SeedTask[] = [];
  week.days.forEach((d, i) => {
    const day = i + 1;
    const res = lessonResources(week, d.lesson);
    tasks.push(
      {
        week: week.number, day, position: 1, kind: "theory",
        title: d.learn[0], description: d.learn[1],
        estimatedMinutes: DAILY_SPLIT.theory, priority: "medium",
        lessonIndex: d.lesson, resources: res, validationCriteria: CRITERIA.theory,
      },
      {
        week: week.number, day, position: 2, kind: "practice",
        title: d.practice[0], description: d.practice[1],
        estimatedMinutes: DAILY_SPLIT.practice, priority: "high",
        lessonIndex: d.lesson, resources: res, validationCriteria: d.criteria ?? CRITERIA.practice,
      },
      {
        week: week.number, day, position: 3, kind: "project",
        title: d.wrap[0], description: d.wrap[1],
        estimatedMinutes: DAILY_SPLIT.wrap, priority: "medium",
        lessonIndex: d.lesson, resources: res, validationCriteria: CRITERIA.project,
      },
    );
  });

  // Jour 6 : révision + évaluation (+ examen en fin de module)
  const allRes = week.lessons.flatMap((l) => resolveResources(l.resources));
  const uniqueRes = allRes.filter((r, i) => allRes.findIndex((x) => x.url === r.url) === i);
  const weeklyEval: SeedTask = {
    week: week.number, day: 6, position: 2, kind: "evaluation",
    title: `Évaluation hebdomadaire — Semaine ${week.number}`,
    description: `Passer l'évaluation de la semaine ${week.number} (QCM + exercice pratique) dans l'onglet Évaluations. Score requis : ${PASS_SCORE} %.`,
    estimatedMinutes: DAILY_SPLIT.practice, priority: "high",
    lessonIndex: null, resources: [],
    validationCriteria: [`Évaluation réussie avec au moins ${PASS_SCORE} %`, "Les erreurs ont été relues et comprises"],
  };
  if (isLastWeekOfModule(week.number)) {
    const m = moduleOfWeek(week.number);
    tasks.push(
      { ...weeklyEval, position: 1, estimatedMinutes: DAILY_SPLIT.theory },
      {
        week: week.number, day: 6, position: 2, kind: "evaluation",
        title: `Examen du module ${m.number} — ${m.title}`,
        description: `Passer l'examen de fin de module dans l'onglet Évaluations. Score requis : ${PASS_SCORE} % (${MASTERY_SCORE} % pour valider la maîtrise des compétences).`,
        estimatedMinutes: DAILY_SPLIT.practice, priority: "high",
        lessonIndex: null, resources: [],
        validationCriteria: [`Examen réussi avec au moins ${PASS_SCORE} %`, "Le projet du module est présenté"],
      },
    );
  } else {
    tasks.push(
      {
        week: week.number, day: 6, position: 1, kind: "theory",
        title: `Révision de la semaine ${week.number}`,
        description: "Relire les notes et fiches mémo de la semaine, refaire les exercices ratés et lister les notions encore floues.",
        estimatedMinutes: DAILY_SPLIT.theory, priority: "medium",
        lessonIndex: null, resources: uniqueRes, validationCriteria: CRITERIA.review,
      },
      weeklyEval,
    );
  }
  tasks.push({
    week: week.number, day: 6, position: 3, kind: "project",
    title: week.wrap6[0], description: week.wrap6[1],
    estimatedMinutes: DAILY_SPLIT.wrap, priority: "medium",
    lessonIndex: null, resources: [], validationCriteria: CRITERIA.project,
  });
  return tasks;
}

export function buildAllTasks(): SeedTask[] {
  return MODULES.flatMap((m) => m.weeks.flatMap(buildWeekTasks));
}

export function buildEvaluations(): SeedEvaluation[] {
  const evals: SeedEvaluation[] = [];
  for (const m of MODULES) {
    for (const w of m.weeks) {
      evals.push({
        key: `week-${w.number}`,
        kind: "weekly",
        module: m.number,
        week: w.number,
        title: `Évaluation — Semaine ${w.number} : ${w.title}`,
        description: w.objective,
        passScore: PASS_SCORE,
        questions: w.quiz.map((q) => ({
          q: q.q, options: q.options, answer: q.answer, explanation: q.explanation,
          week: w.number, lesson: w.lessons[q.lesson]?.title ?? w.title,
        })),
        practical: w.practical,
      });
    }
    // Examen : 2 questions par semaine du module (les plus synthétiques : index 1 et 4)
    const questions: SeedQuestion[] = m.weeks.flatMap((w) =>
      [1, 4].map((i) => w.quiz[i]).filter(Boolean).map((q) => ({
        q: q.q, options: q.options, answer: q.answer, explanation: q.explanation,
        week: w.number, lesson: w.lessons[q.lesson]?.title ?? w.title,
      })),
    );
    evals.push({
      key: `module-${m.number}`,
      kind: "monthly",
      module: m.number,
      week: null,
      title: m.exam.title,
      description: m.exam.description,
      passScore: PASS_SCORE,
      questions,
      practical: m.exam.practical,
    });
  }
  return evals;
}

export const ALL_WEEKS: WeekDef[] = MODULES.flatMap((m) => m.weeks);

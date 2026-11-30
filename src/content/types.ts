import type { ResourceKey } from "./resources";

/** [titre, description] */
export type TaskText = readonly [string, string];

export interface LessonDef {
  title: string;
  summary: string;
  resources: ResourceKey[];
}

/** Plan d'un jour de travail (jours 1 à 5). Le jour 6 est généré (révision + évaluation). */
export interface DayDef {
  /** index de la leçon (dans `lessons`) à laquelle le jour se rattache */
  lesson: number;
  /** 45 min — apprentissage théorique */
  learn: TaskText;
  /** 1 h 30 — exercices et pratique */
  practice: TaskText;
  /** 45 min — projet, révision et documentation */
  wrap: TaskText;
  /** critères spécifiques pour l'exercice du jour (sinon critères génériques) */
  criteria?: string[];
}

export interface QuizQuestion {
  q: string;
  options: string[];
  /** index de la bonne réponse */
  answer: number;
  explanation: string;
  /** index de la leçon concernée (pour les recommandations de révision) */
  lesson: number;
}

export interface PracticalDef {
  instructions: string;
  criteria: string[];
}

export interface WeekDef {
  number: number;
  title: string;
  objective: string;
  notions: string[];
  lessons: LessonDef[];
  days: [DayDef, DayDef, DayDef, DayDef, DayDef];
  /** tâche de clôture du jour 6 (45 min) */
  wrap6: TaskText;
  validation: string[];
  practical: PracticalDef;
  quiz: QuizQuestion[];
}

export interface ModuleDef {
  number: number;
  slug: string;
  title: string;
  description: string;
  objectives: string[];
  weeks: WeekDef[];
  exam: { title: string; description: string; practical: PracticalDef };
}

export interface ProjectDef {
  module: number;
  name: string;
  description: string;
  objective: string;
  technologies: string[];
  steps: string[];
}

export interface SkillDef {
  slug: string;
  name: string;
  description: string;
  module: number;
  weeks: number[];
}

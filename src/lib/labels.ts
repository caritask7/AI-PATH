import type { Tone } from "@/components/ui/badge";

export const TASK_STATUSES = ["todo", "in_progress", "waiting", "done"] as const;
export type TaskStatusValue = (typeof TASK_STATUSES)[number];
export const TASK_STATUS_LABEL: Record<TaskStatusValue, string> = {
  todo: "À faire",
  in_progress: "En cours",
  waiting: "En attente",
  done: "Terminée",
};
export const TASK_STATUS_TONE: Record<TaskStatusValue, Tone> = {
  todo: "neutral",
  in_progress: "accent",
  waiting: "warning",
  done: "success",
};

export const PRIORITIES = ["low", "medium", "high"] as const;
export type PriorityValue = (typeof PRIORITIES)[number];
export const PRIORITY_LABEL: Record<PriorityValue, string> = { low: "Basse", medium: "Moyenne", high: "Haute" };
export const PRIORITY_TONE: Record<PriorityValue, Tone> = { low: "neutral", medium: "info", high: "warning" };

export const TASK_KINDS = ["theory", "practice", "project", "evaluation", "custom"] as const;
export type TaskKindValue = (typeof TASK_KINDS)[number];
export const TASK_KIND_LABEL: Record<TaskKindValue, string> = {
  theory: "Théorie",
  practice: "Pratique",
  project: "Projet / révision",
  evaluation: "Évaluation",
  custom: "Personnelle",
};

export const PROJECT_STATUSES = ["not_started", "in_progress", "paused", "done"] as const;
export type ProjectStatusValue = (typeof PROJECT_STATUSES)[number];
export const PROJECT_STATUS_LABEL: Record<ProjectStatusValue, string> = {
  not_started: "À démarrer",
  in_progress: "En cours",
  paused: "En pause",
  done: "Terminé",
};
export const PROJECT_STATUS_TONE: Record<ProjectStatusValue, Tone> = {
  not_started: "neutral",
  in_progress: "accent",
  paused: "warning",
  done: "success",
};

export const SKILL_LEVEL_LABEL = {
  not_started: "Non commencé",
  beginner: "Débutant",
  progressing: "En progression",
  intermediate: "Intermédiaire",
  mastered: "Maîtrisé",
} as const;
export const SKILL_LEVEL_TONE: Record<keyof typeof SKILL_LEVEL_LABEL, Tone> = {
  not_started: "neutral",
  beginner: "info",
  progressing: "accent",
  intermediate: "success",
  mastered: "success",
};

export const DAY_NAMES = ["Jour 1", "Jour 2", "Jour 3", "Jour 4", "Jour 5", "Jour 6", "Repos"];

export const JOURNAL_FIELDS = [
  { name: "learned", label: "Ce que j'ai appris" },
  { name: "achieved", label: "Ce que j'ai réussi à faire" },
  { name: "difficulties", label: "Difficultés rencontrées" },
  { name: "mistakes", label: "Erreurs importantes" },
  { name: "toReview", label: "Notions à revoir" },
  { name: "observations", label: "Observations personnelles" },
] as const;

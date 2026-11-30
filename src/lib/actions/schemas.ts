import { z } from "zod";
import { PRIORITIES, PROJECT_STATUSES, TASK_STATUSES } from "@/lib/labels";
import { isIsoDate } from "@/lib/calendar";

const isoDate = z.string().refine(isIsoDate, "Date invalide (format AAAA-MM-JJ)");
const optionalIsoDate = z.union([z.literal(""), isoDate]).transform((v) => (v === "" ? null : v));
const optionalUrl = z
  .union([z.literal(""), z.url({ protocol: /^https?$/, message: "URL invalide (http ou https)" })])
  .transform((v) => v);

export const taskSchema = z
  .object({
    title: z.string().trim().min(1, "Le titre est obligatoire").max(200, "200 caractères maximum"),
    description: z.string().max(5000).default(""),
    week: z.union([z.literal(""), z.coerce.number().int().min(1).max(26)]).transform((v) => (v === "" ? null : v)),
    day: z.union([z.literal(""), z.coerce.number().int().min(1).max(7)]).transform((v) => (v === "" ? null : v)),
    estimatedMinutes: z.coerce.number().int("Nombre entier attendu").min(5, "5 minutes minimum").max(720, "12 h maximum"),
    priority: z.enum(PRIORITIES),
    status: z.enum(TASK_STATUSES),
    validationCriteria: z.array(z.string().max(300)).max(20),
    resources: z.array(z.object({ title: z.string().min(1).max(200), url: z.url({ protocol: /^https?$/ }) })).max(20),
    notes: z.string().max(10000).default(""),
  })
  .refine((v) => (v.week === null) === (v.day === null), {
    message: "Choisis la semaine ET le jour, ou aucun des deux (tâche non planifiée)",
    path: ["day"],
  });

export const sessionSchema = z.object({
  taskId: z.coerce.number().int().positive().nullable(),
  sessionDate: isoDate,
  minutes: z.coerce.number().int("Nombre entier attendu").min(1, "1 minute minimum").max(720, "12 h maximum"),
  note: z.string().max(1000).default(""),
});

export const projectSchema = z
  .object({
    name: z.string().trim().min(1, "Le nom est obligatoire").max(200),
    description: z.string().max(5000).default(""),
    objective: z.string().max(5000).default(""),
    technologies: z.array(z.string().trim().min(1).max(60)).max(30),
    status: z.enum(PROJECT_STATUSES),
    startDate: optionalIsoDate,
    dueDate: optionalIsoDate,
    githubUrl: optionalUrl,
    demoUrl: optionalUrl,
    notes: z.string().max(10000).default(""),
  })
  .refine((v) => !v.startDate || !v.dueDate || v.dueDate >= v.startDate, {
    message: "La date de fin doit être postérieure à la date de début",
    path: ["dueDate"],
  });

export const journalSchema = z
  .object({
    entryDate: isoDate,
    learned: z.string().max(10000),
    achieved: z.string().max(10000),
    difficulties: z.string().max(10000),
    mistakes: z.string().max(10000),
    toReview: z.string().max(10000),
    observations: z.string().max(10000),
  })
  .refine(
    (v) => [v.learned, v.achieved, v.difficulties, v.mistakes, v.toReview, v.observations].some((s) => s.trim().length > 0),
    { message: "Remplis au moins une rubrique", path: ["learned"] },
  );

export const settingsSchema = z.object({
  displayName: z.string().trim().max(80),
  goal: z.string().trim().max(1000),
  startDate: isoDate,
  dailyHours: z.coerce.number().min(0.5, "30 minutes minimum").max(12, "12 h maximum"),
  daysPerWeek: z.coerce.number().int().min(1).max(7),
  showCompleted: z.boolean(),
});

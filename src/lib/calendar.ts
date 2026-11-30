/**
 * Calendrier du programme. Toutes les dates sont des chaînes "YYYY-MM-DD"
 * calculées à partir de la date de début (paramètres) — aucune date codée en dur.
 *
 * Semaine n, jour d (1..7) → startDate + (n-1)*7 + (d-1). Le jour 7 est le jour de repos.
 */
export const TOTAL_WEEKS = 26;
export const REST_DAY = 7;
export const APP_TIMEZONE = process.env.APP_TIMEZONE || "Europe/Paris";

const ISO_RE = /^\d{4}-\d{2}-\d{2}$/;

export function isIsoDate(value: string): boolean {
  if (!ISO_RE.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

export function addDays(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Nombre de jours entre a et b (b - a). */
export function diffDays(a: string, b: string): number {
  const ms = Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`);
  return Math.round(ms / 86_400_000);
}

/** Date du jour dans le fuseau de l'application. */
export function todayIso(now: Date = new Date(), timeZone: string = APP_TIMEZONE): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

export function plannedDate(startDate: string, week: number, day: number): string {
  return addDays(startDate, (week - 1) * 7 + (day - 1));
}

export function weekRange(startDate: string, week: number): { start: string; end: string } {
  return { start: plannedDate(startDate, week, 1), end: plannedDate(startDate, week, 7) };
}

export function programEndDate(startDate: string): string {
  return plannedDate(startDate, TOTAL_WEEKS, 7);
}

export type ProgramPhase = "before" | "running" | "finished";

export interface ProgramPosition {
  phase: ProgramPhase;
  /** semaine courante, bornée à [1, 26] */
  week: number;
  /** jour dans la semaine (1..7) ; 0 si le programme n'a pas commencé */
  day: number;
  /** nombre de jours écoulés depuis le début (0 le premier jour) */
  elapsedDays: number;
}

export function programPosition(startDate: string, today: string): ProgramPosition {
  const elapsed = diffDays(startDate, today);
  if (elapsed < 0) return { phase: "before", week: 1, day: 0, elapsedDays: elapsed };
  const week = Math.floor(elapsed / 7) + 1;
  if (week > TOTAL_WEEKS) return { phase: "finished", week: TOTAL_WEEKS, day: 7, elapsedDays: elapsed };
  return { phase: "running", week, day: (elapsed % 7) + 1, elapsedDays: elapsed };
}

/** Convertit une date en (semaine, jour) du programme, ou null si hors programme. */
export function dateToWeekDay(startDate: string, date: string): { week: number; day: number } | null {
  const elapsed = diffDays(startDate, date);
  if (elapsed < 0) return null;
  const week = Math.floor(elapsed / 7) + 1;
  if (week > TOTAL_WEEKS) return null;
  return { week, day: (elapsed % 7) + 1 };
}

const DATE_FMT = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", timeZone: "UTC" });
const DATE_LONG_FMT = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
const DATE_FULL_FMT = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export function formatDate(iso: string): string {
  return DATE_FMT.format(new Date(`${iso}T00:00:00Z`));
}

export function formatDateLong(iso: string): string {
  return DATE_LONG_FMT.format(new Date(`${iso}T00:00:00Z`));
}

export function formatDateFull(iso: string): string {
  return DATE_FULL_FMT.format(new Date(`${iso}T00:00:00Z`));
}

export function formatMinutes(minutes: number): string {
  const m = Math.max(0, Math.round(minutes));
  const h = Math.floor(m / 60);
  const r = m % 60;
  if (h === 0) return `${r} min`;
  if (r === 0) return `${h} h`;
  return `${h} h ${String(r).padStart(2, "0")}`;
}

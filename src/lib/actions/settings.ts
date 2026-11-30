"use server";

import { revalidatePath } from "next/cache";
import { getSql } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { seedDatabase } from "@/lib/seed";
import { fromZodError, str, type ActionState } from "./common";
import { settingsSchema } from "./schemas";

export async function updateSettings(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAuth();
  const parsed = settingsSchema.safeParse({
    displayName: str(fd, "displayName"),
    goal: str(fd, "goal"),
    startDate: str(fd, "startDate"),
    dailyHours: str(fd, "dailyHours"),
    daysPerWeek: str(fd, "daysPerWeek"),
    showCompleted: fd.get("showCompleted") === "on",
  });
  if (!parsed.success) return fromZodError(parsed.error);
  const v = parsed.data;
  await getSql()`
    insert into user_settings (id, display_name, goal, start_date, daily_hours, days_per_week, show_completed)
    values (1, ${v.displayName}, ${v.goal}, ${v.startDate}, ${v.dailyHours}, ${v.daysPerWeek}, ${v.showCompleted})
    on conflict (id) do update set display_name = excluded.display_name, goal = excluded.goal,
      start_date = excluded.start_date, daily_hours = excluded.daily_hours,
      days_per_week = excluded.days_per_week, show_completed = excluded.show_completed`;
  revalidatePath("/", "layout");
  return { ok: true, message: "Paramètres enregistrés." };
}

export async function resetProgram(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAuth();
  if (str(fd, "confirm") !== "RÉINITIALISER") {
    return { ok: false, fieldErrors: { confirm: "Tape exactement RÉINITIALISER pour confirmer." } };
  }
  await seedDatabase(getSql(), { reset: true });
  revalidatePath("/", "layout");
  return { ok: true, message: "Programme réinitialisé : toute la progression a été effacée." };
}

export async function updateSkillNotes(id: number, _prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAuth();
  const notes = str(fd, "notes");
  if (notes.length > 5000) return { ok: false, error: "5 000 caractères maximum." };
  await getSql()`update skills set notes = ${notes} where id = ${id}`;
  revalidatePath("/skills");
  return { ok: true, message: "Notes enregistrées." };
}

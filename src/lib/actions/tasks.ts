"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getSql } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { todayIso } from "@/lib/calendar";
import { TASK_STATUSES, type TaskStatusValue } from "@/lib/labels";
import { fromZodError, lines, str, type ActionState } from "./common";
import { sessionSchema, taskSchema } from "./schemas";

function revalidateAll() {
  revalidatePath("/", "layout");
}

/** Ressources saisies sous la forme « Titre | https://… », une par ligne. */
function parseResources(text: string) {
  return lines(text).map((l) => {
    const [title, ...rest] = l.split("|");
    const url = rest.join("|").trim();
    return url ? { title: title.trim(), url } : { title: l, url: l };
  });
}

function parseTaskForm(fd: FormData) {
  return taskSchema.safeParse({
    title: str(fd, "title"),
    description: str(fd, "description"),
    week: str(fd, "week"),
    day: str(fd, "day"),
    estimatedMinutes: str(fd, "estimatedMinutes"),
    priority: str(fd, "priority"),
    status: str(fd, "status"),
    validationCriteria: lines(str(fd, "validationCriteria")),
    resources: parseResources(str(fd, "resources")),
    notes: str(fd, "notes"),
  });
}

async function moduleIdForWeek(week: number | null): Promise<number | null> {
  if (week === null) return null;
  const [row] = await getSql()<{ moduleId: number }[]>`select module_id from weeks where number = ${week}`;
  return row?.moduleId ?? null;
}

export async function createTask(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAuth();
  const parsed = parseTaskForm(fd);
  if (!parsed.success) return fromZodError(parsed.error);
  const v = parsed.data;
  const sql = getSql();
  const moduleId = await moduleIdForWeek(v.week);
  const [row] = await sql<{ id: number }[]>`
    insert into tasks (week_id, module_id, day, position, kind, title, description, estimated_minutes, priority,
                       status, resources, validation_criteria, notes, is_seed)
    values ((select id from weeks where number = ${v.week}), ${moduleId}, ${v.day},
            (select coalesce(max(position), 0) + 1 from tasks where week_id = (select id from weeks where number = ${v.week}) and day = ${v.day}),
            'custom', ${v.title}, ${v.description}, ${v.estimatedMinutes}, ${v.priority}, ${v.status},
            ${sql.json(v.resources)}, ${v.validationCriteria}, ${v.notes}, false)
    returning id`;
  revalidateAll();
  redirect(`/tasks/${row.id}?created=1`);
}

export async function updateTask(id: number, _prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAuth();
  const parsed = parseTaskForm(fd);
  if (!parsed.success) return fromZodError(parsed.error);
  const v = parsed.data;
  const sql = getSql();
  const moduleId = await moduleIdForWeek(v.week);
  const result = await sql`
    update tasks set
      week_id = (select id from weeks where number = ${v.week}),
      module_id = ${moduleId},
      day = ${v.day},
      title = ${v.title},
      description = ${v.description},
      estimated_minutes = ${v.estimatedMinutes},
      priority = ${v.priority},
      status = ${v.status},
      resources = ${sql.json(v.resources)},
      validation_criteria = ${v.validationCriteria},
      notes = ${v.notes}
    where id = ${id}`;
  if (result.count === 0) return { ok: false, error: "Tâche introuvable." };
  revalidateAll();
  redirect(`/tasks/${id}?saved=1`);
}

export async function setTaskStatus(id: number, status: TaskStatusValue): Promise<ActionState> {
  await requireAuth();
  if (!TASK_STATUSES.includes(status)) return { ok: false, error: "Statut invalide." };
  const result = await getSql()`update tasks set status = ${status} where id = ${id}`;
  if (result.count === 0) return { ok: false, error: "Tâche introuvable." };
  revalidateAll();
  return { ok: true };
}

export async function saveTaskNotes(id: number, _prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAuth();
  const notes = str(fd, "notes");
  if (notes.length > 10000) return { ok: false, error: "10 000 caractères maximum." };
  await getSql()`update tasks set notes = ${notes} where id = ${id}`;
  revalidateAll();
  return { ok: true, message: "Notes enregistrées." };
}

export async function deleteTask(id: number): Promise<void> {
  await requireAuth();
  await getSql()`delete from tasks where id = ${id}`;
  revalidateAll();
  redirect("/tasks?deleted=1");
}

export async function logSession(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAuth();
  const taskIdRaw = str(fd, "taskId");
  const parsed = sessionSchema.safeParse({
    taskId: taskIdRaw === "" ? null : taskIdRaw,
    sessionDate: str(fd, "sessionDate") || todayIso(),
    minutes: str(fd, "minutes"),
    note: str(fd, "note"),
  });
  if (!parsed.success) return fromZodError(parsed.error);
  const v = parsed.data;
  const sql = getSql();
  await sql.begin(async (tx) => {
    await tx`insert into study_sessions (task_id, session_date, minutes, note)
             values (${v.taskId}, ${v.sessionDate}, ${v.minutes}, ${v.note})`;
    // une tâche « À faire » sur laquelle on travaille passe « En cours »
    if (v.taskId !== null) await tx`update tasks set status = 'in_progress' where id = ${v.taskId} and status = 'todo'`;
  });
  revalidateAll();
  return { ok: true, message: `${v.minutes} min enregistrées.` };
}

export async function deleteSession(id: number): Promise<ActionState> {
  await requireAuth();
  await getSql()`delete from study_sessions where id = ${id}`;
  revalidateAll();
  return { ok: true };
}

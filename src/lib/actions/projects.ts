"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getSql } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { fromZodError, str, type ActionState } from "./common";
import { projectSchema } from "./schemas";

function parseProject(fd: FormData) {
  return projectSchema.safeParse({
    name: str(fd, "name"),
    description: str(fd, "description"),
    objective: str(fd, "objective"),
    technologies: str(fd, "technologies").split(",").map((s) => s.trim()).filter(Boolean),
    status: str(fd, "status"),
    startDate: str(fd, "startDate"),
    dueDate: str(fd, "dueDate"),
    githubUrl: str(fd, "githubUrl"),
    demoUrl: str(fd, "demoUrl"),
    notes: str(fd, "notes"),
  });
}

export async function updateProject(id: number, _prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAuth();
  const parsed = parseProject(fd);
  if (!parsed.success) return fromZodError(parsed.error);
  const v = parsed.data;
  const r = await getSql()`
    update projects set name = ${v.name}, description = ${v.description}, objective = ${v.objective},
      technologies = ${v.technologies}, status = ${v.status}, start_date = ${v.startDate}, due_date = ${v.dueDate},
      github_url = ${v.githubUrl}, demo_url = ${v.demoUrl}, notes = ${v.notes}
    where id = ${id}`;
  if (r.count === 0) return { ok: false, error: "Projet introuvable." };
  revalidatePath("/", "layout");
  return { ok: true, message: "Projet enregistré." };
}

export async function createProject(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAuth();
  const parsed = parseProject(fd);
  if (!parsed.success) return fromZodError(parsed.error);
  const v = parsed.data;
  const [row] = await getSql()<{ id: number }[]>`
    insert into projects (name, description, objective, technologies, status, start_date, due_date, github_url, demo_url, notes)
    values (${v.name}, ${v.description}, ${v.objective}, ${v.technologies}, ${v.status}, ${v.startDate}, ${v.dueDate},
            ${v.githubUrl}, ${v.demoUrl}, ${v.notes})
    returning id`;
  revalidatePath("/", "layout");
  redirect(`/projects/${row.id}`);
}

export async function deleteProject(id: number): Promise<void> {
  await requireAuth();
  await getSql()`delete from projects where id = ${id}`;
  revalidatePath("/", "layout");
  redirect("/projects");
}

export async function addStep(projectId: number, _prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAuth();
  const title = str(fd, "title");
  if (!title) return { ok: false, fieldErrors: { title: "Intitulé obligatoire" } };
  if (title.length > 200) return { ok: false, fieldErrors: { title: "200 caractères maximum" } };
  await getSql()`
    insert into project_steps (project_id, position, title)
    values (${projectId}, (select coalesce(max(position), 0) + 1 from project_steps where project_id = ${projectId}), ${title})`;
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function toggleStep(stepId: number, done: boolean): Promise<ActionState> {
  await requireAuth();
  const sql = getSql();
  await sql.begin(async (tx) => {
    const [step] = await tx<{ projectId: number }[]>`update project_steps set done = ${done} where id = ${stepId} returning project_id`;
    if (!step) return;
    // le statut suit l'avancement : démarré dès la 1re étape, terminé quand toutes le sont
    const [agg] = await tx<{ total: number; done: number }[]>`
      select count(*)::int as total, count(*) filter (where done)::int as done from project_steps where project_id = ${step.projectId}`;
    if (agg.total > 0 && agg.done === agg.total) {
      await tx`update projects set status = 'done', due_date = coalesce(due_date, current_date) where id = ${step.projectId}`;
    } else if (agg.done > 0) {
      await tx`update projects set status = 'in_progress', start_date = coalesce(start_date, current_date)
               where id = ${step.projectId} and status in ('not_started', 'done')`;
    }
  });
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function deleteStep(stepId: number): Promise<ActionState> {
  await requireAuth();
  await getSql()`delete from project_steps where id = ${stepId}`;
  revalidatePath("/", "layout");
  return { ok: true };
}

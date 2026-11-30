import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, Clock, ExternalLink, Pencil } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/progress";
import { DeleteSessionButton, DeleteTaskButton, NotesForm, StatusPicker, TimeLogger } from "@/components/tasks/task-actions";
import { getEvaluations, getSessions, getSettings, getTask } from "@/lib/data/queries";
import { formatDate, formatDateLong, formatMinutes, todayIso } from "@/lib/calendar";
import { PRIORITY_LABEL, PRIORITY_TONE, TASK_KIND_LABEL } from "@/lib/labels";
import { capitalize } from "@/lib/utils";
import { RichText } from "@/components/ui/rich-text";

export const metadata = { title: "Tâche" };

export default async function TaskPage(props: PageProps<"/tasks/[id]">) {
  const { id } = await props.params;
  const sp = await props.searchParams;
  const taskId = Number(id);
  if (!Number.isInteger(taskId)) notFound();
  const settings = await getSettings();
  const task = await getTask(taskId, settings.startDate);
  if (!task) notFound();
  const sessions = await getSessions({ taskId });
  const today = todayIso();
  const overdue = task.plannedDate !== null && task.status !== "done" && task.plannedDate < today;

  // Les tâches d'évaluation renvoient vers l'évaluation correspondante
  let evaluationHref: string | null = null;
  if (task.kind === "evaluation") {
    const evals = await getEvaluations();
    const ev = task.title.startsWith("Examen")
      ? evals.find((e) => e.kind === "monthly" && e.moduleNumber === task.moduleNumber)
      : evals.find((e) => e.kind === "weekly" && e.weekNumber === task.weekNumber);
    if (ev) evaluationHref = `/evaluations/${ev.id}`;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-2 text-[13px]">
        <Link href={task.weekNumber ? `/roadmap/${task.weekNumber}` : "/tasks"} className="inline-flex items-center gap-1.5 text-muted hover:text-text">
          <ArrowLeft className="h-4 w-4" aria-hidden /> {task.weekNumber ? `Semaine ${task.weekNumber}` : "Mes tâches"}
        </Link>
        <div className="flex gap-2">
          <ButtonLink href={`/tasks/${task.id}/edit`} variant="secondary" size="sm">
            <Pencil className="h-3.5 w-3.5" aria-hidden /> Modifier
          </ButtonLink>
          <DeleteTaskButton id={task.id} />
        </div>
      </div>

      {(sp.saved || sp.created) && (
        <p role="status" className="rounded-lg bg-success-soft px-3 py-2 text-sm text-success">
          {sp.created ? "Tâche créée." : "Tâche enregistrée."}
        </p>
      )}

      <header>
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge tone="accent">{TASK_KIND_LABEL[task.kind]}</Badge>
          <Badge tone={PRIORITY_TONE[task.priority]}>Priorité {PRIORITY_LABEL[task.priority].toLowerCase()}</Badge>
          {task.moduleTitle && <Badge>Module {task.moduleNumber} · {task.moduleTitle}</Badge>}
          {overdue && <Badge tone="danger">En retard</Badge>}
        </div>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight">{task.title}</h1>
        <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-[13px] text-muted">
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="h-4 w-4 text-faint" aria-hidden />
            {task.plannedDate ? `${capitalize(formatDateLong(task.plannedDate))} · semaine ${task.weekNumber}, jour ${task.day}` : "Non planifiée"}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-4 w-4 text-faint" aria-hidden />
            {formatMinutes(task.actualMinutes)} passées / {formatMinutes(task.estimatedMinutes)} estimées
          </span>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Statut</CardTitle>
            </CardHeader>
            <CardContent>
              <StatusPicker id={task.id} status={task.status} />
              {evaluationHref && (
                <ButtonLink href={evaluationHref} className="mt-4 w-full sm:w-auto">
                  Ouvrir l&apos;évaluation
                </ButtonLink>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-line text-sm leading-relaxed text-text">{task.description ? <RichText text={task.description} /> : "—"}</p>
              {task.lessonTitle && <p className="mt-3 text-[13px] text-faint">Leçon associée : {task.lessonTitle}</p>}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Critères de validation</CardTitle>
            </CardHeader>
            <CardContent>
              {task.validationCriteria.length ? (
                <ul className="space-y-2 text-sm text-muted">
                  {task.validationCriteria.map((c) => (
                    <li key={c} className="flex gap-2">
                      <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent" aria-hidden />
                      <span><RichText text={c} /></span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-faint">Aucun critère défini.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Ressources</CardTitle>
            </CardHeader>
            <CardContent>
              {task.resources.length ? (
                <ul className="space-y-2">
                  {task.resources.map((r) => (
                    <li key={r.url}>
                      <a href={r.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-start gap-2 text-sm text-accent-text hover:underline">
                        <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
                        <span>
                          {r.title}
                          {r.source && <span className="text-faint"> · {r.source}</span>}
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-faint">Aucune ressource associée.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Notes personnelles</CardTitle>
            </CardHeader>
            <CardContent>
              <NotesForm id={task.id} notes={task.notes} />
            </CardContent>
          </Card>
        </div>

        <aside className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Temps consacré</CardTitle>
              <span className="text-xs text-faint tabular-nums">
                {formatMinutes(task.actualMinutes)} / {formatMinutes(task.estimatedMinutes)}
              </span>
            </CardHeader>
            <CardContent className="space-y-4">
              <ProgressBar
                value={task.actualMinutes / task.estimatedMinutes}
                tone={task.actualMinutes > task.estimatedMinutes ? "warning" : "accent"}
                label="Temps passé par rapport à l'estimation"
              />
              <TimeLogger taskId={task.id} today={today} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Historique</CardTitle>
            </CardHeader>
            <CardContent>
              {sessions.length ? (
                <ul className="divide-y divide-border">
                  {sessions.map((s) => (
                    <li key={s.id} className="flex items-center justify-between gap-2 py-2 text-[13px]">
                      <span className="min-w-0">
                        <span className="text-text">{formatMinutes(s.minutes)}</span>
                        <span className="text-faint"> · {formatDate(s.sessionDate)}</span>
                        {s.note && <span className="block truncate text-xs text-faint">{s.note}</span>}
                      </span>
                      <DeleteSessionButton id={s.id} />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-faint">Aucune session enregistrée.</p>
              )}
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}

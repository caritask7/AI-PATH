import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, ClipboardCheck, Coffee, ExternalLink, Target } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/progress";
import { TaskListRow } from "@/components/tasks/task-row";
import { getLessons, getProgressData, getWeek } from "@/lib/data/queries";
import { pct, weekProgress } from "@/lib/progress";
import { formatDate, formatDateLong, formatMinutes, plannedDate, weekRange } from "@/lib/calendar";
import { capitalize, cn } from "@/lib/utils";

export async function generateMetadata(props: PageProps<"/roadmap/[week]">) {
  const { week } = await props.params;
  return { title: `Semaine ${week}` };
}

export default async function WeekPage(props: PageProps<"/roadmap/[week]">) {
  const { week: weekParam } = await props.params;
  const number = Number(weekParam);
  if (!Number.isInteger(number) || number < 1 || number > 26) notFound();
  const week = await getWeek(number);
  if (!week) notFound();

  const data = await getProgressData();
  const lessons = await getLessons(week.id);
  const { settings, today, tasks, progressTasks, progressEvals, modules } = data;
  const mod = modules.find((m) => m.number === week.moduleNumber)!;
  const wp = weekProgress(number, progressTasks, progressEvals);
  const weekTasks = tasks.filter((t) => t.weekNumber === number);
  const range = weekRange(settings.startDate, number);
  const evaluation = data.evaluations.find((e) => e.kind === "weekly" && e.weekNumber === number);
  const exam = mod.endWeek === number ? data.evaluations.find((e) => e.kind === "monthly" && e.moduleNumber === mod.number) : undefined;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-2 text-[13px]">
        <Link href="/roadmap" className="inline-flex items-center gap-1.5 text-muted hover:text-text">
          <ArrowLeft className="h-4 w-4" aria-hidden /> Parcours
        </Link>
        <div className="flex gap-1">
          {number > 1 && (
            <ButtonLink href={`/roadmap/${number - 1}`} variant="ghost" size="sm" aria-label="Semaine précédente">
              <ArrowLeft className="h-4 w-4" aria-hidden /> S{number - 1}
            </ButtonLink>
          )}
          {number < 26 && (
            <ButtonLink href={`/roadmap/${number + 1}`} variant="ghost" size="sm" aria-label="Semaine suivante">
              S{number + 1} <ArrowRight className="h-4 w-4" aria-hidden />
            </ButtonLink>
          )}
        </div>
      </div>

      <header className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <p className="text-[12px] font-medium uppercase tracking-wider text-faint">
            Module {mod.number} · {mod.title} · Semaine {number}
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">{week.title}</h1>
          <p className="mt-1 text-sm text-muted">
            Du {formatDate(range.start)} au {formatDate(range.end)} · 6 jours de travail + 1 jour de repos
          </p>
        </div>
        <Card className="w-full shrink-0 p-4 lg:w-72">
          <div className="flex items-center justify-between">
            <span className="text-[13px] text-muted">Progression</span>
            {wp.validated ? <Badge tone="success">Semaine validée</Badge> : <span className="text-sm font-semibold tabular-nums">{pct(wp.ratio)}%</span>}
          </div>
          <ProgressBar value={wp.ratio} className="mt-2" tone={wp.validated ? "success" : "accent"} label="Progression de la semaine" />
          <ul className="mt-3 space-y-1 text-xs text-muted">
            <li className="flex items-center gap-2">
              <CheckCircle2 className={cn("h-3.5 w-3.5", wp.tasksComplete ? "text-success" : "text-faint")} aria-hidden />
              Tâches : {wp.tasksDone}/{wp.tasksTotal}
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className={cn("h-3.5 w-3.5", wp.evalPassed ? "text-success" : "text-faint")} aria-hidden />
              Évaluation pratique {wp.evalPassed ? "réussie" : "à réussir"}
            </li>
            <li className="text-faint">Temps passé : {formatMinutes(wp.actualMinutes)} / {formatMinutes(wp.minutesTotal)} prévues</li>
          </ul>
        </Card>
      </header>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-4 w-4 text-accent-text" aria-hidden /> Objectif
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-relaxed text-text">{week.objective}</p>
              <h3 className="mt-4 text-[12px] font-medium uppercase tracking-wider text-faint">Notions à apprendre</h3>
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {week.notions.map((n) => (
                  <li key={n} className="rounded-md border border-border bg-bg-subtle px-2 py-1 text-[13px] text-muted">
                    {n}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {/* Programme jour par jour */}
          <section aria-label="Programme jour par jour" className="space-y-4">
            {[1, 2, 3, 4, 5, 6, 7].map((day) => {
              const date = plannedDate(settings.startDate, number, day);
              const dayTasks = weekTasks.filter((t) => t.day === day);
              const isToday = date === today;
              if (day === 7) {
                return (
                  <Card key={day} className={cn("flex items-center gap-3 p-4 text-sm text-muted", isToday && "border-accent/40")}>
                    <Coffee className="h-4 w-4 text-faint" aria-hidden />
                    <span>
                      <span className="font-medium text-text">{capitalize(formatDateLong(date))}</span> · Jour de repos ou de révision légère
                    </span>
                  </Card>
                );
              }
              return (
                <Card key={day} className={cn(isToday && "border-accent/40")}>
                  <div className="flex items-center justify-between px-4 pt-3 pb-2">
                    <h3 className="text-[13px] font-medium text-text">
                      Jour {day} · <span className="text-muted">{capitalize(formatDateLong(date))}</span>
                    </h3>
                    {isToday && <Badge tone="accent">Aujourd&apos;hui</Badge>}
                  </div>
                  {dayTasks.length > 0 ? (
                    <ul className="divide-y divide-border border-t border-border">
                      {dayTasks.map((t) => (
                        <TaskListRow key={t.id} task={t} today={today} showDate={false} compact />
                      ))}
                    </ul>
                  ) : (
                    <p className="border-t border-border px-4 py-3 text-sm text-faint">Aucune tâche ce jour.</p>
                  )}
                </Card>
              );
            })}
          </section>
        </div>

        <aside className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-accent-text" aria-hidden /> Leçons et ressources
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              {lessons.map((l) => (
                <div key={l.id}>
                  <h3 className="text-sm font-medium text-text">
                    {l.position}. {l.title}
                  </h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-muted">{l.summary}</p>
                  <ul className="mt-2 space-y-1">
                    {l.resources.map((r) => (
                      <li key={r.url}>
                        <a
                          href={r.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-start gap-1.5 text-[13px] text-accent-text hover:underline"
                        >
                          <ExternalLink className="mt-0.5 h-3 w-3 shrink-0" aria-hidden />
                          <span>
                            {r.title} <span className="text-faint">· {r.source}</span>
                          </span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Exercices de la semaine</CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="list-decimal space-y-1.5 pl-5 text-[13px] text-muted">
                {week.exercises.map((e) => (
                  <li key={e}>{e}</li>
                ))}
              </ol>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ClipboardCheck className="h-4 w-4 text-accent-text" aria-hidden /> Critères de validation
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-1.5 text-[13px] text-muted">
                {week.validationCriteria.map((c) => (
                  <li key={c} className="flex gap-2">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent" aria-hidden />
                    {c}
                  </li>
                ))}
              </ul>
              {evaluation && (
                <ButtonLink href={`/evaluations/${evaluation.id}`} variant={evaluation.passed ? "secondary" : "primary"} size="sm" className="w-full">
                  {evaluation.passed
                    ? `Évaluation réussie (${evaluation.bestScore} %)`
                    : evaluation.attempts > 0
                      ? `Repasser l'évaluation (meilleur : ${evaluation.bestScore} %)`
                      : "Passer l'évaluation de la semaine"}
                </ButtonLink>
              )}
              {exam && (
                <ButtonLink href={`/evaluations/${exam.id}`} variant="secondary" size="sm" className="w-full">
                  {exam.passed ? `Examen réussi (${exam.bestScore} %)` : "Passer l'examen du module"}
                </ButtonLink>
              )}
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}

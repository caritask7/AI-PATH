import Link from "next/link";
import { CheckCircle2, Circle, FolderKanban, GraduationCap } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ProgressBar } from "@/components/ui/progress";
import { PageHeader } from "@/components/ui/misc";
import { getProgressData, getProjects, getWeeks } from "@/lib/data/queries";
import { moduleProgress, pct } from "@/lib/progress";
import { formatDate, programPosition, weekRange } from "@/lib/calendar";
import { cn } from "@/lib/utils";

export const metadata = { title: "Mon parcours" };

export default async function RoadmapPage() {
  const data = await getProgressData();
  const [weeks, projects] = await Promise.all([getWeeks(), getProjects()]);
  const { settings, today, modules, progressTasks, progressEvals } = data;
  const position = programPosition(settings.startDate, today);

  return (
    <div>
      <PageHeader
        title="Mon parcours"
        description={`6 modules · 26 semaines · 6 jours de 3 h par semaine · du ${formatDate(settings.startDate)} au ${formatDate(weekRange(settings.startDate, 26).end)}`}
      />

      <div className="space-y-6">
        {modules.map((m) => {
          const mp = moduleProgress({ number: m.number, startWeek: m.startWeek, endWeek: m.endWeek }, progressTasks, progressEvals);
          const project = projects.find((p) => p.moduleId === m.id);
          const moduleWeeks = weeks.filter((w) => w.moduleNumber === m.number);
          const isCurrent = position.phase === "running" && position.week >= m.startWeek && position.week <= m.endWeek;
          return (
            <Card key={m.id} id={`module-${m.number}`} className={cn("overflow-hidden", isCurrent && "border-accent/40")}>
              <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[12px] font-medium uppercase tracking-wider text-faint">
                      Module {m.number} · semaines {m.startWeek}–{m.endWeek}
                    </span>
                    {isCurrent && <Badge tone="accent">En cours</Badge>}
                    {mp.validated && <Badge tone="success">Validé</Badge>}
                  </div>
                  <h2 className="mt-1 text-lg font-semibold tracking-tight">{m.title}</h2>
                  <p className="mt-1 max-w-3xl text-sm text-muted">{m.description}</p>
                </div>
                <div className="w-full shrink-0 sm:w-48">
                  <div className="flex items-baseline justify-between text-xs text-faint">
                    <span>Progression</span>
                    <span className="text-sm font-semibold text-text tabular-nums">{pct(mp.ratio)}%</span>
                  </div>
                  <ProgressBar value={mp.ratio} className="mt-2" tone={mp.validated ? "success" : "accent"} label={`Progression du module ${m.number}`} />
                  <p className="mt-2 text-xs text-faint">
                    {mp.weeksValidated}/{mp.weeks.length} semaines validées · examen {mp.examPassed ? "réussi" : "à passer"}
                  </p>
                </div>
              </div>

              <details className="group border-t border-border px-5 py-3">
                <summary className="cursor-pointer list-none text-[13px] text-muted hover:text-text">
                  <span className="group-open:hidden">Afficher les objectifs du module</span>
                  <span className="hidden group-open:inline">Masquer les objectifs</span>
                </summary>
                <ul className="mt-3 grid gap-1.5 text-sm text-muted sm:grid-cols-2">
                  {m.objectives.map((o) => (
                    <li key={o} className="flex gap-2">
                      <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent" aria-hidden />
                      {o}
                    </li>
                  ))}
                </ul>
              </details>

              <div className="grid gap-px border-t border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
                {moduleWeeks.map((w) => {
                  const wp = mp.weeks.find((x) => x.week === w.number)!;
                  const range = weekRange(settings.startDate, w.number);
                  const current = position.phase === "running" && position.week === w.number;
                  const late = range.end < today && !wp.validated;
                  return (
                    <Link
                      key={w.id}
                      href={`/roadmap/${w.number}`}
                      className={cn("group flex flex-col gap-2 bg-surface p-4 transition-colors hover:bg-surface-hover", current && "bg-accent-soft/40")}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-faint">
                          Semaine {w.number} · {formatDate(range.start)}
                        </span>
                        {wp.validated ? (
                          <CheckCircle2 className="h-4 w-4 text-success" aria-label="Semaine validée" />
                        ) : late ? (
                          <Badge tone="warning">Non validée</Badge>
                        ) : current ? (
                          <Badge tone="accent">Cette semaine</Badge>
                        ) : (
                          <Circle className="h-4 w-4 text-faint" aria-hidden />
                        )}
                      </div>
                      <span className="text-sm font-medium leading-snug text-text group-hover:text-accent-text">{w.title}</span>
                      <ProgressBar value={wp.ratio} tone={wp.validated ? "success" : "accent"} label={`Progression semaine ${w.number}`} />
                      <span className="text-xs text-faint">
                        {wp.tasksDone}/{wp.tasksTotal} tâches · éval. {wp.evalPassed ? "✓" : "—"}
                      </span>
                    </Link>
                  );
                })}
              </div>

              <div className="flex flex-wrap gap-x-6 gap-y-2 border-t border-border px-5 py-3 text-[13px]">
                {project && (
                  <Link href={`/projects/${project.id}`} className="inline-flex items-center gap-2 text-muted hover:text-text">
                    <FolderKanban className="h-4 w-4 text-faint" aria-hidden />
                    Projet : {project.name}
                  </Link>
                )}
                {mp.exam && (
                  <Link href={`/evaluations/${mp.exam.id}`} className="inline-flex items-center gap-2 text-muted hover:text-text">
                    <GraduationCap className="h-4 w-4 text-faint" aria-hidden />
                    Examen du module {mp.examPassed ? "· réussi" : ""}
                  </Link>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

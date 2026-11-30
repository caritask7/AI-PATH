import Link from "next/link";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ProgressBar, ProgressRing } from "@/components/ui/progress";
import { PageHeader, Stat } from "@/components/ui/misc";
import { WeeklyChart } from "@/components/dashboard/weekly-chart";
import { TimeLogger, DeleteSessionButton } from "@/components/tasks/task-actions";
import { getActivitySeries, getProgressData, getProjects, getSessions, getStudyTotals } from "@/lib/data/queries";
import {
  computeAlerts, globalProgress, moduleProgress, pace, pct, remainingEstimate, skillProgress, weekProgress, weeklyHistory,
} from "@/lib/progress";
import { diffDays, formatDate, formatMinutes, programEndDate, programPosition } from "@/lib/calendar";
import { SKILL_LEVEL_LABEL } from "@/lib/labels";
import { cn } from "@/lib/utils";

export const metadata = { title: "Progression" };

const PACE_LABEL = { ahead: "En avance", on_track: "Dans les temps", behind: "En retard", not_started: "À jour" } as const;
const PACE_TONE = { ahead: "success", on_track: "success", behind: "warning", not_started: "neutral" } as const;

export default async function ProgressPage() {
  const data = await getProgressData();
  const { settings, today, progressTasks, progressEvals, modules, progressModules, skills } = data;
  const [totals, series, projects, sessions] = await Promise.all([getStudyTotals(), getActivitySeries(), getProjects(), getSessions({ limit: 10 })]);

  const g = globalProgress(progressTasks, progressEvals);
  const rhythm = pace(settings.startDate, today, progressTasks);
  const remaining = remainingEstimate(progressTasks, today, settings.dailyHours, settings.daysPerWeek);
  const plannedEnd = programEndDate(settings.startDate);
  const slip = diffDays(plannedEnd, remaining.estimatedEndDate);
  const position = programPosition(settings.startDate, today);
  const alerts = computeAlerts({
    startDate: settings.startDate, today, tasks: progressTasks, evals: progressEvals, modules: progressModules,
    skills: skills.map((s) => ({ name: s.name, slug: s.slug, moduleNumber: s.moduleNumber, weeks: s.weeks })),
  });
  const history = weeklyHistory(settings.startDate, today, series.sessions, series.completions, 26).map((p) => ({
    label: p.label, hours: Math.round((p.minutes / 60) * 10) / 10, tasksDone: p.tasksDone,
  }));

  return (
    <div className="space-y-8">
      <PageHeader title="Progression" description="Tous les indicateurs sont calculés à partir de tes tâches terminées et de tes évaluations réussies." />

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="flex items-center gap-4 p-4 sm:col-span-2 lg:col-span-1">
          <ProgressRing value={g.ratio} size={84} stroke={7}>
            <span className="text-lg font-semibold tabular-nums">{pct(g.ratio)}%</span>
          </ProgressRing>
          <div>
            <p className="text-[12px] font-medium text-muted">Progression globale</p>
            <p className="mt-1 text-xs text-faint">
              {g.tasksDone}/{g.tasksTotal} tâches · {g.evalsPassed}/{g.evalsTotal} évaluations
            </p>
          </div>
        </Card>
        <Stat label="Heures effectuées" value={formatMinutes(totals.totalMinutes)} hint={`${formatMinutes(g.minutesDone)} de tâches terminées`} />
        <Stat
          label="Temps restant estimé"
          value={formatMinutes(remaining.remainingMinutes)}
          hint={`≈ ${remaining.studyDays} jours d'étude à ${settings.dailyHours} h/jour`}
        />
        <Stat
          label="Fin estimée"
          value={formatDate(remaining.estimatedEndDate)}
          hint={slip > 0 ? `${slip} j après la fin prévue (${formatDate(plannedEnd)})` : `Fin prévue : ${formatDate(plannedEnd)}`}
        />
      </section>

      <Card className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Badge tone={PACE_TONE[rhythm.status]}>{PACE_LABEL[rhythm.status]}</Badge>
          <p className="text-sm text-muted">
            {rhythm.ratio === null
              ? "Aucune tâche n'était encore prévue."
              : `${formatMinutes(rhythm.doneMinutes)} réalisées sur ${formatMinutes(rhythm.expectedMinutes)} prévues jusqu'à aujourd'hui (${pct(Math.min(rhythm.ratio, 9.99))} %).`}
          </p>
        </div>
        {rhythm.overdueCount > 0 && (
          <Link href="/tasks?view=overdue" className="text-sm text-warning hover:underline">
            {rhythm.overdueCount} tâche(s) en retard →
          </Link>
        )}
      </Card>

      {/* Alertes */}
      <section id="alertes" className="scroll-mt-20">
        <h2 className="mb-3 text-[13px] font-semibold uppercase tracking-wider text-faint">Alertes ({alerts.length})</h2>
        {alerts.length ? (
          <Card>
            <ul className="divide-y divide-border">
              {alerts.map((a) => (
                <li key={a.message}>
                  <Link href={a.href} className="flex items-center gap-3 px-4 py-3 text-sm hover:bg-surface-hover/50">
                    <AlertTriangle className={cn("h-4 w-4 shrink-0", a.severity === "danger" ? "text-danger" : "text-warning")} aria-hidden />
                    <span className="text-text">{a.message}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        ) : (
          <p className="flex items-center gap-2 text-sm text-success">
            <CheckCircle2 className="h-4 w-4" aria-hidden /> Aucune alerte : tout est à jour.
          </p>
        )}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Par module</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {modules.map((m) => {
              const mp = moduleProgress({ number: m.number, startWeek: m.startWeek, endWeek: m.endWeek }, progressTasks, progressEvals);
              return (
                <Link key={m.id} href={`/roadmap#module-${m.number}`} className="block">
                  <div className="flex items-center justify-between text-[13px]">
                    <span className="text-text">
                      {m.number}. {m.title}
                    </span>
                    <span className="flex items-center gap-2 tabular-nums text-muted">
                      {mp.validated && <CheckCircle2 className="h-3.5 w-3.5 text-success" aria-label="Module validé" />}
                      {pct(mp.ratio)}%
                    </span>
                  </div>
                  <ProgressBar value={mp.ratio} className="mt-1.5" tone={mp.validated ? "success" : "accent"} label={`Module ${m.number}`} />
                </Link>
              );
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Par semaine</CardTitle>
            <span className="flex items-center gap-3 text-[11px] text-faint">
              <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-success" /> validée</span>
              <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-accent" /> en cours</span>
            </span>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 gap-1.5 sm:grid-cols-9">
              {Array.from({ length: 26 }, (_, i) => i + 1).map((w) => {
                const wp = weekProgress(w, progressTasks, progressEvals);
                const current = position.phase === "running" && position.week === w;
                return (
                  <Link
                    key={w}
                    href={`/roadmap/${w}`}
                    title={`Semaine ${w} : ${pct(wp.ratio)} %${wp.validated ? " (validée)" : ""}`}
                    aria-label={`Semaine ${w} : ${pct(wp.ratio)} %${wp.validated ? ", validée" : ""}`}
                    className={cn(
                      "relative flex aspect-square items-center justify-center overflow-hidden rounded-md border text-[11px] tabular-nums",
                      current ? "border-accent" : "border-border",
                    )}
                  >
                    <span
                      className={cn("absolute inset-x-0 bottom-0", wp.validated ? "bg-success/70" : "bg-accent/45")}
                      style={{ height: `${wp.ratio * 100}%` }}
                      aria-hidden
                    />
                    <span className="relative text-text">{w}</span>
                  </Link>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Par compétence</CardTitle>
            <Link href="/skills" className="text-xs text-muted hover:text-text">Détails</Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {skills.map((s) => {
              const sp = skillProgress({ moduleNumber: s.moduleNumber, weeks: s.weeks }, progressTasks, progressEvals);
              return (
                <div key={s.id}>
                  <div className="flex items-center justify-between text-[13px]">
                    <span className="text-text">{s.name}</span>
                    <span className="text-xs text-muted">{SKILL_LEVEL_LABEL[sp.level]}</span>
                  </div>
                  <ProgressBar value={sp.ratio} className="mt-1" tone={sp.validated ? "success" : "accent"} label={s.name} />
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Projets</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {projects.map((p) => {
              const done = p.steps.filter((s) => s.done).length;
              const r = p.steps.length ? done / p.steps.length : p.status === "done" ? 1 : 0;
              return (
                <Link key={p.id} href={`/projects/${p.id}`} className="block">
                  <div className="flex items-center justify-between text-[13px]">
                    <span className="truncate text-text">{p.name}</span>
                    <span className="shrink-0 tabular-nums text-muted">{pct(r)}%</span>
                  </div>
                  <ProgressBar value={r} className="mt-1" tone={p.status === "done" ? "success" : "accent"} label={p.name} />
                </Link>
              );
            })}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Heures travaillées par semaine</CardTitle>
          </CardHeader>
          <CardContent>
            <WeeklyChart data={history} target={settings.dailyHours * settings.daysPerWeek} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Session libre</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-3 text-[13px] text-muted">Temps d&apos;étude non rattaché à une tâche (lecture, révision…).</p>
            <TimeLogger taskId={null} today={today} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Dernières sessions d&apos;étude</CardTitle>
        </CardHeader>
        {sessions.length ? (
          <ul className="divide-y divide-border border-t border-border">
            {sessions.map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-3 px-5 py-2.5 text-[13px]">
                <span className="min-w-0 truncate">
                  {s.taskId ? (
                    <Link href={`/tasks/${s.taskId}`} className="text-text hover:text-accent-text">{s.taskTitle}</Link>
                  ) : (
                    <span className="text-text">Session libre{s.note && ` — ${s.note}`}</span>
                  )}
                </span>
                <span className="flex shrink-0 items-center gap-3 text-faint">
                  {formatDate(s.sessionDate)} · {formatMinutes(s.minutes)}
                  <DeleteSessionButton id={s.id} />
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <CardContent>
            <p className="text-sm text-muted">Aucune session enregistrée.</p>
          </CardContent>
        )}
      </Card>
    </div>
  );
}

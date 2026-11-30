import Link from "next/link";
import { AlertTriangle, ArrowRight, CalendarClock, CheckCircle2, Clock, Coffee, Flame, ListChecks } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ProgressBar, ProgressRing } from "@/components/ui/progress";
import { Stat } from "@/components/ui/misc";
import { TaskListRow } from "@/components/tasks/task-row";
import { WeeklyChart } from "@/components/dashboard/weekly-chart";
import {
  getActivityDays, getActivitySeries, getLastCompletedTask, getProgressData, getProjects, getStudyTotals,
} from "@/lib/data/queries";
import {
  computeAlerts, evaluationDueDate, globalProgress, moduleProgress, pace, pct, weekProgress, weeklyHistory,
} from "@/lib/progress";
import { diffDays, formatDate, formatDateFull, formatDateLong, formatMinutes, programPosition } from "@/lib/calendar";
import { capitalize, plural } from "@/lib/utils";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const data = await getProgressData();
  const { settings, today, tasks, progressTasks, progressEvals, modules, progressModules, skills } = data;
  const [totals, activityDays, series, lastDone, projects] = await Promise.all([
    getStudyTotals(),
    getActivityDays(),
    getActivitySeries(),
    getLastCompletedTask(),
    getProjects(),
  ]);

  const position = programPosition(settings.startDate, today);
  const global = globalProgress(progressTasks, progressEvals);
  const currentModuleRow = modules.find((m) => position.week >= m.startWeek && position.week <= m.endWeek) ?? modules[0];
  const currentModule = moduleProgress(
    { number: currentModuleRow.number, startWeek: currentModuleRow.startWeek, endWeek: currentModuleRow.endWeek },
    progressTasks,
    progressEvals,
  );
  const currentWeek = weekProgress(position.week, progressTasks, progressEvals);
  const rhythm = pace(settings.startDate, today, progressTasks);
  const alerts = computeAlerts({
    startDate: settings.startDate,
    today,
    tasks: progressTasks,
    evals: progressEvals,
    modules: progressModules,
    skills: skills.map((s) => ({ name: s.name, slug: s.slug, moduleNumber: s.moduleNumber, weeks: s.weeks })),
  });

  const todayTasks = tasks.filter((t) => t.plannedDate === today);
  const nextTask = tasks.find((t) => t.plannedDate !== null && t.status !== "done");
  const isRestDay = position.phase === "running" && position.day === 7;

  // Dernière activité : session d'étude ou tâche terminée la plus récente
  const lastActivity =
    lastDone && (!totals.lastSession || lastDone.completedAt.toISOString().slice(0, 10) >= totals.lastSession.date)
      ? { label: `Tâche terminée : ${lastDone.title}`, href: `/tasks/${lastDone.id}`, date: lastDone.completedAt.toISOString().slice(0, 10) }
      : totals.lastSession
        ? {
            label: totals.lastSession.taskTitle ? `Session sur : ${totals.lastSession.taskTitle}` : "Session d'étude libre",
            href: totals.lastSession.taskId ? `/tasks/${totals.lastSession.taskId}` : "/progress",
            date: totals.lastSession.date,
          }
        : null;

  // Prochaines échéances : évaluations non réussies + projets avec date de fin
  const upcoming = [
    ...data.evaluations
      .filter((e) => !e.passed)
      .map((e) => ({ label: e.kind === "weekly" ? `Évaluation semaine ${e.weekNumber}` : `Examen module ${e.moduleNumber}`, href: `/evaluations/${e.id}`, date: evaluationDueDate(settings.startDate, { ...e, attempts: e.attempts }, progressModules)! })),
    ...projects
      .filter((p) => p.status !== "done" && p.dueDate)
      .map((p) => ({ label: `Projet : ${p.name}`, href: `/projects/${p.id}`, date: p.dueDate! })),
  ]
    .filter((x) => x.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 4);

  const history = weeklyHistory(settings.startDate, today, series.sessions, series.completions, 8).map((p) => ({
    label: p.label,
    hours: Math.round((p.minutes / 60) * 10) / 10,
    tasksDone: p.tasksDone,
  }));

  const hello = settings.displayName ? `Bonjour ${settings.displayName}` : "Bonjour";

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[13px] text-faint">{capitalize(formatDateLong(today))}</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">{hello} 👋</h1>
          <p className="mt-1 text-sm text-muted">
            {position.phase === "before" &&
              `Ton parcours commence le ${formatDateFull(settings.startDate)} (dans ${plural(-position.elapsedDays, "jour")}).`}
            {position.phase === "running" &&
              `Semaine ${position.week} sur 26 · ${isRestDay ? "jour de repos" : `jour ${position.day}`} · Module ${currentModuleRow.number} — ${currentModuleRow.title}`}
            {position.phase === "finished" && "Le programme de 26 semaines est terminé. Finalise ce qui reste !"}
          </p>
        </div>
        {nextTask && (
          <ButtonLink href={`/tasks/${nextTask.id}`} className="self-start sm:self-auto">
            Reprendre mon apprentissage <ArrowRight className="h-4 w-4" aria-hidden />
          </ButtonLink>
        )}
      </section>

      {/* Alertes */}
      {alerts.length > 0 && (
        <section aria-label="Alertes" className="flex flex-wrap gap-2">
          {alerts.slice(0, 4).map((a) => (
            <Link
              key={a.message}
              href={a.href}
              className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-[13px] transition-colors ${
                a.severity === "danger"
                  ? "border-danger/30 bg-danger-soft text-danger hover:bg-danger/20"
                  : "border-warning/30 bg-warning-soft text-warning hover:bg-warning/20"
              }`}
            >
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden />
              {a.message}
            </Link>
          ))}
          {alerts.length > 4 && (
            <Link href="/progress#alertes" className="inline-flex items-center px-2 text-[13px] text-muted hover:text-text">
              +{alerts.length - 4} autres
            </Link>
          )}
        </section>
      )}

      {/* Chiffres clés */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <div className="col-span-2 flex items-center gap-4 rounded-xl border border-border bg-surface p-4 lg:col-span-1 lg:row-span-1">
          <ProgressRing value={global.ratio} size={76} stroke={7}>
            <span className="text-lg font-semibold tabular-nums">{pct(global.ratio)}%</span>
          </ProgressRing>
          <div>
            <p className="text-[12px] font-medium text-muted">Progression globale</p>
            <p className="mt-1 text-xs text-faint">
              {global.evalsPassed}/{global.evalsTotal} évaluations réussies
            </p>
          </div>
        </div>
        <Stat label="Jours d'apprentissage" value={activityDays} icon={<Flame className="h-4 w-4" />} hint="jours avec une activité" />
        <Stat
          label="Heures travaillées"
          value={formatMinutes(totals.totalMinutes)}
          icon={<Clock className="h-4 w-4" />}
          hint={`sur ${Math.round(global.minutesPlanned / 60)} h prévues`}
        />
        <Stat label="Tâches terminées" value={global.tasksDone} icon={<CheckCircle2 className="h-4 w-4" />} hint={`sur ${global.tasksTotal}`} />
        <Stat label="Tâches restantes" value={global.tasksRemaining} icon={<ListChecks className="h-4 w-4" />} hint={rhythm.overdueCount ? `dont ${rhythm.overdueCount} en retard` : "aucune en retard"} />
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Aujourd'hui */}
        <Card className="lg:col-span-2" role="region" aria-label="Tâches du jour">
          <CardHeader>
            <div>
              <CardTitle>Aujourd&apos;hui</CardTitle>
              <p className="mt-0.5 text-[13px] text-muted">
                {todayTasks.length > 0
                  ? `${todayTasks.filter((t) => t.status === "done").length}/${todayTasks.length} tâches · ${formatMinutes(todayTasks.reduce((s, t) => s + t.estimatedMinutes, 0))}`
                  : isRestDay
                    ? "Jour de repos ou de révision légère"
                    : "Aucune tâche planifiée"}
              </p>
            </div>
            <ButtonLink href="/tasks?view=today" variant="ghost" size="sm">
              Tout voir
            </ButtonLink>
          </CardHeader>
          {todayTasks.length > 0 ? (
            <ul className="divide-y divide-border border-t border-border">
              {todayTasks.map((t) => (
                <TaskListRow key={t.id} task={t} today={today} showDate={false} compact />
              ))}
            </ul>
          ) : (
            <CardContent>
              <div className="flex items-center gap-3 rounded-lg border border-dashed border-border p-4 text-sm text-muted">
                <Coffee className="h-5 w-5 text-faint" aria-hidden />
                {isRestDay
                  ? "Profite de ce jour pour te reposer, relire tes notes ou compléter ton journal."
                  : position.phase === "before"
                    ? "Le programme n'a pas encore commencé. Tu peux déjà préparer ton environnement."
                    : "Rien de prévu aujourd'hui. Avance sur la prochaine étape ci-contre."}
              </div>
            </CardContent>
          )}
        </Card>

        {/* Continuer mon parcours */}
        <Card>
          <CardHeader>
            <CardTitle>Continuer mon parcours</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-[12px] font-medium uppercase tracking-wider text-faint">Dernière activité</p>
              {lastActivity ? (
                <Link href={lastActivity.href} className="mt-1 block text-sm text-text hover:text-accent-text">
                  {lastActivity.label}
                  <span className="block text-xs text-faint">{formatDate(lastActivity.date)}</span>
                </Link>
              ) : (
                <p className="mt-1 text-sm text-muted">Aucune activité enregistrée pour l&apos;instant.</p>
              )}
            </div>
            <div>
              <p className="text-[12px] font-medium uppercase tracking-wider text-faint">Prochaine étape</p>
              {nextTask ? (
                <Link href={`/tasks/${nextTask.id}`} className="mt-1 block rounded-lg border border-border bg-bg-subtle p-3 transition-colors hover:border-accent/50">
                  <span className="block text-sm font-medium text-text">{nextTask.title}</span>
                  <span className="mt-1 block text-xs text-faint">
                    Semaine {nextTask.weekNumber} · jour {nextTask.day} · {formatMinutes(nextTask.estimatedMinutes)}
                    {nextTask.plannedDate && nextTask.plannedDate < today && ` · prévue le ${formatDate(nextTask.plannedDate)}`}
                  </span>
                </Link>
              ) : (
                <p className="mt-1 text-sm text-success">Toutes les tâches planifiées sont terminées 🎉</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Semaine et module en cours */}
        <Card>
          <CardHeader>
            <CardTitle>Semaine {position.week} en cours</CardTitle>
            {currentWeek.validated ? <Badge tone="success">Validée</Badge> : <Badge>{pct(currentWeek.ratio)}%</Badge>}
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <ProgressBar value={currentWeek.ratio} label="Progression de la semaine" />
              <p className="mt-2 text-xs text-faint">
                {currentWeek.tasksDone}/{currentWeek.tasksTotal} tâches · évaluation {currentWeek.evalPassed ? "réussie" : "à réussir"}
              </p>
            </div>
            <div className="border-t border-border pt-4">
              <p className="text-[12px] font-medium uppercase tracking-wider text-faint">Module {currentModuleRow.number}</p>
              <p className="mt-1 text-sm font-medium">{currentModuleRow.title}</p>
              <ProgressBar value={currentModule.ratio} className="mt-2" label="Progression du module" />
              <p className="mt-2 text-xs text-faint">
                {pct(currentModule.ratio)}% · {currentModule.weeksValidated}/{currentModule.weeks.length} semaines validées
              </p>
            </div>
            <ButtonLink href={`/roadmap/${position.week}`} variant="secondary" size="sm" className="w-full">
              Voir la semaine
            </ButtonLink>
          </CardContent>
        </Card>

        {/* Graphique */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div>
              <CardTitle>Heures travaillées par semaine</CardTitle>
              <p className="mt-0.5 text-[13px] text-muted">
                Objectif : {Math.round(settings.dailyHours * settings.daysPerWeek * 10) / 10} h / semaine
              </p>
            </div>
          </CardHeader>
          <CardContent>
            {history.some((h) => h.hours > 0) ? (
              <WeeklyChart data={history} target={settings.dailyHours * settings.daysPerWeek} />
            ) : (
              <p className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted">
                Enregistre ton temps depuis une tâche pour voir ta progression semaine après semaine.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Échéances */}
      <Card>
        <CardHeader>
          <CardTitle>Prochaines échéances</CardTitle>
          <CalendarClock className="h-4 w-4 text-faint" aria-hidden />
        </CardHeader>
        {upcoming.length > 0 ? (
          <ul className="divide-y divide-border border-t border-border">
            {upcoming.map((u) => (
              <li key={u.label}>
                <Link href={u.href} className="flex items-center justify-between gap-3 px-5 py-3 text-sm hover:bg-surface-hover/50">
                  <span className="text-text">{u.label}</span>
                  <span className="shrink-0 text-xs text-faint">
                    {formatDate(u.date)} · {diffDays(today, u.date) === 0 ? "aujourd'hui" : `dans ${plural(diffDays(today, u.date), "jour")}`}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <CardContent>
            <p className="text-sm text-muted">Aucune échéance à venir.</p>
          </CardContent>
        )}
      </Card>
    </div>
  );
}

import Link from "next/link";
import { Plus } from "lucide-react";
import { Card } from "@/components/ui/card";
import { ButtonLink, buttonClass } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/form";
import { EmptyState, PageHeader } from "@/components/ui/misc";
import { TaskListRow } from "@/components/tasks/task-row";
import { getProgressData, getWeeks } from "@/lib/data/queries";
import { isIsoDate, programPosition, weekRange, formatMinutes } from "@/lib/calendar";
import { PRIORITIES, PRIORITY_LABEL, TASK_STATUSES, TASK_STATUS_LABEL } from "@/lib/labels";
import { cn, plural } from "@/lib/utils";

export const metadata = { title: "Mes tâches" };

const VIEWS = [
  { key: "today", label: "Aujourd'hui" },
  { key: "week", label: "Cette semaine" },
  { key: "all", label: "Toutes" },
  { key: "overdue", label: "En retard" },
  { key: "unscheduled", label: "Non planifiées" },
  { key: "done", label: "Terminées" },
] as const;
type ViewKey = (typeof VIEWS)[number]["key"];

const PAGE_SIZE = 60;

function one(v: string | string[] | undefined): string {
  return Array.isArray(v) ? (v[0] ?? "") : (v ?? "");
}

export default async function TasksPage(props: PageProps<"/tasks">) {
  const sp = await props.searchParams;
  const view = (VIEWS.some((v) => v.key === one(sp.view)) ? one(sp.view) : "today") as ViewKey;
  const filters = {
    module: one(sp.module),
    week: one(sp.week),
    priority: one(sp.priority),
    status: one(sp.status),
    date: one(sp.date),
  };
  const page = Math.max(1, Number(one(sp.page)) || 1);

  const [data, weeks] = await Promise.all([getProgressData(), getWeeks()]);
  const { settings, today, tasks, modules } = data;
  const pos = programPosition(settings.startDate, today);
  const range = weekRange(settings.startDate, pos.week);

  let list = tasks;
  if (view === "today") list = list.filter((t) => t.plannedDate === today);
  if (view === "week") list = list.filter((t) => t.plannedDate !== null && t.plannedDate >= range.start && t.plannedDate <= range.end);
  if (view === "overdue") list = list.filter((t) => t.plannedDate !== null && t.status !== "done" && t.plannedDate < today);
  if (view === "done") list = list.filter((t) => t.status === "done");
  if (view === "unscheduled") list = list.filter((t) => t.plannedDate === null);
  if (view !== "done" && !settings.showCompleted && view !== "today") list = list.filter((t) => t.status !== "done");

  if (filters.module) list = list.filter((t) => String(t.moduleNumber) === filters.module);
  if (filters.week) list = list.filter((t) => String(t.weekNumber) === filters.week);
  if (filters.priority) list = list.filter((t) => t.priority === filters.priority);
  if (filters.status) list = list.filter((t) => t.status === filters.status);
  if (filters.date && isIsoDate(filters.date)) list = list.filter((t) => t.plannedDate === filters.date);
  if (view === "done") list = [...list].sort((a, b) => (b.completedAt?.getTime() ?? 0) - (a.completedAt?.getTime() ?? 0));

  const total = list.length;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const shown = list.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const activeFilters = Object.values(filters).some(Boolean);
  const qs = (extra: Record<string, string>) => {
    const p = new URLSearchParams({ view, ...Object.fromEntries(Object.entries(filters).filter(([, v]) => v)), ...extra });
    return `/tasks?${p.toString()}`;
  };

  return (
    <div>
      <PageHeader
        title="Mes tâches"
        description={`${plural(total, "tâche")} · ${formatMinutes(list.reduce((s, t) => s + t.estimatedMinutes, 0))} estimées`}
        actions={
          <ButtonLink href="/tasks/new">
            <Plus className="h-4 w-4" aria-hidden /> Nouvelle tâche
          </ButtonLink>
        }
      />

      {(sp.deleted as string) && (
        <p role="status" className="mb-4 rounded-lg bg-success-soft px-3 py-2 text-sm text-success">
          Tâche supprimée.
        </p>
      )}

      <nav aria-label="Vues" className="mb-4 flex gap-1 overflow-x-auto border-b border-border">
        {VIEWS.map((v) => (
          <Link
            key={v.key}
            href={`/tasks?view=${v.key}`}
            aria-current={view === v.key ? "page" : undefined}
            className={cn(
              "-mb-px shrink-0 border-b-2 px-3 py-2 text-[13.5px] transition-colors",
              view === v.key ? "border-accent text-text" : "border-transparent text-muted hover:text-text",
            )}
          >
            {v.label}
          </Link>
        ))}
      </nav>

      <form method="get" action="/tasks" className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6" aria-label="Filtres">
        <input type="hidden" name="view" value={view} />
        <Select name="module" defaultValue={filters.module} aria-label="Module">
          <option value="">Tous les modules</option>
          {modules.map((m) => (
            <option key={m.id} value={m.number}>
              M{m.number} · {m.title}
            </option>
          ))}
        </Select>
        <Select name="week" defaultValue={filters.week} aria-label="Semaine">
          <option value="">Toutes les semaines</option>
          {weeks.map((w) => (
            <option key={w.id} value={w.number}>
              Semaine {w.number}
            </option>
          ))}
        </Select>
        <Select name="priority" defaultValue={filters.priority} aria-label="Priorité">
          <option value="">Toutes priorités</option>
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {PRIORITY_LABEL[p]}
            </option>
          ))}
        </Select>
        <Select name="status" defaultValue={filters.status} aria-label="Statut">
          <option value="">Tous statuts</option>
          {TASK_STATUSES.map((s) => (
            <option key={s} value={s}>
              {TASK_STATUS_LABEL[s]}
            </option>
          ))}
        </Select>
        <Input type="date" name="date" defaultValue={filters.date} aria-label="Date prévue" />
        <div className="flex gap-2">
          <button type="submit" className={buttonClass("secondary", "md", "flex-1")}>
            Filtrer
          </button>
          {activeFilters && (
            <Link href={`/tasks?view=${view}`} className={buttonClass("ghost", "md")} aria-label="Effacer les filtres">
              ✕
            </Link>
          )}
        </div>
      </form>

      {shown.length > 0 ? (
        <Card>
          <ul className="divide-y divide-border">
            {shown.map((t) => (
              <TaskListRow key={t.id} task={t} today={today} />
            ))}
          </ul>
        </Card>
      ) : (
        <EmptyState
          title={view === "today" ? "Aucune tâche aujourd'hui" : view === "overdue" ? "Aucune tâche en retard 🎉" : view === "unscheduled" ? "Aucune tâche non planifiée" : "Aucune tâche"}
          description={activeFilters ? "Aucune tâche ne correspond à ces filtres." : view === "today" ? "Jour de repos ou programme pas encore commencé." : undefined}
          action={view === "today" ? <ButtonLink href="/tasks?view=week" variant="secondary" size="sm">Voir la semaine</ButtonLink> : undefined}
        />
      )}

      {pages > 1 && (
        <nav aria-label="Pagination" className="mt-4 flex items-center justify-between text-[13px] text-muted">
          <span>
            Page {page} / {pages}
          </span>
          <div className="flex gap-2">
            {page > 1 && (
              <ButtonLink href={qs({ page: String(page - 1) })} variant="secondary" size="sm">
                Précédente
              </ButtonLink>
            )}
            {page < pages && (
              <ButtonLink href={qs({ page: String(page + 1) })} variant="secondary" size="sm">
                Suivante
              </ButtonLink>
            )}
          </div>
        </nav>
      )}
    </div>
  );
}

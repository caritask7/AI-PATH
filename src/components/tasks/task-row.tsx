import Link from "next/link";
import { AlertCircle, Clock } from "lucide-react";
import type { TaskRow } from "@/lib/data/queries";
import { formatDate, formatMinutes } from "@/lib/calendar";
import { PRIORITY_LABEL, PRIORITY_TONE, TASK_KIND_LABEL, TASK_STATUS_LABEL, TASK_STATUS_TONE } from "@/lib/labels";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { TaskCheck } from "./task-check";

export function TaskListRow({ task, today, showDate = true, compact = false }: { task: TaskRow; today: string; showDate?: boolean; compact?: boolean }) {
  const overdue = task.plannedDate !== null && task.status !== "done" && task.plannedDate < today;
  const done = task.status === "done";
  return (
    <li className="group flex items-start gap-3 px-4 py-3 transition-colors hover:bg-surface-hover/50">
      <div className="pt-0.5">
        <TaskCheck id={task.id} status={task.status} title={task.title} />
      </div>
      <div className="min-w-0 flex-1">
        <Link href={`/tasks/${task.id}`} className={cn("block text-sm leading-snug text-text hover:text-accent-text", done && "text-faint line-through")}>
          {task.title}
        </Link>
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs text-faint">
          {task.weekNumber !== null && <span>S{task.weekNumber} · J{task.day}</span>}
          <Badge tone="neutral">{TASK_KIND_LABEL[task.kind]}</Badge>
          {!compact && task.status !== "todo" && task.status !== "done" && (
            <Badge tone={TASK_STATUS_TONE[task.status]}>{TASK_STATUS_LABEL[task.status]}</Badge>
          )}
          {!compact && task.priority === "high" && !done && <Badge tone={PRIORITY_TONE.high}>{PRIORITY_LABEL.high}</Badge>}
          {overdue && (
            <Badge tone="danger">
              <AlertCircle className="h-3 w-3" aria-hidden /> En retard
            </Badge>
          )}
          {showDate && task.plannedDate && <span>{formatDate(task.plannedDate)}</span>}
          {!task.plannedDate && <span>Non planifiée</span>}
        </div>
      </div>
      <span className="flex shrink-0 items-center gap-1 pt-0.5 text-xs text-faint tabular-nums">
        <Clock className="h-3 w-3" aria-hidden />
        {formatMinutes(task.estimatedMinutes)}
      </span>
    </li>
  );
}

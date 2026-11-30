"use client";

import { useOptimistic, useTransition } from "react";
import { Check } from "lucide-react";
import { setTaskStatus } from "@/lib/actions/tasks";
import { cn } from "@/lib/utils";
import type { TaskStatusValue } from "@/lib/labels";

/** Case à cocher « terminée » avec mise à jour optimiste. */
export function TaskCheck({ id, status, title }: { id: number; status: TaskStatusValue; title: string }) {
  const [pending, startTransition] = useTransition();
  const [optimistic, setOptimistic] = useOptimistic(status);
  const done = optimistic === "done";
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={done}
      aria-label={done ? `Marquer « ${title} » comme non terminée` : `Marquer « ${title} » comme terminée`}
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          const next: TaskStatusValue = done ? "todo" : "done";
          setOptimistic(next);
          await setTaskStatus(id, next);
        })
      }
      className={cn(
        "flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors",
        done ? "border-success bg-success text-bg" : "border-border-strong hover:border-accent",
        pending && "opacity-60",
      )}
    >
      {done && <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden />}
    </button>
  );
}

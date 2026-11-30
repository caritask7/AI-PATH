"use client";

import { useActionState, useEffect, useOptimistic, useRef, useState, useTransition } from "react";
import { Pause, Play, Trash2 } from "lucide-react";
import { deleteSession, deleteTask, logSession, saveTaskNotes, setTaskStatus } from "@/lib/actions/tasks";
import { initialState } from "@/lib/actions/common";
import { TASK_STATUSES, TASK_STATUS_LABEL, type TaskStatusValue } from "@/lib/labels";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { cn } from "@/lib/utils";

export function StatusPicker({ id, status }: { id: number; status: TaskStatusValue }) {
  const [pending, start] = useTransition();
  const [current, setCurrent] = useOptimistic(status);
  return (
    <div role="radiogroup" aria-label="Statut de la tâche" className="grid grid-cols-2 gap-1 rounded-lg border border-border bg-bg-subtle p-1 sm:grid-cols-4">
      {TASK_STATUSES.map((s) => (
        <button
          key={s}
          type="button"
          role="radio"
          aria-checked={current === s}
          disabled={pending}
          onClick={() =>
            start(async () => {
              setCurrent(s);
              await setTaskStatus(id, s);
            })
          }
          className={cn(
            "h-8 rounded-md px-2 text-[13px] font-medium transition-colors",
            current === s
              ? s === "done"
                ? "bg-success-soft text-success"
                : "bg-surface-2 text-text shadow-sm"
              : "text-muted hover:text-text",
          )}
        >
          {TASK_STATUS_LABEL[s]}
        </button>
      ))}
    </div>
  );
}

function formatTimer(sec: number) {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return `${h > 0 ? `${h}:` : ""}${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function TimeLogger({ taskId, today }: { taskId: number | null; today: string }) {
  const [state, action] = useActionState(logSession, initialState);
  const [running, setRunning] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const minutesRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [running]);

  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state]);

  function stopTimer() {
    setRunning(false);
    const minutes = Math.max(1, Math.round(seconds / 60));
    if (minutesRef.current) minutesRef.current.value = String(minutes);
  }

  const fe = state.fieldErrors ?? {};
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between rounded-lg border border-border bg-bg-subtle px-3 py-2">
        <span className="font-mono text-lg tabular-nums text-text" aria-live="polite">
          {formatTimer(seconds)}
        </span>
        {running ? (
          <Button size="sm" variant="secondary" onClick={stopTimer}>
            <Pause className="h-3.5 w-3.5" aria-hidden /> Arrêter
          </Button>
        ) : (
          <Button size="sm" variant="secondary" onClick={() => setRunning(true)}>
            <Play className="h-3.5 w-3.5" aria-hidden /> {seconds > 0 ? "Reprendre" : "Chronomètre"}
          </Button>
        )}
      </div>
      <form
        ref={formRef}
        action={action}
        onSubmit={() => {
          setRunning(false);
          setSeconds(0);
        }}
        className="space-y-3"
        noValidate
      >
        {taskId !== null && <input type="hidden" name="taskId" value={taskId} />}
        <div className="grid grid-cols-2 gap-3">
          <Field label="Minutes" htmlFor="minutes" error={fe.minutes}>
            <Input ref={minutesRef} id="minutes" name="minutes" type="number" min={1} max={720} required placeholder="45" />
          </Field>
          <Field label="Date" htmlFor="sessionDate" error={fe.sessionDate}>
            <Input id="sessionDate" name="sessionDate" type="date" defaultValue={today} max={today} required />
          </Field>
        </div>
        <Field label="Note (facultatif)" htmlFor="note">
          <Input id="note" name="note" maxLength={1000} placeholder="Ce que j'ai fait…" />
        </Field>
        {state.error && !Object.keys(fe).length && <p role="alert" className="text-sm text-danger">{state.error}</p>}
        {state.ok && state.message && <p role="status" className="text-sm text-success">{state.message}</p>}
        <SubmitButton size="sm" pendingText="Enregistrement…" className="w-full">
          Enregistrer le temps
        </SubmitButton>
      </form>
    </div>
  );
}

export function DeleteSessionButton({ id }: { id: number }) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      aria-label="Supprimer cette session"
      disabled={pending}
      onClick={() => {
        if (confirm("Supprimer cette session d'étude ?")) start(async () => void (await deleteSession(id)));
      }}
      className="rounded p-1 text-faint hover:bg-danger-soft hover:text-danger"
    >
      <Trash2 className="h-3.5 w-3.5" />
    </button>
  );
}

export function NotesForm({ id, notes }: { id: number; notes: string }) {
  const [state, action] = useActionState(saveTaskNotes.bind(null, id), initialState);
  return (
    <form action={action} className="space-y-3">
      <Textarea name="notes" defaultValue={notes} rows={5} aria-label="Notes personnelles" placeholder="Mes notes, liens utiles, questions…" />
      <div className="flex items-center gap-3">
        <SubmitButton size="sm" variant="secondary" pendingText="Enregistrement…">
          Enregistrer les notes
        </SubmitButton>
        {state.ok && state.message && <span role="status" className="text-xs text-success">{state.message}</span>}
        {state.error && <span role="alert" className="text-xs text-danger">{state.error}</span>}
      </div>
    </form>
  );
}

export function DeleteTaskButton({ id }: { id: number }) {
  const [pending, start] = useTransition();
  return (
    <Button
      variant="danger"
      size="sm"
      disabled={pending}
      onClick={() => {
        if (confirm("Supprimer définitivement cette tâche ? Son temps enregistré sera conservé sans lien.")) start(() => deleteTask(id));
      }}
    >
      <Trash2 className="h-3.5 w-3.5" aria-hidden /> Supprimer
    </Button>
  );
}

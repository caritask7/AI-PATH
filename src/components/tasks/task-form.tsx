"use client";

import { useActionForm } from "@/components/ui/use-action-form";
import Link from "next/link";
import type { ActionState } from "@/lib/actions/common";
import { Field, Input, Select, Textarea } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { buttonClass } from "@/components/ui/button";
import { PRIORITIES, PRIORITY_LABEL, TASK_STATUSES, TASK_STATUS_LABEL } from "@/lib/labels";

export interface TaskFormValues {
  title: string;
  description: string;
  week: number | null;
  day: number | null;
  estimatedMinutes: number;
  priority: string;
  status: string;
  resources: { title: string; url: string }[];
  validationCriteria: string[];
  notes: string;
}

export function TaskForm({
  action,
  values,
  weeks,
  submitLabel,
  cancelHref,
}: {
  action: (prev: ActionState, fd: FormData) => Promise<ActionState>;
  values: TaskFormValues;
  weeks: { number: number; title: string }[];
  submitLabel: string;
  cancelHref: string;
}) {
  const { state, onSubmit, pending } = useActionForm(action);
  const fe = state.fieldErrors ?? {};
  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      <Field label="Titre" htmlFor="title" error={fe.title}>
        <Input id="title" name="title" defaultValue={values.title} required maxLength={200} />
      </Field>
      <Field label="Description" htmlFor="description" error={fe.description}>
        <Textarea id="description" name="description" defaultValue={values.description} rows={4} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Semaine" htmlFor="week" error={fe.week} hint="Une tâche non planifiée n'entre pas dans la progression">
          <Select id="week" name="week" defaultValue={values.week ?? ""}>
            <option value="">Non planifiée</option>
            {weeks.map((w) => (
              <option key={w.number} value={w.number}>
                Semaine {w.number} — {w.title}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Jour" htmlFor="day" error={fe.day} hint="La date est calculée depuis la date de début">
          <Select id="day" name="day" defaultValue={values.day ?? ""}>
            <option value="">—</option>
            {[1, 2, 3, 4, 5, 6, 7].map((d) => (
              <option key={d} value={d}>
                {d === 7 ? "Jour 7 (repos)" : `Jour ${d}`}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Durée estimée (minutes)" htmlFor="estimatedMinutes" error={fe.estimatedMinutes}>
          <Input id="estimatedMinutes" name="estimatedMinutes" type="number" min={5} max={720} step={5} defaultValue={values.estimatedMinutes} required />
        </Field>
        <Field label="Priorité" htmlFor="priority" error={fe.priority}>
          <Select id="priority" name="priority" defaultValue={values.priority}>
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {PRIORITY_LABEL[p]}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Statut" htmlFor="status" error={fe.status}>
          <Select id="status" name="status" defaultValue={values.status}>
            {TASK_STATUSES.map((s) => (
              <option key={s} value={s}>
                {TASK_STATUS_LABEL[s]}
              </option>
            ))}
          </Select>
        </Field>
      </div>
      <Field label="Critères de validation" htmlFor="validationCriteria" error={fe.validationCriteria} hint="Un critère par ligne">
        <Textarea id="validationCriteria" name="validationCriteria" defaultValue={values.validationCriteria.join("\n")} rows={3} />
      </Field>
      <Field
        label="Ressources"
        htmlFor="resources"
        error={Object.entries(fe).find(([k]) => k.startsWith("resources"))?.[1] ? "Chaque ligne doit être de la forme « Titre | https://… »" : undefined}
        hint="Une ressource par ligne : Titre | https://…"
      >
        <Textarea
          id="resources"
          name="resources"
          defaultValue={values.resources.map((r) => `${r.title} | ${r.url}`).join("\n")}
          rows={3}
          className="font-mono text-[13px]"
        />
      </Field>
      <Field label="Notes personnelles" htmlFor="notes" error={fe.notes}>
        <Textarea id="notes" name="notes" defaultValue={values.notes} rows={4} />
      </Field>
      {state.error && (
        <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">
          {state.error}
        </p>
      )}
      {state.ok && state.message && (
        <p role="status" className="rounded-lg bg-success-soft px-3 py-2 text-sm text-success">
          {state.message}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <SubmitButton pending={pending} pendingText="Enregistrement…">{submitLabel}</SubmitButton>
        <Link href={cancelHref} className={buttonClass("ghost")}>
          Annuler
        </Link>
      </div>
    </form>
  );
}

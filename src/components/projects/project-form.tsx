"use client";

import { useActionForm } from "@/components/ui/use-action-form";
import type { ActionState } from "@/lib/actions/common";
import { Field, Input, Select, Textarea } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { PROJECT_STATUSES, PROJECT_STATUS_LABEL } from "@/lib/labels";

export interface ProjectFormValues {
  name: string;
  description: string;
  objective: string;
  technologies: string[];
  status: string;
  startDate: string | null;
  dueDate: string | null;
  githubUrl: string;
  demoUrl: string;
  notes: string;
}

export function ProjectForm({
  action,
  values,
  submitLabel,
}: {
  action: (prev: ActionState, fd: FormData) => Promise<ActionState>;
  values: ProjectFormValues;
  submitLabel: string;
}) {
  const { state, onSubmit, pending } = useActionForm(action);
  const fe = state.fieldErrors ?? {};
  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <Field label="Nom" htmlFor="name" error={fe.name}>
        <Input id="name" name="name" defaultValue={values.name} required maxLength={200} />
      </Field>
      <Field label="Description" htmlFor="description" error={fe.description}>
        <Textarea id="description" name="description" defaultValue={values.description} rows={3} />
      </Field>
      <Field label="Objectif" htmlFor="objective" error={fe.objective}>
        <Textarea id="objective" name="objective" defaultValue={values.objective} rows={2} />
      </Field>
      <Field label="Technologies" htmlFor="technologies" error={fe.technologies} hint="Séparées par des virgules">
        <Input id="technologies" name="technologies" defaultValue={values.technologies.join(", ")} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Statut" htmlFor="status" error={fe.status}>
          <Select id="status" name="status" defaultValue={values.status}>
            {PROJECT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {PROJECT_STATUS_LABEL[s]}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Date de début" htmlFor="startDate" error={fe.startDate}>
          <Input id="startDate" name="startDate" type="date" defaultValue={values.startDate ?? ""} />
        </Field>
        <Field label="Date de fin prévue" htmlFor="dueDate" error={fe.dueDate}>
          <Input id="dueDate" name="dueDate" type="date" defaultValue={values.dueDate ?? ""} />
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Lien GitHub" htmlFor="githubUrl" error={fe.githubUrl}>
          <Input id="githubUrl" name="githubUrl" type="url" placeholder="https://github.com/…" defaultValue={values.githubUrl} />
        </Field>
        <Field label="Lien de démonstration" htmlFor="demoUrl" error={fe.demoUrl}>
          <Input id="demoUrl" name="demoUrl" type="url" placeholder="https://…" defaultValue={values.demoUrl} />
        </Field>
      </div>
      <Field label="Notes et difficultés rencontrées" htmlFor="notes" error={fe.notes}>
        <Textarea id="notes" name="notes" defaultValue={values.notes} rows={4} />
      </Field>
      {state.error && <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">{state.error}</p>}
      {state.ok && state.message && <p role="status" className="rounded-lg bg-success-soft px-3 py-2 text-sm text-success">{state.message}</p>}
      <SubmitButton pending={pending} pendingText="Enregistrement…">{submitLabel}</SubmitButton>
    </form>
  );
}

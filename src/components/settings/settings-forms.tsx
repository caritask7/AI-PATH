"use client";

import { useActionForm } from "@/components/ui/use-action-form";
import { resetProgram, updateSettings } from "@/lib/actions/settings";
import { Field, Input, Select, Textarea } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";

export function SettingsForm({
  values,
}: {
  values: { displayName: string; goal: string; startDate: string; dailyHours: number; daysPerWeek: number; showCompleted: boolean };
}) {
  const { state, onSubmit, pending } = useActionForm(updateSettings);
  const fe = state.fieldErrors ?? {};
  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <Field label="Prénom (affiché sur le dashboard)" htmlFor="displayName" error={fe.displayName}>
        <Input id="displayName" name="displayName" defaultValue={values.displayName} maxLength={80} />
      </Field>
      <Field label="Mon objectif" htmlFor="goal" error={fe.goal}>
        <Textarea id="goal" name="goal" defaultValue={values.goal} rows={3} maxLength={1000} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Date de début" htmlFor="startDate" error={fe.startDate} hint="Toutes les dates sont recalculées">
          <Input id="startDate" name="startDate" type="date" defaultValue={values.startDate} required />
        </Field>
        <Field label="Heures par jour" htmlFor="dailyHours" error={fe.dailyHours} hint="Programme conçu pour 3 h">
          <Input id="dailyHours" name="dailyHours" type="number" min={0.5} max={12} step={0.5} defaultValue={values.dailyHours} required />
        </Field>
        <Field label="Jours de travail / semaine" htmlFor="daysPerWeek" error={fe.daysPerWeek} hint="Programme conçu pour 6 j">
          <Select id="daysPerWeek" name="daysPerWeek" defaultValue={values.daysPerWeek}>
            {[1, 2, 3, 4, 5, 6, 7].map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </Select>
        </Field>
      </div>
      <label className="flex items-center gap-2.5 text-sm text-text">
        <input type="checkbox" name="showCompleted" defaultChecked={values.showCompleted} className="h-4 w-4 accent-[var(--accent)]" />
        Afficher les tâches terminées dans les listes « Cette semaine » et « Toutes »
      </label>
      {state.error && <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">{state.error}</p>}
      {state.ok && state.message && <p role="status" className="rounded-lg bg-success-soft px-3 py-2 text-sm text-success">{state.message}</p>}
      <SubmitButton pending={pending} pendingText="Enregistrement…">Enregistrer</SubmitButton>
    </form>
  );
}

export function ResetForm() {
  const { state, onSubmit, pending } = useActionForm(resetProgram);
  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <Field
        label="Tape RÉINITIALISER pour confirmer"
        htmlFor="confirm"
        error={state.fieldErrors?.confirm}
      >
        <Input id="confirm" name="confirm" autoComplete="off" className="max-w-xs" />
      </Field>
      {state.ok && state.message && <p role="status" className="text-sm text-success">{state.message}</p>}
      <SubmitButton pending={pending} variant="danger" pendingText="Réinitialisation…">
        Réinitialiser le programme
      </SubmitButton>
    </form>
  );
}

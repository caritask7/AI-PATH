"use client";

import { useActionForm } from "@/components/ui/use-action-form";
import { useTransition } from "react";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import { deleteJournalEntry } from "@/lib/actions/journal";
import type { ActionState } from "@/lib/actions/common";
import { Button, buttonClass } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { JOURNAL_FIELDS } from "@/lib/labels";


export type JournalValues = { entryDate: string } & Record<(typeof JOURNAL_FIELDS)[number]["name"], string>;

export function JournalForm({
  action,
  values,
  submitLabel,
  maxDate,
}: {
  action: (prev: ActionState, fd: FormData) => Promise<ActionState>;
  values: JournalValues;
  submitLabel: string;
  maxDate: string;
}) {
  const { state, onSubmit, pending } = useActionForm(action);
  const fe = state.fieldErrors ?? {};
  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <Field label="Date" htmlFor="entryDate" error={fe.entryDate} className="max-w-48">
        <Input id="entryDate" name="entryDate" type="date" defaultValue={values.entryDate} max={maxDate} required />
      </Field>
      <div className="grid gap-4 md:grid-cols-2">
        {JOURNAL_FIELDS.map((f) => (
          <Field key={f.name} label={f.label} htmlFor={f.name} error={fe[f.name]}>
            <Textarea id={f.name} name={f.name} defaultValue={values[f.name]} rows={4} maxLength={10000} />
          </Field>
        ))}
      </div>
      {state.error && <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">{state.error}</p>}
      <div className="flex gap-2">
        <SubmitButton pending={pending} pendingText="Enregistrement…">{submitLabel}</SubmitButton>
        <Link href="/journal" className={buttonClass("ghost")}>
          Annuler
        </Link>
      </div>
    </form>
  );
}

export function DeleteJournalButton({ id }: { id: number }) {
  const [pending, start] = useTransition();
  return (
    <Button
      variant="danger"
      size="sm"
      disabled={pending}
      onClick={() => {
        if (confirm("Supprimer cette entrée du journal ?")) start(() => deleteJournalEntry(id));
      }}
    >
      <Trash2 className="h-3.5 w-3.5" aria-hidden /> Supprimer
    </Button>
  );
}

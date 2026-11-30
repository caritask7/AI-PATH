"use client";

import { useActionState, useEffect, useRef, useTransition } from "react";
import { Check, Plus, Trash2 } from "lucide-react";
import { addStep, deleteProject, deleteStep, toggleStep } from "@/lib/actions/projects";
import { initialState } from "@/lib/actions/common";
import { Input } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { SubmitButton } from "@/components/ui/submit-button";
import { cn } from "@/lib/utils";

interface Step {
  id: number;
  title: string;
  done: boolean;
}

function StepItem({ step }: { step: Step }) {
  const [pending, start] = useTransition();
  return (
    <li className="group flex items-center gap-3 py-2">
      <button
        type="button"
        role="checkbox"
        aria-checked={step.done}
        aria-label={step.title}
        disabled={pending}
        onClick={() => start(async () => void (await toggleStep(step.id, !step.done)))}
        className={cn(
          "flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors",
          step.done ? "border-success bg-success text-bg" : "border-border-strong hover:border-accent",
          pending && "opacity-50",
        )}
      >
        {step.done && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
      </button>
      <span className={cn("flex-1 text-sm", step.done ? "text-faint line-through" : "text-text")}>{step.title}</span>
      <button
        type="button"
        aria-label={`Supprimer l'étape « ${step.title} »`}
        onClick={() => {
          if (confirm("Supprimer cette étape ?")) start(async () => void (await deleteStep(step.id)));
        }}
        className="rounded p-1 text-faint opacity-100 hover:bg-danger-soft hover:text-danger sm:opacity-0 sm:group-hover:opacity-100 sm:focus:opacity-100"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </li>
  );
}

export function ProjectSteps({ projectId, steps }: { projectId: number; steps: Step[] }) {
  const [state, action] = useActionState(addStep.bind(null, projectId), initialState);
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state]);
  return (
    <div>
      {steps.length ? (
        <ul className="divide-y divide-border">
          {steps.map((s) => (
            <StepItem key={s.id} step={s} />
          ))}
        </ul>
      ) : (
        <p className="text-sm text-faint">Aucune étape pour l&apos;instant.</p>
      )}
      <form ref={formRef} action={action} className="mt-3 flex gap-2">
        <Input name="title" placeholder="Nouvelle étape…" aria-label="Nouvelle étape" maxLength={200} />
        <SubmitButton variant="secondary" size="md" aria-label="Ajouter l'étape">
          <Plus className="h-4 w-4" aria-hidden />
        </SubmitButton>
      </form>
      {state.fieldErrors?.title && <p role="alert" className="mt-1 text-xs text-danger">{state.fieldErrors.title}</p>}
    </div>
  );
}

export function DeleteProjectButton({ id }: { id: number }) {
  const [pending, start] = useTransition();
  return (
    <Button
      variant="danger"
      size="sm"
      disabled={pending}
      onClick={() => {
        if (confirm("Supprimer définitivement ce projet et ses étapes ?")) start(() => deleteProject(id));
      }}
    >
      <Trash2 className="h-3.5 w-3.5" aria-hidden /> Supprimer
    </Button>
  );
}

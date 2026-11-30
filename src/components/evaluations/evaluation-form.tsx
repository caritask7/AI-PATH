"use client";

import { useActionForm } from "@/components/ui/use-action-form";
import { useState } from "react";
import { submitEvaluation } from "@/lib/actions/evaluations";
import { Textarea } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { RichText } from "@/components/ui/rich-text";
import { cn } from "@/lib/utils";

interface Q {
  q: string;
  options: string[];
}

export function EvaluationForm({
  evaluationId,
  questions,
  practical,
}: {
  evaluationId: number;
  questions: Q[];
  practical: { instructions: string; criteria: string[] };
}) {
  const { state, onSubmit, pending } = useActionForm(submitEvaluation.bind(null, evaluationId));
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const answered = Object.keys(answers).length;

  return (
    <form onSubmit={onSubmit} className="space-y-8">
      <section aria-labelledby="qcm-title">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 id="qcm-title" className="text-sm font-semibold">
            Partie 1 — QCM <span className="font-normal text-faint">(60 % de la note)</span>
          </h2>
          <span className="text-xs text-faint tabular-nums">
            {answered}/{questions.length} réponses
          </span>
        </div>
        <ol className="space-y-4">
          {questions.map((q, i) => (
            <li key={i} className="rounded-xl border border-border bg-surface p-4">
              <fieldset>
                <legend className="text-sm font-medium leading-relaxed text-text">
                  <span className="mr-2 text-faint">{i + 1}.</span>
                  <RichText text={q.q} />
                </legend>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {q.options.map((o, j) => (
                    <label
                      key={j}
                      className={cn(
                        "flex cursor-pointer items-start gap-2.5 rounded-lg border px-3 py-2 text-[13.5px] transition-colors",
                        answers[i] === j ? "border-accent bg-accent-soft text-text" : "border-border text-muted hover:border-border-strong hover:text-text",
                      )}
                    >
                      <input
                        type="radio"
                        name={`q${i}`}
                        value={j}
                        required
                        className="mt-0.5 accent-[var(--accent)]"
                        onChange={() => setAnswers((a) => ({ ...a, [i]: j }))}
                      />
                      <span>
                        <RichText text={o} />
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="practical-title" className="rounded-xl border border-border bg-surface p-5">
        <h2 id="practical-title" className="text-sm font-semibold">
          Partie 2 — Exercice pratique <span className="font-normal text-faint">(40 % de la note)</span>
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-text">
          <RichText text={practical.instructions} />
        </p>
        <p className="mt-4 text-[13px] text-muted">
          Réalise l&apos;exercice, puis coche honnêtement chaque critère <strong>réellement</strong> atteint :
        </p>
        <ul className="mt-3 space-y-2">
          {practical.criteria.map((c, i) => (
            <li key={i}>
              <label className="flex cursor-pointer items-start gap-2.5 text-sm text-text">
                <input type="checkbox" name={`c${i}`} className="mt-0.5 h-4 w-4 accent-[var(--accent)]" />
                <span>
                  <RichText text={c} />
                </span>
              </label>
            </li>
          ))}
        </ul>
        <div className="mt-4">
          <label htmlFor="comment" className="mb-1.5 block text-[13px] font-medium text-muted">
            Commentaire (lien vers ton code, difficultés…)
          </label>
          <Textarea id="comment" name="comment" rows={3} maxLength={5000} />
        </div>
      </section>

      {state.error && (
        <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">
          {state.error}
        </p>
      )}
      <SubmitButton pending={pending} pendingText="Correction…" className="w-full sm:w-auto">
        Valider et voir mon score
      </SubmitButton>
    </form>
  );
}

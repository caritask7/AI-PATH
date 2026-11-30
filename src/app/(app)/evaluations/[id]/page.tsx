import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { EvaluationForm } from "@/components/evaluations/evaluation-form";
import { getEvaluation, getEvaluationResults } from "@/lib/data/queries";
import { MIN_QUIZ_SCORE } from "@/lib/scoring";

export const metadata = { title: "Évaluation" };

export default async function EvaluationPage(props: PageProps<"/evaluations/[id]">) {
  const { id } = await props.params;
  const evalId = Number(id);
  if (!Number.isInteger(evalId)) notFound();
  const ev = await getEvaluation(evalId);
  if (!ev) notFound();
  const results = await getEvaluationResults(evalId);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link href="/evaluations" className="inline-flex items-center gap-1.5 text-[13px] text-muted hover:text-text">
        <ArrowLeft className="h-4 w-4" aria-hidden /> Évaluations
      </Link>
      <header>
        <div className="flex flex-wrap gap-2">
          <Badge tone="accent">{ev.kind === "weekly" ? `Évaluation hebdomadaire · semaine ${ev.weekNumber}` : `Examen de fin de module ${ev.moduleNumber}`}</Badge>
          {ev.passed && <Badge tone="success">Réussie · meilleur score {Math.round(ev.bestScore!)} %</Badge>}
          {!ev.passed && ev.attempts > 0 && <Badge tone="danger">Non réussie · meilleur score {Math.round(ev.bestScore!)} %</Badge>}
        </div>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight">{ev.title}</h1>
        <p className="mt-1 text-sm text-muted">{ev.description}</p>
        <p className="mt-3 text-[13px] text-faint">
          Score requis : {ev.passScore} % (QCM 60 % + exercice pratique 40 %, avec au moins {MIN_QUIZ_SCORE} % au QCM).
          {ev.kind === "monthly" && " Un score d'au moins 80 % valide la maîtrise des compétences du module."}
          {ev.kind === "weekly" && ev.weekNumber && (
            <>
              {" "}
              <Link href={`/roadmap/${ev.weekNumber}`} className="text-accent-text hover:underline">
                Revoir la semaine {ev.weekNumber}
              </Link>
            </>
          )}
        </p>
        {results.length > 0 && (
          <p className="mt-2 text-[13px] text-faint">
            Tentatives précédentes :{" "}
            {results.map((r, i) => (
              <span key={r.id}>
                {i > 0 && ", "}
                <Link href={`/evaluations/results/${r.id}`} className={r.passed ? "text-success hover:underline" : "text-danger hover:underline"}>
                  {Math.round(r.score)} %
                </Link>
              </span>
            ))}
          </p>
        )}
      </header>
      <EvaluationForm
        evaluationId={ev.id}
        questions={ev.questions.map((q) => ({ q: q.q, options: q.options }))}
        practical={ev.practical}
      />
    </div>
  );
}

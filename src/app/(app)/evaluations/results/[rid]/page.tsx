import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, Lightbulb, XCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ButtonLink } from "@/components/ui/button";
import { ProgressRing } from "@/components/ui/progress";
import { RichText } from "@/components/ui/rich-text";
import { DeleteResultButton } from "@/components/evaluations/delete-result";
import { getEvaluationResult } from "@/lib/data/queries";

export const metadata = { title: "Résultat" };

export default async function ResultPage(props: PageProps<"/evaluations/results/[rid]">) {
  const { rid } = await props.params;
  const id = Number(rid);
  if (!Number.isInteger(id)) notFound();
  const r = await getEvaluationResult(id);
  if (!r) notFound();
  const when = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeStyle: "short", timeZone: process.env.APP_TIMEZONE || "Europe/Paris" }).format(r.takenAt);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between text-[13px]">
        <Link href="/evaluations" className="inline-flex items-center gap-1.5 text-muted hover:text-text">
          <ArrowLeft className="h-4 w-4" aria-hidden /> Évaluations
        </Link>
        <DeleteResultButton id={r.id} />
      </div>

      <Card className="flex flex-col items-center gap-6 p-6 sm:flex-row">
        <ProgressRing value={r.score / 100} size={120} stroke={9}>
          <span className="text-2xl font-semibold tabular-nums">{Math.round(r.score)}%</span>
        </ProgressRing>
        <div className="text-center sm:text-left">
          <p className={`flex items-center justify-center gap-2 text-lg font-semibold sm:justify-start ${r.passed ? "text-success" : "text-danger"}`}>
            {r.passed ? <CheckCircle2 className="h-5 w-5" aria-hidden /> : <XCircle className="h-5 w-5" aria-hidden />}
            {r.passed ? "Évaluation réussie" : "Évaluation non réussie"}
          </p>
          <h1 className="mt-1 text-sm text-text">{r.evaluationTitle}</h1>
          <p className="mt-1 text-[13px] text-faint">{when}</p>
          <p className="mt-3 text-[13px] text-muted">
            QCM : <strong className="text-text">{Math.round(r.quizScore)} %</strong> · Exercice pratique :{" "}
            <strong className="text-text">{Math.round(r.practicalScore)} %</strong>
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2 sm:justify-start">
            <ButtonLink href={`/evaluations/${r.evaluationId}`} variant={r.passed ? "secondary" : "primary"} size="sm">
              {r.passed ? "Repasser l'évaluation" : "Réviser puis repasser"}
            </ButtonLink>
            <ButtonLink href="/journal/new" variant="ghost" size="sm">
              Noter dans mon journal
            </ButtonLink>
          </div>
        </div>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="h-4 w-4 text-warning" aria-hidden /> Recommandations de révision
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm text-text">
            {r.recommendations.map((x) => (
              <li key={x} className="flex gap-2">
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-warning" aria-hidden />
                <RichText text={x} />
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Erreurs commentées ({r.mistakes.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {r.mistakes.length ? (
            <ol className="space-y-4">
              {r.mistakes.map((m) => (
                <li key={m.index} className="rounded-lg border border-border bg-bg-subtle p-4">
                  <p className="text-sm font-medium text-text">
                    <span className="mr-1 text-faint">Q{m.index + 1}.</span> <RichText text={m.question} />
                  </p>
                  <p className="mt-2 text-[13px] text-danger">
                    Ta réponse : {m.given ? <RichText text={m.given} /> : "aucune"}
                  </p>
                  <p className="text-[13px] text-success">
                    Bonne réponse : <RichText text={m.expected} />
                  </p>
                  <p className="mt-2 text-[13px] leading-relaxed text-muted">
                    <RichText text={m.explanation} />
                  </p>
                  <p className="mt-2 text-xs text-faint">
                    Leçon : {m.lesson} ·{" "}
                    <Link href={`/roadmap/${m.week}`} className="text-accent-text hover:underline">
                      semaine {m.week}
                    </Link>
                  </p>
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-sm text-success">Aucune erreur au QCM.</p>
          )}
        </CardContent>
      </Card>

      {r.comment && (
        <Card>
          <CardHeader>
            <CardTitle>Mon commentaire</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-line text-sm text-muted">{r.comment}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

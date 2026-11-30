import Link from "next/link";
import { CheckCircle2, Circle, XCircle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PageHeader, Stat } from "@/components/ui/misc";
import { getEvaluationResults, getProgressData } from "@/lib/data/queries";
import { evaluationDueDate } from "@/lib/progress";
import { formatDate } from "@/lib/calendar";
import { cn } from "@/lib/utils";

export const metadata = { title: "Évaluations" };

const dt = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: process.env.APP_TIMEZONE || "Europe/Paris" });

export default async function EvaluationsPage() {
  const data = await getProgressData();
  const results = await getEvaluationResults();
  const { evaluations, modules, settings, today, progressModules, progressEvals } = data;
  const passed = evaluations.filter((e) => e.passed).length;
  const avg = results.length ? Math.round(results.reduce((s, r) => s + r.score, 0) / results.length) : null;

  return (
    <div>
      <PageHeader
        title="Mes évaluations"
        description="Une semaine n'est validée que si son évaluation pratique est réussie (≥ 70 %)."
      />
      <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Réussies" value={`${passed}/${evaluations.length}`} />
        <Stat label="Tentatives" value={results.length} />
        <Stat label="Score moyen" value={avg === null ? "—" : `${avg} %`} />
        <Stat label="Échecs à retravailler" value={evaluations.filter((e) => e.lastFailed && !e.passed).length} />
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {modules.map((m) => (
            <section key={m.id}>
              <h2 className="mb-3 text-[13px] font-semibold uppercase tracking-wider text-faint">
                Module {m.number} · {m.title}
              </h2>
              <Card>
                <ul className="divide-y divide-border">
                  {evaluations
                    .filter((e) => e.moduleNumber === m.number)
                    .map((e) => {
                      const pe = progressEvals.find((x) => x.id === e.id)!;
                      const due = evaluationDueDate(settings.startDate, pe, progressModules);
                      const missed = due !== null && due < today && e.attempts === 0;
                      return (
                        <li key={e.id}>
                          <Link href={`/evaluations/${e.id}`} className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-surface-hover/50">
                            {e.passed ? (
                              <CheckCircle2 className="h-4 w-4 shrink-0 text-success" aria-label="Réussie" />
                            ) : e.attempts > 0 ? (
                              <XCircle className="h-4 w-4 shrink-0 text-danger" aria-label="Échouée" />
                            ) : (
                              <Circle className="h-4 w-4 shrink-0 text-faint" aria-label="Non tentée" />
                            )}
                            <span className="min-w-0 flex-1">
                              <span className={cn("block truncate text-sm", e.kind === "monthly" ? "font-medium text-text" : "text-text")}>
                                {e.kind === "monthly" ? `Examen du module ${m.number}` : `Semaine ${e.weekNumber} — ${e.title.split(" : ")[1] ?? e.title}`}
                              </span>
                              <span className="text-xs text-faint">
                                {due && `Échéance ${formatDate(due)}`}
                                {e.attempts > 0 && ` · ${e.attempts} tentative${e.attempts > 1 ? "s" : ""}`}
                              </span>
                            </span>
                            {missed && <Badge tone="danger">Non réalisée</Badge>}
                            {e.kind === "monthly" && <Badge tone="accent">Examen</Badge>}
                            {e.bestScore !== null && (
                              <span className={cn("w-12 text-right text-sm font-semibold tabular-nums", e.passed ? "text-success" : "text-danger")}>
                                {Math.round(e.bestScore)}%
                              </span>
                            )}
                          </Link>
                        </li>
                      );
                    })}
                </ul>
              </Card>
            </section>
          ))}
        </div>

        <aside>
          <h2 className="mb-3 text-[13px] font-semibold uppercase tracking-wider text-faint">Historique des résultats</h2>
          {results.length ? (
            <Card>
              <ul className="divide-y divide-border">
                {results.slice(0, 30).map((r) => (
                  <li key={r.id}>
                    <Link href={`/evaluations/results/${r.id}`} className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-surface-hover/50">
                      <span className="min-w-0">
                        <span className="block truncate text-[13px] text-text">{r.evaluationTitle}</span>
                        <span className="text-xs text-faint">{dt.format(r.takenAt)}</span>
                      </span>
                      <Badge tone={r.passed ? "success" : "danger"}>{Math.round(r.score)} %</Badge>
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>
          ) : (
            <p className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted">Aucune évaluation passée pour l&apos;instant.</p>
          )}
        </aside>
      </div>
    </div>
  );
}

import Link from "next/link";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/misc";
import { SkillNotes } from "@/components/skills/skill-notes";
import { getProgressData } from "@/lib/data/queries";
import { SKILL_LEVELS, pct, skillProgress } from "@/lib/progress";
import { SKILL_LEVEL_LABEL, SKILL_LEVEL_TONE } from "@/lib/labels";
import { cn } from "@/lib/utils";

export const metadata = { title: "Compétences" };

export default async function SkillsPage() {
  const data = await getProgressData();
  const { skills, modules, progressTasks, progressEvals, evaluations } = data;
  const computed = skills.map((s) => ({ skill: s, p: skillProgress({ moduleNumber: s.moduleNumber, weeks: s.weeks }, progressTasks, progressEvals) }));
  const validated = computed.filter((c) => c.p.validated).length;

  return (
    <div>
      <PageHeader
        title="Mes compétences"
        description={`${validated}/${skills.length} compétences validées par une évaluation pratique`}
      />

      <Card className="mb-6 p-4 text-[13px] leading-relaxed text-muted">
        <p>
          Le niveau est <strong className="text-text">calculé automatiquement</strong>. Terminer les tâches fait progresser jusqu&apos;à
          « En progression » ; il faut <strong className="text-text">réussir les évaluations hebdomadaires</strong> liées pour atteindre
          « Intermédiaire » (compétence validée), puis <strong className="text-text">l&apos;examen du module avec au moins 80 %</strong> pour
          « Maîtrisé ». Un échec à la dernière tentative signale une compétence à réviser.
        </p>
      </Card>

      <div className="space-y-8">
        {modules.map((m) => {
          const items = computed.filter((c) => c.skill.moduleNumber === m.number);
          if (!items.length) return null;
          return (
            <section key={m.id}>
              <h2 className="mb-3 text-[13px] font-semibold uppercase tracking-wider text-faint">
                Module {m.number} · {m.title}
              </h2>
              <div className="grid gap-4 md:grid-cols-2">
                {items.map(({ skill, p }) => {
                  const weekly = evaluations.filter((e) => e.kind === "weekly" && e.weekNumber !== null && skill.weeks.includes(e.weekNumber));
                  const exam = evaluations.find((e) => e.kind === "monthly" && e.moduleNumber === skill.moduleNumber);
                  return (
                    <Card key={skill.id} id={skill.slug} className="scroll-mt-20 p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="flex items-center gap-2 font-semibold">
                            {skill.name}
                            {p.validated && <CheckCircle2 className="h-4 w-4 text-success" aria-label="Compétence validée" />}
                          </h3>
                          <p className="mt-1 text-[13px] text-muted">{skill.description}</p>
                        </div>
                        <Badge tone={SKILL_LEVEL_TONE[p.level]}>{SKILL_LEVEL_LABEL[p.level]}</Badge>
                      </div>

                      <div className="mt-4 flex gap-1" role="img" aria-label={`Niveau ${p.levelIndex + 1} sur 5 : ${SKILL_LEVEL_LABEL[p.level]}`}>
                        {SKILL_LEVELS.slice(1).map((l, i) => (
                          <span key={l} className={cn("h-1.5 flex-1 rounded-full", i < p.levelIndex ? (p.validated ? "bg-success" : "bg-accent") : "bg-surface-2")} />
                        ))}
                      </div>

                      <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
                        <div className="rounded-lg bg-bg-subtle p-2">
                          <dt className="text-[11px] text-faint">Tâches</dt>
                          <dd className="text-sm font-semibold tabular-nums">{pct(p.tasksRatio)}%</dd>
                        </div>
                        <div className="rounded-lg bg-bg-subtle p-2">
                          <dt className="text-[11px] text-faint">Évals hebdo</dt>
                          <dd className="text-sm font-semibold tabular-nums">
                            {p.weeklyPassed}/{p.weeklyTotal}
                          </dd>
                        </div>
                        <div className="rounded-lg bg-bg-subtle p-2">
                          <dt className="text-[11px] text-faint">Examen</dt>
                          <dd className="text-sm font-semibold tabular-nums">{p.examScore !== null ? `${p.examScore}%` : "—"}</dd>
                        </div>
                      </dl>

                      {p.needsReview && (
                        <p className="mt-3 flex items-center gap-2 rounded-lg bg-warning-soft px-3 py-2 text-[13px] text-warning">
                          <AlertTriangle className="h-4 w-4" aria-hidden /> À réviser : la dernière évaluation liée a échoué.
                        </p>
                      )}

                      <div className="mt-4">
                        <p className="text-[12px] font-medium text-faint">Exercices et évaluations associés</p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {skill.weeks.map((w) => (
                            <Link key={w} href={`/roadmap/${w}`} className="rounded-md border border-border px-2 py-0.5 text-xs text-muted hover:border-border-strong hover:text-text">
                              Semaine {w}
                            </Link>
                          ))}
                          {weekly.map((e) => (
                            <Link
                              key={e.id}
                              href={`/evaluations/${e.id}`}
                              className={cn(
                                "rounded-md border px-2 py-0.5 text-xs",
                                e.passed ? "border-success/30 text-success" : "border-border text-muted hover:text-text",
                              )}
                            >
                              Éval. S{e.weekNumber} {e.passed ? "✓" : ""}
                            </Link>
                          ))}
                          {exam && (
                            <Link
                              href={`/evaluations/${exam.id}`}
                              className={cn("rounded-md border px-2 py-0.5 text-xs", exam.passed ? "border-success/30 text-success" : "border-border text-muted hover:text-text")}
                            >
                              Examen M{exam.moduleNumber} {exam.passed ? "✓" : ""}
                            </Link>
                          )}
                        </div>
                      </div>

                      <details className="mt-4 border-t border-border pt-3" open={skill.notes.length > 0}>
                        <summary className="cursor-pointer text-[12px] font-medium text-faint hover:text-muted">
                          Mes notes {skill.notes ? "" : "(vide)"}
                        </summary>
                        <div className="mt-2">
                          <SkillNotes id={skill.id} notes={skill.notes} />
                        </div>
                      </details>
                    </Card>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

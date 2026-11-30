"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getSql } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { scoreEvaluation, type EvalPractical, type EvalQuestion } from "@/lib/scoring";
import { str, type ActionState } from "./common";

export async function submitEvaluation(evaluationId: number, _prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAuth();
  const sql = getSql();
  const [ev] = await sql<{ questions: EvalQuestion[]; practical: EvalPractical; passScore: number }[]>`
    select questions, practical, pass_score from evaluations where id = ${evaluationId}`;
  if (!ev) return { ok: false, error: "Évaluation introuvable." };

  const answers: Record<number, number> = {};
  const missing: number[] = [];
  ev.questions.forEach((q, i) => {
    const raw = str(fd, `q${i}`);
    const n = Number(raw);
    if (raw === "" || !Number.isInteger(n) || n < 0 || n >= q.options.length) missing.push(i + 1);
    else answers[i] = n;
  });
  if (missing.length > 0) {
    return { ok: false, error: `Réponds à toutes les questions (manquantes : ${missing.join(", ")}).` };
  }
  const checks = ev.practical.criteria.map((_, i) => fd.get(`c${i}`) === "on");
  const comment = str(fd, "comment").slice(0, 5000);
  const r = scoreEvaluation(ev.questions, ev.practical, answers, checks, ev.passScore);

  const [row] = await sql<{ id: number }[]>`
    insert into evaluation_results (evaluation_id, score, quiz_score, practical_score, passed, answers,
                                    practical_checks, mistakes, recommendations, comment)
    values (${evaluationId}, ${r.score}, ${r.quizScore}, ${r.practicalScore}, ${r.passed}, ${sql.json(answers)},
            ${sql.json(checks)}, ${sql.json(r.mistakes as never)}, ${r.recommendations}, ${comment})
    returning id`;
  revalidatePath("/", "layout");
  redirect(`/evaluations/results/${row.id}`);
}

export async function deleteEvaluationResult(id: number): Promise<void> {
  await requireAuth();
  await getSql()`delete from evaluation_results where id = ${id}`;
  revalidatePath("/", "layout");
  redirect("/evaluations");
}

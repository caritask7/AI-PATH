/** Correction des évaluations — fonctions pures. */

export interface EvalQuestion {
  q: string;
  options: string[];
  answer: number;
  explanation: string;
  week: number;
  lesson: string;
}

export interface EvalPractical {
  instructions: string;
  criteria: string[];
}

export interface Mistake {
  index: number;
  question: string;
  given: string | null;
  expected: string;
  explanation: string;
  week: number;
  lesson: string;
}

export interface ScoreResult {
  quizScore: number;
  practicalScore: number;
  score: number;
  passed: boolean;
  mistakes: Mistake[];
  recommendations: string[];
}

/** Pondération : QCM 60 %, exercice pratique 40 %. */
export const QUIZ_WEIGHT = 0.6;
export const PRACTICAL_WEIGHT = 0.4;
/** Le QCM doit être au moins à 50 % : l'auto-évaluation pratique ne peut pas compenser seule. */
export const MIN_QUIZ_SCORE = 50;

const round1 = (n: number) => Math.round(n * 10) / 10;

export function scoreEvaluation(
  questions: EvalQuestion[],
  practical: EvalPractical,
  answers: Record<number, number | undefined>,
  checkedCriteria: boolean[],
  passScore: number,
): ScoreResult {
  const mistakes: Mistake[] = [];
  let correct = 0;
  questions.forEach((q, i) => {
    const a = answers[i];
    if (a === q.answer) {
      correct += 1;
    } else {
      mistakes.push({
        index: i,
        question: q.q,
        given: a === undefined || a === null || !q.options[a] ? null : q.options[a],
        expected: q.options[q.answer],
        explanation: q.explanation,
        week: q.week,
        lesson: q.lesson,
      });
    }
  });

  const quizScore = questions.length ? (correct / questions.length) * 100 : 100;
  const criteria = practical.criteria;
  const checked = criteria.filter((_, i) => checkedCriteria[i] === true).length;
  const practicalScore = criteria.length ? (checked / criteria.length) * 100 : 100;
  const score = QUIZ_WEIGHT * quizScore + PRACTICAL_WEIGHT * practicalScore;
  const passed = score >= passScore && quizScore >= MIN_QUIZ_SCORE;

  const recommendations: string[] = [];
  const lessons = new Map<string, number>();
  for (const m of mistakes) lessons.set(`${m.week}|${m.lesson}`, (lessons.get(`${m.week}|${m.lesson}`) ?? 0) + 1);
  for (const [key, n] of [...lessons.entries()].sort((a, b) => b[1] - a[1])) {
    const [week, lesson] = key.split("|");
    recommendations.push(`Revoir la leçon « ${lesson} » (semaine ${week}) — ${n} erreur${n > 1 ? "s" : ""}`);
  }
  criteria.forEach((c, i) => {
    if (checkedCriteria[i] !== true) recommendations.push(`Retravailler l'exercice pratique : ${c}`);
  });
  if (!passed) {
    if (quizScore < MIN_QUIZ_SCORE) recommendations.push(`Le QCM doit atteindre au moins ${MIN_QUIZ_SCORE} %.`);
    recommendations.push(`Repasser l'évaluation après révision (score requis : ${passScore} %).`);
  } else if (recommendations.length === 0) {
    recommendations.push("Aucune lacune détectée : continue sur cette lancée.");
  }

  return {
    quizScore: round1(quizScore),
    practicalScore: round1(practicalScore),
    score: round1(score),
    passed,
    mistakes,
    recommendations,
  };
}

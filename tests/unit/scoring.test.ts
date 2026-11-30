import { describe, expect, it } from "vitest";
import { scoreEvaluation, type EvalQuestion } from "@/lib/scoring";
import { verifyPassword, hashPassword } from "@/lib/password";

const qs: EvalQuestion[] = [0, 1, 2, 3].map((i) => ({
  q: `Q${i}`, options: ["a", "b", "c"], answer: i % 3, explanation: `E${i}`, week: 1, lesson: i < 2 ? "Variables" : "Boucles",
}));
const practical = { instructions: "x", criteria: ["c1", "c2"] };

describe("correction des évaluations", () => {
  it("score parfait", () => {
    const r = scoreEvaluation(qs, practical, { 0: 0, 1: 1, 2: 2, 3: 0 }, [true, true], 70);
    expect(r).toMatchObject({ quizScore: 100, practicalScore: 100, score: 100, passed: true, mistakes: [] });
  });

  it("pondère QCM 60 % / pratique 40 % et liste les erreurs", () => {
    const r = scoreEvaluation(qs, practical, { 0: 0, 1: 1, 2: 0 }, [true, false], 70);
    expect(r.quizScore).toBe(50);
    expect(r.practicalScore).toBe(50);
    expect(r.score).toBe(50);
    expect(r.passed).toBe(false);
    expect(r.mistakes.map((m) => m.index)).toEqual([2, 3]);
    expect(r.mistakes[1].given).toBeNull();
    expect(r.recommendations[0]).toContain("Boucles");
    expect(r.recommendations.some((x) => x.includes("c2"))).toBe(true);
  });

  it("l'auto-évaluation pratique ne compense pas un QCM trop faible", () => {
    const r = scoreEvaluation(qs, practical, { 0: 0 }, [true, true], 50);
    expect(r.score).toBe(55);
    expect(r.passed).toBe(false);
  });
});

describe("mot de passe", () => {
  it("hash et vérifie", async () => {
    const h = await hashPassword("un-mot-de-passe-solide");
    expect(await verifyPassword("un-mot-de-passe-solide", h)).toBe(true);
    expect(await verifyPassword("mauvais", h)).toBe(false);
    expect(await verifyPassword("x", "format-invalide")).toBe(false);
  });
});

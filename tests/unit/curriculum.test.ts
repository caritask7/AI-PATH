import { describe, expect, it } from "vitest";
import { ALL_WEEKS, MODULES, buildAllTasks, buildEvaluations, TOTAL_WEEKS } from "@/content/curriculum";
import { RESOURCES } from "@/content/resources";
import { SKILLS } from "@/content/skills";
import { PROJECTS } from "@/content/projects";

describe("programme pédagogique", () => {
  it("contient 6 modules et 26 semaines consécutives", () => {
    expect(MODULES).toHaveLength(6);
    expect(ALL_WEEKS.map((w) => w.number)).toEqual(Array.from({ length: TOTAL_WEEKS }, (_, i) => i + 1));
  });

  it("respecte les bornes de semaines demandées pour chaque module", () => {
    const ranges = MODULES.map((m) => [m.weeks[0].number, m.weeks.at(-1)!.number]);
    expect(ranges).toEqual([[1, 4], [5, 8], [9, 12], [13, 16], [17, 20], [21, 26]]);
  });

  it("génère 18 tâches par semaine, 3 h par jour sur 6 jours, 468 h au total", () => {
    const tasks = buildAllTasks();
    expect(tasks).toHaveLength(26 * 18);
    for (const w of ALL_WEEKS) {
      const wt = tasks.filter((t) => t.week === w.number);
      expect(wt).toHaveLength(18);
      for (let d = 1; d <= 6; d++) {
        const minutes = wt.filter((t) => t.day === d).reduce((s, t) => s + t.estimatedMinutes, 0);
        expect(minutes).toBe(180);
      }
      expect(wt.some((t) => t.day === 7)).toBe(false); // jour de repos
    }
    expect(tasks.reduce((s, t) => s + t.estimatedMinutes, 0)).toBe(468 * 60);
  });

  it("chaque tâche a un titre, une description et des critères de validation", () => {
    for (const t of buildAllTasks()) {
      expect(t.title.length).toBeGreaterThan(3);
      expect(t.description.length).toBeGreaterThan(10);
      expect(t.validationCriteria.length).toBeGreaterThan(0);
    }
  });

  it("chaque semaine a des leçons avec ressources et des références de leçons valides", () => {
    for (const w of ALL_WEEKS) {
      expect(w.lessons.length).toBeGreaterThanOrEqual(3);
      for (const l of w.lessons) expect(l.resources.length).toBeGreaterThan(0);
      for (const d of w.days) expect(w.lessons[d.lesson]).toBeDefined();
      for (const q of w.quiz) expect(w.lessons[q.lesson]).toBeDefined();
      expect(w.validation.length).toBeGreaterThan(0);
      expect(w.practical.criteria.length).toBeGreaterThan(0);
    }
  });

  it("les QCM sont bien formés", () => {
    for (const w of ALL_WEEKS) {
      expect(w.quiz.length).toBeGreaterThanOrEqual(5);
      for (const q of w.quiz) {
        expect(q.options.length).toBeGreaterThanOrEqual(3);
        expect(q.answer).toBeGreaterThanOrEqual(0);
        expect(q.answer).toBeLessThan(q.options.length);
        expect(new Set(q.options).size).toBe(q.options.length);
      }
    }
  });

  it("génère 26 évaluations hebdomadaires et 6 examens", () => {
    const evals = buildEvaluations();
    expect(evals.filter((e) => e.kind === "weekly")).toHaveLength(26);
    expect(evals.filter((e) => e.kind === "monthly")).toHaveLength(6);
    expect(new Set(evals.map((e) => e.key)).size).toBe(evals.length);
    for (const e of evals.filter((x) => x.kind === "monthly")) expect(e.questions.length).toBeGreaterThanOrEqual(8);
  });

  it("toutes les ressources sont des URLs https uniques", () => {
    const urls = Object.values(RESOURCES).map((r) => r.url);
    for (const u of urls) expect(u).toMatch(/^https:\/\//);
    expect(new Set(urls).size).toBe(urls.length);
  });

  it("compétences et projets sont reliés à des modules / semaines existants", () => {
    for (const s of SKILLS) {
      for (const w of s.weeks) expect(MODULES[s.module - 1].weeks.some((x) => x.number === w)).toBe(true);
    }
    expect(PROJECTS.map((p) => p.module)).toEqual([1, 2, 3, 4, 5, 6]);
  });
});

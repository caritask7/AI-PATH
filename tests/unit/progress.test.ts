import { describe, expect, it } from "vitest";
import {
  computeAlerts, globalProgress, moduleProgress, pace, remainingEstimate, skillProgress,
  weekProgress, weeklyHistory, type ProgressEvaluation, type ProgressTask,
} from "@/lib/progress";

const START = "2026-01-05";

function weekTasks(week: number, doneCount = 0): ProgressTask[] {
  const out: ProgressTask[] = [];
  let id = week * 100;
  for (let day = 1; day <= 6; day++) {
    for (const minutes of [45, 90, 45]) {
      out.push({ id: id++, weekNumber: week, moduleNumber: 1, day, status: "todo", estimatedMinutes: minutes, actualMinutes: 0 });
    }
  }
  out.slice(0, doneCount).forEach((t) => (t.status = "done"));
  return out;
}

function evaluation(over: Partial<ProgressEvaluation>): ProgressEvaluation {
  return { id: 1, kind: "weekly", moduleNumber: 1, weekNumber: 1, passScore: 70, attempts: 0, bestScore: null, passed: false, lastFailed: false, ...over };
}

describe("progression d'une semaine", () => {
  it("n'est pas validée si les tâches sont terminées mais l'évaluation non réussie", () => {
    const tasks = weekTasks(1, 18);
    const wp = weekProgress(1, tasks, [evaluation({})]);
    expect(wp.tasksComplete).toBe(true);
    expect(wp.validated).toBe(false);
    expect(wp.ratio).toBeCloseTo(0.8);
  });

  it("est validée quand tâches terminées ET évaluation réussie", () => {
    const wp = weekProgress(1, weekTasks(1, 18), [evaluation({ attempts: 1, bestScore: 80, passed: true })]);
    expect(wp.validated).toBe(true);
    expect(wp.ratio).toBe(1);
  });

  it("une évaluation réussie ne valide pas une semaine aux tâches incomplètes", () => {
    const wp = weekProgress(1, weekTasks(1, 10), [evaluation({ attempts: 1, bestScore: 90, passed: true })]);
    expect(wp.validated).toBe(false);
  });
});

describe("progression globale", () => {
  it("vaut 0 au départ et 1 quand tout est fait", () => {
    const tasks = [...weekTasks(1), ...weekTasks(2)];
    const evals = [evaluation({ id: 1, weekNumber: 1 }), evaluation({ id: 2, weekNumber: 2 })];
    expect(globalProgress(tasks, evals).ratio).toBe(0);
    tasks.forEach((t) => (t.status = "done"));
    evals.forEach((e) => (e.passed = true));
    expect(globalProgress(tasks, evals).ratio).toBe(1);
  });

  it("pondère par la durée des tâches et le poids des évaluations", () => {
    const tasks = weekTasks(1);
    tasks[1].status = "done"; // 90 min
    const g = globalProgress(tasks, [evaluation({})]);
    expect(g.ratio).toBeCloseTo(90 / (1080 + 120));
    expect(g.tasksDone).toBe(1);
    expect(g.tasksRemaining).toBe(17);
  });

  it("exclut les tâches personnelles non planifiées", () => {
    const tasks = weekTasks(1, 18);
    const withCustom = [...tasks, { id: 999, weekNumber: null, moduleNumber: null, day: null, status: "todo" as const, estimatedMinutes: 600, actualMinutes: 0 }];
    expect(globalProgress(withCustom, []).ratio).toBe(1);
    expect(globalProgress(withCustom, []).tasksTotal).toBe(18);
  });
});

describe("progression d'un module", () => {
  it("exige toutes les semaines validées et l'examen réussi", () => {
    const tasks = [...weekTasks(1, 18), ...weekTasks(2, 18)];
    const evals = [
      evaluation({ id: 1, weekNumber: 1, passed: true, attempts: 1 }),
      evaluation({ id: 2, weekNumber: 2, passed: true, attempts: 1 }),
      evaluation({ id: 3, kind: "monthly", weekNumber: null }),
    ];
    const mp = moduleProgress({ number: 1, startWeek: 1, endWeek: 2 }, tasks, evals);
    expect(mp.weeksValidated).toBe(2);
    expect(mp.validated).toBe(false);
    evals[2].passed = true;
    expect(moduleProgress({ number: 1, startWeek: 1, endWeek: 2 }, tasks, evals).validated).toBe(true);
  });
});

describe("rythme", () => {
  it("ne compte que les tâches prévues avant aujourd'hui", () => {
    const tasks = weekTasks(1);
    // jour 2 : seules les 3 tâches du jour 1 étaient dues ; elles sont faites
    tasks.slice(0, 3).forEach((t) => (t.status = "done"));
    const p = pace(START, "2026-01-06", tasks);
    expect(p.expectedMinutes).toBe(180);
    expect(p.doneMinutes).toBe(180);
    expect(p.overdueCount).toBe(0); // les tâches du jour même ne sont pas en retard
    expect(p.status).toBe("on_track");
  });

  it("est en retard quand des tâches passées ne sont pas faites", () => {
    const p = pace(START, "2026-01-08", weekTasks(1));
    expect(p.expectedMinutes).toBe(540);
    expect(p.status).toBe("behind");
  });

  it("n'est pas en retard le premier jour au matin", () => {
    expect(pace(START, START, weekTasks(1)).status).toBe("not_started");
  });

  it("signale l'absence de retard avant le début du programme", () => {
    expect(pace(START, "2026-01-01", weekTasks(1)).status).toBe("not_started");
  });

  it("compte les tâches en retard", () => {
    expect(pace(START, "2026-01-07", weekTasks(1)).overdueCount).toBe(6);
  });
});

describe("compétences", () => {
  const skill = { moduleNumber: 1, weeks: [1] };
  it("ne dépasse pas « En progression » sans évaluation réussie", () => {
    const sp = skillProgress(skill, weekTasks(1, 18), [evaluation({})]);
    expect(sp.level).toBe("progressing");
    expect(sp.validated).toBe(false);
  });

  it("devient intermédiaire avec l'évaluation hebdo, maîtrisée avec l'examen ≥ 80 %", () => {
    const evals = [
      evaluation({ passed: true, attempts: 1, bestScore: 75 }),
      evaluation({ id: 2, kind: "monthly", weekNumber: null, passed: true, attempts: 1, bestScore: 75 }),
    ];
    expect(skillProgress(skill, weekTasks(1, 18), evals).level).toBe("intermediate");
    evals[1].bestScore = 85;
    const sp = skillProgress(skill, weekTasks(1, 18), evals);
    expect(sp.level).toBe("mastered");
    expect(sp.validated).toBe(true);
  });

  it("demande une révision après un échec", () => {
    const sp = skillProgress(skill, weekTasks(1, 3), [evaluation({ attempts: 1, bestScore: 40, lastFailed: true })]);
    expect(sp.needsReview).toBe(true);
    expect(sp.level).toBe("beginner");
  });
});

describe("alertes", () => {
  it("détecte retards, semaines non validées, évaluations manquées et compétences à réviser", () => {
    const tasks = [...weekTasks(1, 18), ...weekTasks(2, 0)];
    const evals = [
      evaluation({ id: 1, weekNumber: 1, attempts: 1, lastFailed: true, bestScore: 30 }),
      evaluation({ id: 2, weekNumber: 2 }),
    ];
    const alerts = computeAlerts({
      startDate: START, today: "2026-01-20", tasks, evals,
      modules: [{ number: 1, startWeek: 1, endWeek: 4 }],
      skills: [{ name: "Python", slug: "python", moduleNumber: 1, weeks: [1, 2] }],
    });
    const kinds = alerts.map((a) => a.kind);
    expect(kinds).toContain("task_overdue");
    expect(kinds.filter((k) => k === "week_incomplete")).toHaveLength(2);
    expect(kinds).toContain("evaluation_missing");
    expect(kinds).toContain("skill_review");
  });

  it("aucune alerte au premier jour", () => {
    const alerts = computeAlerts({
      startDate: START, today: START, tasks: weekTasks(1), evals: [evaluation({})],
      modules: [{ number: 1, startWeek: 1, endWeek: 4 }], skills: [],
    });
    expect(alerts).toEqual([]);
  });
});

describe("estimations et historique", () => {
  it("estime le temps restant selon les heures quotidiennes", () => {
    const r = remainingEstimate(weekTasks(1), START, 3, 6);
    expect(r.remainingMinutes).toBe(1080);
    expect(r.studyDays).toBe(6);
    expect(r.calendarDays).toBe(7);
    expect(r.estimatedEndDate).toBe("2026-01-11"); // = fin de la semaine 1
  });

  it("agrège les minutes par semaine", () => {
    const h = weeklyHistory(START, "2026-01-14", [{ date: "2026-01-05", minutes: 60 }, { date: "2026-01-13", minutes: 30 }], [{ date: "2026-01-06" }]);
    expect(h).toHaveLength(2);
    expect(h[0]).toMatchObject({ label: "S1", minutes: 60, tasksDone: 1 });
    expect(h[1]).toMatchObject({ label: "S2", minutes: 30 });
  });
});

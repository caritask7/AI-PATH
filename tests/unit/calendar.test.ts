import { describe, expect, it } from "vitest";
import { addDays, dateToWeekDay, diffDays, formatMinutes, isIsoDate, plannedDate, programEndDate, programPosition, todayIso, weekRange } from "@/lib/calendar";

describe("calendrier", () => {
  it("calcule les dates planifiées à partir de la date de début", () => {
    expect(plannedDate("2026-01-05", 1, 1)).toBe("2026-01-05");
    expect(plannedDate("2026-01-05", 1, 6)).toBe("2026-01-10");
    expect(plannedDate("2026-01-05", 2, 1)).toBe("2026-01-12");
    expect(weekRange("2026-01-05", 1)).toEqual({ start: "2026-01-05", end: "2026-01-11" });
    expect(programEndDate("2026-01-05")).toBe(addDays("2026-01-05", 26 * 7 - 1));
  });

  it("gère les changements de mois, d'année et les années bissextiles", () => {
    expect(addDays("2028-02-28", 1)).toBe("2028-02-29");
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(diffDays("2026-03-28", "2026-03-30")).toBe(2); // passage à l'heure d'été
  });

  it("situe aujourd'hui dans le programme", () => {
    expect(programPosition("2026-01-05", "2026-01-04").phase).toBe("before");
    expect(programPosition("2026-01-05", "2026-01-05")).toMatchObject({ phase: "running", week: 1, day: 1 });
    expect(programPosition("2026-01-05", "2026-01-18")).toMatchObject({ week: 2, day: 7 });
    expect(programPosition("2026-01-05", addDays("2026-01-05", 26 * 7)).phase).toBe("finished");
  });

  it("convertit une date en semaine / jour", () => {
    expect(dateToWeekDay("2026-01-05", "2026-01-13")).toEqual({ week: 2, day: 2 });
    expect(dateToWeekDay("2026-01-05", "2026-01-01")).toBeNull();
  });

  it("valide les dates ISO", () => {
    expect(isIsoDate("2026-02-30")).toBe(false);
    expect(isIsoDate("2026-02-28")).toBe(true);
    expect(isIsoDate("28/02/2026")).toBe(false);
  });

  it("formate les durées et la date du jour dans un fuseau", () => {
    expect(formatMinutes(45)).toBe("45 min");
    expect(formatMinutes(90)).toBe("1 h 30");
    expect(formatMinutes(180)).toBe("3 h");
    expect(todayIso(new Date("2026-06-30T23:30:00Z"), "Europe/Paris")).toBe("2026-07-01");
  });
});

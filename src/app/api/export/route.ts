import { NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";
import { getSql } from "@/lib/db";
import { todayIso } from "@/lib/calendar";

export const dynamic = "force-dynamic";

const TABLES = [
  "user_settings", "modules", "weeks", "lessons", "tasks", "study_sessions", "skills",
  "projects", "project_steps", "evaluations", "evaluation_results", "journal_entries",
] as const;

export async function GET() {
  if (!(await isAuthenticated())) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  const sql = getSql();
  const data: Record<string, unknown> = { exportedAt: new Date().toISOString(), app: "AI PATH", version: 1 };
  for (const t of TABLES) data[t] = await sql`select * from ${sql(t)} order by 1`;
  return new NextResponse(JSON.stringify(data, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="ai-path-export-${todayIso()}.json"`,
      "Cache-Control": "no-store",
    },
  });
}

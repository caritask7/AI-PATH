import { createSql } from "../../src/lib/db";
import { migrate } from "../../src/lib/migrate";
import { seedDatabase } from "../../src/lib/seed";
import { addDays, todayIso } from "../../src/lib/calendar";
import { E2E } from "../../playwright.config";

/** Base e2e neuve ; programme démarré il y a 8 jours (semaine 2, jour 2) pour avoir des retards réels. */
export default async function globalSetup() {
  const sql = createSql(E2E.databaseUrl, 1);
  try {
    await sql.unsafe("drop schema if exists public cascade; create schema public;");
    await migrate(sql);
    await seedDatabase(sql);
    await sql`update user_settings set start_date = ${addDays(todayIso(new Date(), "Europe/Paris"), -8)}`;
  } finally {
    await sql.end();
  }
}

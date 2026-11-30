/**
 * Applique les migrations puis insère le programme (idempotent).
 *   npm run db:setup            → migrations + programme si absent
 *   npm run db:setup -- --reset → efface toute la progression et réinsère le programme
 */
import { createSql } from "../src/lib/db";
import { migrate } from "../src/lib/migrate";
import { seedDatabase } from "../src/lib/seed";

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL manquante (fichier .env.local)");
  const sql = createSql(url, 1);
  try {
    const applied = await migrate(sql);
    console.log(applied.length ? `Migrations appliquées : ${applied.join(", ")}` : "Schéma à jour.");
    const reset = process.argv.includes("--reset");
    const result = await seedDatabase(sql, { reset });
    console.log(result === "seeded" ? "Programme AI PATH inséré (26 semaines)." : "Programme déjà présent, rien à faire.");
  } finally {
    await sql.end();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

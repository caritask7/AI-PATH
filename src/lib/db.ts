import postgres from "postgres";

/**
 * Client PostgreSQL (Supabase) — utilisé uniquement côté serveur.
 * DATABASE_URL n'est jamais exposée au navigateur (pas de préfixe NEXT_PUBLIC_).
 */
export type Sql = postgres.Sql;

const globalForDb = globalThis as unknown as { __aipathSql?: Sql };

export function createSql(url: string, max = 5): Sql {
  return postgres(url, {
    max,
    idle_timeout: 20,
    connect_timeout: 15,
    // compatible avec le pooler Supabase en mode transaction
    prepare: false,
    transform: postgres.camel,
    onnotice: () => {},
    types: {
      // dates SQL renvoyées telles quelles ("YYYY-MM-DD") : pas de décalage de fuseau
      date: {
        to: 1082,
        from: [1082],
        serialize: (x: string) => x,
        parse: (x: string) => x,
      },
      numeric: {
        to: 1700,
        from: [1700],
        serialize: (x: number) => String(x),
        parse: (x: string) => Number(x),
      },
    },
  });
}

export function getSql(): Sql {
  if (!globalForDb.__aipathSql) {
    const url = process.env.DATABASE_URL;
    if (!url) {
      throw new Error("DATABASE_URL n'est pas définie. Voir .env.example.");
    }
    globalForDb.__aipathSql = createSql(url);
  }
  return globalForDb.__aipathSql;
}

// Cloudflare D1 is a Workers-only binding and is unavailable on Vercel, so the
// binding-based database is disabled for this deployment.
// import { env } from "cloudflare:workers";
// import { drizzle } from "drizzle-orm/d1";
// import * as schema from "./schema";

export function getDb(): never {
  throw new Error(
    "Database disabled: this deployment has no Cloudflare D1 binding. " +
      "To restore persistence on Vercel, wire a Vercel-compatible database " +
      "(e.g. Postgres via drizzle-orm/postgres-js, or libSQL/Turso) and " +
      "reimplement getDb() against db/schema.ts."
  );
}

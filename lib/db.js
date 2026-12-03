import { neon } from "@neondatabase/serverless";

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  throw new Error("DATABASE_URL is not set. Add it to .env.local (Neon).");
}

export const sql = neon(DATABASE_URL);

let schemaReady = null;

async function createSchema() {
  await sql`
    create table if not exists collections (
      name text not null,
      seq bigint not null,
      data jsonb not null,
      primary key (name, seq)
    )
  `;
}

export function ensureSchema() {
  if (!schemaReady) {
    schemaReady = createSchema().catch((error) => {
      schemaReady = null;
      throw error;
    });
  }
  return schemaReady;
}
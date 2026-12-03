import { neon } from "@neondatabase/serverless";

let client = null;

function getClient() {
  if (!client) {
    const url = process.env.DATABASE_URL;
    if (!url) {
      throw new Error("DATABASE_URL is not set. Add it to the environment (Neon).");
    }
    client = neon(url);
  }
  return client;
}

export function sql(strings, ...values) {
  return getClient()(strings, ...values);
}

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
import { sql, ensureSchema } from "./db";

async function readCollection(name) {
  await ensureSchema();
  const rows = await sql`
    select data from collections where name = ${name} order by seq asc
  `;
  return rows.map((row) => row.data);
}

export async function appendRecord(name, record) {
  await ensureSchema();
  const [row] = await sql`
    select coalesce(max(seq) + 1, 0) as next from collections where name = ${name}
  `;
  await sql`
    insert into collections (name, seq, data)
    values (${name}, ${Number(row.next)}, ${JSON.stringify(record)}::jsonb)
  `;
  return record;
}

export async function readRecords(name) {
  return readCollection(name);
}

export async function writeRecords(name, records) {
  await ensureSchema();
  const list = Array.isArray(records) ? records : [];
  await sql`delete from collections where name = ${name}`;
  for (let index = 0; index < list.length; index += 1) {
    await sql`
      insert into collections (name, seq, data)
      values (${name}, ${index}, ${JSON.stringify(list[index])}::jsonb)
    `;
  }
  return list;
}

export async function removeRecord(name, predicate) {
  const records = await readCollection(name);
  const kept = records.filter((record, index) => !predicate(record, index));
  if (kept.length !== records.length) {
    await writeRecords(name, kept);
  }
  return records.length - kept.length;
}

export async function patchRecord(name, predicate, changes) {
  const records = await readCollection(name);
  let updated = null;
  const next = records.map((record, index) => {
    if (!predicate(record, index)) return record;
    updated = { ...record, ...changes };
    return updated;
  });
  if (updated) await writeRecords(name, next);
  return updated;
}
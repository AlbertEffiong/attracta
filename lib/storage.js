import { promises as fs } from "fs";
import path from "path";

const DATA_DIR = path.join(process.cwd(), "data");

async function readCollection(file) {
  try {
    const raw = await fs.readFile(path.join(DATA_DIR, file), "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function appendRecord(file, record) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const records = await readCollection(file);
  records.push(record);
  await fs.writeFile(
    path.join(DATA_DIR, file),
    JSON.stringify(records, null, 2),
    "utf8"
  );
  return record;
}

export async function readRecords(file) {
  return readCollection(file);
}

export async function writeRecords(file, records) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(
    path.join(DATA_DIR, file),
    JSON.stringify(records, null, 2),
    "utf8"
  );
  return records;
}

export async function removeRecord(file, predicate) {
  const records = await readCollection(file);
  const kept = records.filter((record, index) => !predicate(record, index));
  await writeRecords(file, kept);
  return records.length - kept.length;
}

export async function patchRecord(file, predicate, changes) {
  const records = await readCollection(file);
  let updated = null;
  const next = records.map((record, index) => {
    if (!predicate(record, index)) return record;
    updated = { ...record, ...changes };
    return updated;
  });
  if (updated) await writeRecords(file, next);
  return updated;
}

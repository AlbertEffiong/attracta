import { randomUUID } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-api";

export const runtime = "nodejs";

const MAX_BYTES = 10 * 1024 * 1024;

const ALLOWED = {
  "image/jpeg": {
    ext: "jpg",
    matches: (bytes) => bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
  },
  "image/png": {
    ext: "png",
    matches: (bytes) =>
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
  },
  "image/webp": {
    ext: "webp",
    matches: (bytes) =>
      bytes.toString("ascii", 0, 4) === "RIFF" &&
      bytes.toString("ascii", 8, 12) === "WEBP"
  },
  "image/gif": {
    ext: "gif",
    matches: (bytes) =>
      bytes.toString("ascii", 0, 6) === "GIF87a" ||
      bytes.toString("ascii", 0, 6) === "GIF89a"
  }
};

export async function POST(request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");

  if (!file || typeof file === "string" || typeof file.arrayBuffer !== "function") {
    return NextResponse.json({ error: "Choose an image to upload." }, { status: 400 });
  }

  const type = String(file.type || "").toLowerCase();
  const spec = ALLOWED[type];

  if (!spec) {
    return NextResponse.json(
      { error: "Use a JPEG, PNG, WebP or GIF image." },
      { status: 415 }
    );
  }

  if (!file.size || file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "Image must be between 1 byte and 10 MB." },
      { status: 400 }
    );
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  if (!spec.matches(bytes)) {
    return NextResponse.json({ error: "That file is not a valid image." }, { status: 415 });
  }

  const filename = `${Date.now()}-${randomUUID()}.${spec.ext}`;
  const uploadDir = path.join(process.cwd(), "public", "uploads");
  await fs.mkdir(uploadDir, { recursive: true });
  await fs.writeFile(path.join(uploadDir, filename), bytes);

  return NextResponse.json(
    { url: `/uploads/${filename}`, name: filename, size: bytes.length, type },
    { status: 201 }
  );
}

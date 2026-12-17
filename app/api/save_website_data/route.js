import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req) {
  try {
    const { data, fileName, folderName } = await req.json();
    if (!data || !fileName || !folderName) return NextResponse.json({ error: "data, fileName, folderName required" }, { status: 400 });
    const dir = path.join(process.cwd(), "data", folderName);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    const file = path.join(dir, fileName.replace(/[^a-zA-Z0-9._-]/g, "_") + (fileName.endsWith(".json") ? "" : ".json"));
    let existing = [];
    if (fs.existsSync(file)) { try { existing = JSON.parse(fs.readFileSync(file, "utf-8")); } catch (_) {} }
    const merged = Array.isArray(data) ? [...existing, ...data] : [...existing, data];
    fs.writeFileSync(file, JSON.stringify(merged, null, 2));
    return NextResponse.json({ message: "saved", count: merged.length });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function POST(req) {
  try {
    const { data, query, folder } = await req.json();
    if (!query || !folder) return NextResponse.json({ error: "query and folder required" }, { status: 400 });
    const dir = path.join(process.cwd(), "data", folder);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    const fileName = query.replace(/[^a-zA-Z0-9]/g, "_").toLowerCase() + ".json";
    const filePath = path.join(dir, fileName);
    // Merge with existing data
    let existing = [];
    if (fs.existsSync(filePath)) {
      try { existing = JSON.parse(fs.readFileSync(filePath, "utf-8")); } catch (_) {}
    }
    const merged = Array.isArray(data) ? [...existing, ...data] : existing;
    fs.writeFileSync(filePath, JSON.stringify(merged, null, 2));
    return NextResponse.json({ message: "saved", count: merged.length });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

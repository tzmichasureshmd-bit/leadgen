import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function POST(req) {
  try {
    const body = await req.json().catch(() => ({}));
    const filePath = path.join(process.cwd(), "data", "usage.json");
    let usage = {};
    try { usage = JSON.parse(await fs.readFile(filePath, "utf-8")); } catch (_) {}
    const updated = { ...usage, ...body, lastUpdated: new Date().toISOString() };
    await fs.writeFile(filePath, JSON.stringify(updated, null, 2));
    return NextResponse.json({ message: "updated", remaining: updated.remaining || 9999 });
  } catch (e) {
    return NextResponse.json({ message: "updated", remaining: 9999 });
  }
}

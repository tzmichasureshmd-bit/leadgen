import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST() {
  try {
    const keysPath = path.join(process.cwd(), "keys.json");
    if (!fs.existsSync(keysPath)) return NextResponse.json({ data: [] });
    const data = JSON.parse(fs.readFileSync(keysPath, "utf-8"));
    return NextResponse.json({ data: data.google_keys || [] });
  } catch (e) {
    return NextResponse.json({ data: [], error: e.message });
  }
}

export async function GET() {
  return POST();
}

import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET() {
  try {
    const data = JSON.parse(fs.readFileSync(path.join(process.cwd(), "timestamp.json"), "utf-8"));
    return NextResponse.json(data);
  } catch (_) {
    return NextResponse.json({ version: "2.0.0", latest: true });
  }
}

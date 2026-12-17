import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function POST(req) {
  try {
    const { folder } = await req.json();
    const dir = path.join(process.cwd(), "data", folder);
    if (!fs.existsSync(dir)) return NextResponse.json([]);
    const files = fs.readdirSync(dir)
      .filter(f => f.endsWith(".json"))
      .map(f => ({ name: f, time: fs.statSync(path.join(dir, f)).mtime.getTime() }))
      .sort((a, b) => b.time - a.time)
      .map(f => f.name.replace(/_/g, " ").replace(".json", ""));
    return NextResponse.json(files);
  } catch (e) {
    return NextResponse.json([]);
  }
}

import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function POST(req) {
  try {
    const { query, folder } = await req.json();
    if (!query) return NextResponse.json({ error: "query required" }, { status: 400 });
    const dir = path.join(process.cwd(), "data", folder);
    const fileName = query.replace(/[^a-zA-Z0-9]/g, "_").toLowerCase() + ".json";
    const filePath = path.join(dir, fileName);
    if (!fs.existsSync(filePath)) return NextResponse.json([]);
    const data = JSON.parse(fs.readFileSync(filePath, "utf-8") || "[]");
    return NextResponse.json(data);
  } catch (e) {
    return NextResponse.json([]);
  }
}

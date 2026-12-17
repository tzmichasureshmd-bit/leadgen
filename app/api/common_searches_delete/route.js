import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function POST(req) {
  try {
    const { query, folder } = await req.json();
    const dir = path.join(process.cwd(), "data", folder);
    const fileName = query.replace(/[^a-zA-Z0-9]/g, "_").toLowerCase() + ".json";
    const filePath = path.join(dir, fileName);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    return NextResponse.json({ message: "deleted" });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

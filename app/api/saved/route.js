import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function POST(req) {
  try {
    const { data, folder, fileName } = await req.json();
    if (!data || !folder) return NextResponse.json({ error: "data and folder required" }, { status: 400 });
    const dir = path.join(process.cwd(), "data", "saved_exports");
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    const name = fileName || `${folder}_${Date.now()}.json`;
    const filePath = path.join(dir, name);
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
    return NextResponse.json({ message: "SUC", file: name });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

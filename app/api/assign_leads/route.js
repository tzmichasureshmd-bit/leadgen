import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import fs from "fs";
import path from "path";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function POST(req) {
  try {
    const { email, data, fileName } = await req.json();
    if (!email || !data) return NextResponse.json({ error: "email and data required" }, { status: 400 });
    // Save locally
    const dir = path.join(process.cwd(), "data", "saved_exports");
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    const filePath = path.join(dir, `assigned_${fileName || "leads"}_${Date.now()}.json`);
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
    return NextResponse.json({ message: "Leads assigned successfully", count: data.length });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

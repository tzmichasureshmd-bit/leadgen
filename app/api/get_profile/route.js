import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req) {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get("authToken")?.value || req.headers.get("authorization")?.replace("Bearer ", "");
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "tzmicha-secret-2024");
    const usersPath = path.join(process.cwd(), "data", "users.json");
    const users = JSON.parse(fs.readFileSync(usersPath, "utf-8"));
    const user = users.find(u => u.email === decoded.email);
    if (!user) return NextResponse.json({ error: "Not found" }, { status: 404 });
    const { passwordHash, ...safe } = user;
    return NextResponse.json(safe);
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 401 });
  }
}

export async function POST(req) {
  return GET(req);
}

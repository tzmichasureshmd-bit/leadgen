import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function POST(req) {
  try {
    const body = await req.json();
    const cookieStore = cookies();
    const token = cookieStore.get("authToken")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "tzmicha-secret-2024");
    const usersPath = path.join(process.cwd(), "data", "users.json");
    let users = JSON.parse(fs.readFileSync(usersPath, "utf-8"));
    users = users.map(u => u.email === decoded.email ? { ...u, ...body, email: u.email } : u);
    fs.writeFileSync(usersPath, JSON.stringify(users, null, 2));
    return NextResponse.json({ message: "Profile updated successfully" });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req) {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get("authToken")?.value || req.headers.get("authorization")?.replace("Bearer ", "");
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const secret = process.env.JWT_SECRET || "tzmicha-secret-2024";
    const decoded = jwt.verify(token, secret);

    const usersPath = path.join(process.cwd(), "data", "users.json");
    const users = JSON.parse(fs.readFileSync(usersPath, "utf-8"));
    const user = users.find(u => u.id === decoded.id || u.email === decoded.email);
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    return NextResponse.json({
      id: user.id, name: user.name, email: user.email, role: user.role,
      purchase_code: user.purchase_code || null, valid_till: user.valid_till || null,
      country: user.country || "India", countryCode: user.countryCode || "91",
      countryISO: user.countryISO || "IN", device_ids: user.device_ids || [],
      reseller_email: user.reseller_email || "admin@tzmichasolutions.com",
      single_module: user.single_module || false,
    });
  } catch (e) {
    return NextResponse.json({ error: "Invalid token" }, { status: 401 });
  }
}

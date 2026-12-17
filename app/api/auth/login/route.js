import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req) {
  try {
    const { email, password } = await req.json();
    if (!email || !password) return NextResponse.json({ success: false, error: "Email and password required." }, { status: 400 });

    const usersPath = path.join(process.cwd(), "data", "users.json");
    let users = [];
    try { users = JSON.parse(fs.readFileSync(usersPath, "utf-8")); } catch (_) {}

    const user = users.find(u => u.email?.toLowerCase() === email.toLowerCase());
    if (!user) return NextResponse.json({ success: false, error: "Invalid email or password." }, { status: 401 });

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) return NextResponse.json({ success: false, error: "Invalid email or password." }, { status: 401 });

    const secret = process.env.JWT_SECRET || "tzmicha-secret-2024";
    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, secret, { expiresIn: "30d" });

    const userData = {
      id: user.id, name: user.name, email: user.email, role: user.role,
      purchase_code: user.purchase_code || null, valid_till: user.valid_till || null,
      country: user.country || "India", countryCode: user.countryCode || "91",
      countryISO: user.countryISO || "IN", device_ids: user.device_ids || [],
      reseller_email: user.reseller_email || "admin@tzmichasolutions.com",
      single_module: user.single_module || false,
    };

    const res = NextResponse.json({ success: true, user: userData, access_token: token });
    res.cookies.set("authToken", token, { httpOnly: false, maxAge: 60 * 60 * 24 * 30, path: "/" });
    return res;
  } catch (e) {
    return NextResponse.json({ success: false, error: "Server error: " + e.message }, { status: 500 });
  }
}

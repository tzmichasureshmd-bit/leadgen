import { NextResponse } from "next/server";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function POST(req) {
  try {
    const { email } = await req.json();
    if (!email) return NextResponse.json({ valid: false, reason: "No email provided" });
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) return NextResponse.json({ valid: false, reason: "Invalid email format" });
    const domain = email.split("@")[1];
    const disposable = ["mailinator.com","guerrillamail.com","tempmail.com","throwaway.email","yopmail.com"];
    if (disposable.includes(domain)) return NextResponse.json({ valid: false, reason: "Disposable email domain" });
    // Basic MX check via DNS
    try {
      const dns = await import("dns/promises");
      const mx = await dns.resolveMx(domain);
      if (mx && mx.length > 0) return NextResponse.json({ valid: true, reason: "Valid email with MX record", domain });
      return NextResponse.json({ valid: false, reason: "No MX record found" });
    } catch (_) {
      return NextResponse.json({ valid: false, reason: "Domain not found" });
    }
  } catch (e) {
    return NextResponse.json({ valid: false, reason: e.message });
  }
}

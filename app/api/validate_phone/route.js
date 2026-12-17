import { NextResponse } from "next/server";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function POST(req) {
  try {
    const { phone, countryCode, countryISO } = await req.json();
    if (!phone) return NextResponse.json({ valid: false });
    const cleaned = phone.replace(/\D/g, "");
    if (cleaned.length < 7 || cleaned.length > 15) return NextResponse.json({ valid: false, reason: "Invalid length" });
    try {
      const { phone: phoneLib } = await import("phone");
      const result = phoneLib(`+${countryCode || "91"}${cleaned}`);
      if (result.isValid) return NextResponse.json({ valid: true, phone: result.phoneNumber, country: result.countryIso2, carrier: "N/A", type: "mobile" });
    } catch (_) {}
    return NextResponse.json({ valid: cleaned.length >= 10, phone: cleaned, country: countryISO || "IN", carrier: "N/A", type: "unknown" });
  } catch (e) {
    return NextResponse.json({ valid: false, reason: e.message });
  }
}

import { NextResponse } from "next/server";
import axios from "axios";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function POST(req) {
  try {
    const { numbers, countryCode, API_KEY } = await req.json();
    if (!numbers?.length) return NextResponse.json({ whatsapp_numbers: [] });
    if (API_KEY) {
      try {
        const res = await axios.post("https://api.whatsapp-checker.com/v1/check", { numbers: numbers.map(n => `${countryCode}${n}`), api_key: API_KEY }, { timeout: 30000 });
        const active = (res.data?.results || []).filter(r => r.exists).map(r => r.number.replace(countryCode, ""));
        return NextResponse.json({ whatsapp_numbers: active });
      } catch (_) {}
    }
    // Without API key, return empty (real check requires API)
    return NextResponse.json({ whatsapp_numbers: [] });
  } catch (e) {
    return NextResponse.json({ whatsapp_numbers: [], error: e.message });
  }
}

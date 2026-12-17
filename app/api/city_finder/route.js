import { NextResponse } from "next/server";
import axios from "axios";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function POST(req) {
  try {
    const { countryISO, stateISO } = await req.json();
    if (!countryISO) return NextResponse.json([]);
    const headers = { "X-CSCAPI-KEY": "API_KEY" };
    let url = stateISO
      ? `https://api.countrystatecity.in/v1/countries/${countryISO}/states/${stateISO}/cities`
      : `https://api.countrystatecity.in/v1/countries/${countryISO}/states`;
    try {
      const res = await axios.get(url, { headers, timeout: 8000 });
      return NextResponse.json(res.data || []);
    } catch (_) {
      // Fallback: return empty
      return NextResponse.json([]);
    }
  } catch (e) {
    return NextResponse.json([]);
  }
}

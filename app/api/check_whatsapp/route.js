import { NextResponse } from "next/server";
import axios from "axios";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function POST(req) {
  try {
    const { phone, code, countryISO, apiCall } = await req.json();
    if (!phone) return NextResponse.json({ status: false });
    const fullPhone = `${code}${phone}`.replace(/\D/g, "");
    if (apiCall) {
      try {
        const res = await axios.get(`https://api.whatsapp.com/send?phone=${fullPhone}`, { timeout: 5000 });
        const isValid = res.status === 200 && !res.data.includes("invalid");
        return NextResponse.json({ status: isValid, phone });
      } catch (_) { return NextResponse.json({ status: false, phone }); }
    }
    return NextResponse.json({ status: false, phone });
  } catch (e) {
    return NextResponse.json({ status: false });
  }
}

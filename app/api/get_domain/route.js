import { NextResponse } from "next/server";
import axios from "axios";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function POST(req) {
  try {
    const { domain } = await req.json();
    if (!domain) return NextResponse.json({ error: "domain required" }, { status: 400 });
    const clean = domain.replace(/^https?:\/\//, "").replace(/\/$/, "").split("/")[0];
    try {
      const res = await axios.get(`https://api.whois.vu/?q=${clean}`, { timeout: 10000 });
      const data = res.data;
      return NextResponse.json({
        domain: clean,
        registrar: data.registrar || "N/A",
        created: data.creation_date || "N/A",
        expires: data.expiration_date || "N/A",
        status: data.status || "N/A",
        owner: data.registrant_name || data.registrant_org || "N/A",
      });
    } catch (_) {
      return NextResponse.json({ domain: clean, registrar: "N/A", created: "N/A", expires: "N/A", status: "N/A", owner: "N/A" });
    }
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

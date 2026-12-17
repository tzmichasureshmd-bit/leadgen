import { NextResponse } from "next/server";
import axios from "axios";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function POST(req) {
  try {
    const { url } = await req.json();
    if (!url) return NextResponse.json({ live: false });
    const start = Date.now();
    try {
      const res = await axios.get(url.startsWith("http") ? url : `https://${url}`, { timeout: 8000, maxRedirects: 3, validateStatus: s => s < 500 });
      const responseTime = Date.now() - start;
      const server = res.headers["server"] || "N/A";
      return NextResponse.json({ live: true, status: res.status, server, responseTime, ip: "N/A" });
    } catch (_) {
      return NextResponse.json({ live: false, status: 0, server: "N/A", responseTime: 0 });
    }
  } catch (e) {
    return NextResponse.json({ live: false, error: e.message });
  }
}

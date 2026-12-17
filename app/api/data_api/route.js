import { NextResponse } from "next/server";
import axios from "axios";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req) {
  try {
    const { url, method = "GET", headers = {}, body } = await req.json();
    if (!url) return NextResponse.json({ error: "URL is required" }, { status: 400 });

    const res = await axios({ method, url, headers, data: body, timeout: 15000 });
    return NextResponse.json(res.data);
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

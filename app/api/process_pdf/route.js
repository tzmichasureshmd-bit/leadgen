import { NextResponse } from "next/server";
import axios from "axios";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const EMAIL_RE = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
const PHONE_RE = /(?:\+91[\s-]?)?[6-9]\d{9}/g;

export async function POST(req) {
  try {
    const { url } = await req.json();
    if (!url) return NextResponse.json({ error: "PDF URL is required" }, { status: 400 });

    const res = await axios.get(url, { responseType: "arraybuffer", timeout: 30000 });
    const text = res.data.toString("utf-8");
    const emails = [...new Set(text.match(EMAIL_RE) || [])];
    const phones = [...new Set(text.match(PHONE_RE) || [])];

    return NextResponse.json({ url, emails, phones, text: text.slice(0, 5000) });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

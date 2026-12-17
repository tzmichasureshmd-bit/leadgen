import { NextResponse } from "next/server";
import { chromium } from "playwright";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PHONE_RE = /(?:\+91[\s-]?)?[6-9]\d{9}/g;
const EMAIL_RE = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;

export async function POST(req) {
  try {
    const { url } = await req.json();
    if (!url || url === "N/A") return NextResponse.json({ phone: "N/A", email: "N/A" });

    const browser = await chromium.connectOverCDP("http://localhost:9222").catch(() => null);
    if (!browser) return NextResponse.json({ phone: "N/A", email: "N/A" });

    const context = browser.contexts()[0] || await browser.newContext();
    const page = context.pages()[0] || await context.newPage();
    await page.goto(url.startsWith("http") ? url : `https://${url}`, { waitUntil: "domcontentloaded", timeout: 20000 });
    await page.waitForTimeout(2000);

    const html = await page.content();
    const phones = [...new Set(html.match(PHONE_RE) || [])];
    const emails = [...new Set(html.match(EMAIL_RE) || [])];

    const info = await page.$$eval(".detail-row .info-block .info-rt p", els => els.map(el => ({ label: el.previousElementSibling?.textContent?.trim() || "", value: el.textContent?.trim() || "" })));

    return NextResponse.json({ url, phone: phones[0] || "N/A", email: emails[0] || "N/A", phones, emails, info });
  } catch (e) {
    return NextResponse.json({ phone: "N/A", email: "N/A" });
  }
}

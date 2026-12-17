import { NextResponse } from "next/server";
import { chromium } from "playwright";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const EMAIL_RE = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
const PHONE_RE = /(?:\+91[\s-]?)?[6-9]\d{9}/g;

export async function POST(req) {
  let browser;
  try {
    const { keyword, city, validate = false } = await req.json();
    if (!keyword || !city) return NextResponse.json({ error: "keyword and city required" }, { status: 400 });

    browser = await chromium.connectOverCDP("http://localhost:9222").catch(() => null);
    if (!browser) return NextResponse.json([]);

    const context = browser.contexts()[0] || await browser.newContext();
    const page = context.pages()[0] || await context.newPage();

    await page.goto(`https://www.google.com/search?q=${encodeURIComponent(`${keyword} ${city} contact email phone`)}`, { waitUntil: "domcontentloaded", timeout: 30000 });
    await page.waitForTimeout(2000);

    const html = await page.content();
    const emails = [...new Set(html.match(EMAIL_RE) || [])];
    const phones = [...new Set(html.match(PHONE_RE) || [])];
    const links = await page.$$eval("#rso .MjjYud a", els => els.map(a => a.href).filter(h => h && h.startsWith("http") && !h.includes("google")).slice(0, 5));

    const results = [];
    for (const link of links.slice(0, 3)) {
      try {
        await page.goto(link, { waitUntil: "domcontentloaded", timeout: 15000 });
        const text = await page.content();
        const e = [...new Set(text.match(EMAIL_RE) || [])];
        const p = [...new Set(text.match(PHONE_RE) || [])];
        if (e.length || p.length) results.push({ website: link, emails: e, phones: p, keyword, city });
      } catch (_) {}
    }

    if (emails.length || phones.length) results.unshift({ website: "google.com", emails, phones, keyword, city });
    return NextResponse.json(results);
  } catch (e) {
    return NextResponse.json([]);
  }
}

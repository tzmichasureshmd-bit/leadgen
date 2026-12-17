import { NextResponse } from "next/server";
import { chromium } from "playwright";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const EMAIL_RE = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
const PHONE_RE = /\+?\d{1,4}?[-.\s]?\(?\d{2,5}\)?[-.\s]?\d{3,4}[-.\s]?\d{4,9}/g;

export async function POST(req) {
  try {
    const { query, limit = 5, headless = true } = await req.json();
    if (!query) return NextResponse.json([]);

    const browser = await chromium.connectOverCDP("http://localhost:9222").catch(() => null);
    if (!browser) return NextResponse.json([]);

    const context = browser.contexts()[0] || await browser.newContext();
    const page = context.pages()[0] || await context.newPage();
    await page.goto(`https://www.bing.com/search?q=${encodeURIComponent(query)}`, { waitUntil: "domcontentloaded", timeout: 30000 });
    await page.waitForTimeout(2000);

    const html = await page.content();
    const emails = [...new Set(html.match(EMAIL_RE) || [])];
    const phones = [...new Set(html.match(PHONE_RE) || [])];
    const links = await page.$$eval("#b_content h2 a", els => els.map(a => a.href).filter(h => h && !h.includes("pdf")).slice(0, 10));

    const results = [];
    if (emails.length || phones.length) results.push({ website: "bing.com", emails, phones, query });
    links.slice(0, limit).forEach(url => { if (!results.find(r => r.website === url)) results.push({ website: url, emails: [], phones: [], query }); });

    return NextResponse.json(results);
  } catch (e) {
    return NextResponse.json([]);
  }
}

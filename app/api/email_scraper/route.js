import { NextResponse } from "next/server";
import { chromium } from "playwright";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
export async function POST(req) {
  let browser;
  try {
    const { query, limit = 5, engine = "google", headless = true } = await req.json();
    if (!query) return NextResponse.json([]);
    browser = await chromium.connectOverCDP("http://localhost:9222").catch(() => null);
    if (!browser) return NextResponse.json([]);
    const context = browser.contexts()[0] || await browser.newContext();
    const page = context.pages()[0] || await context.newPage();
    const urls = {
      google: `https://www.google.com/search?q=${encodeURIComponent(query)}&num=10`,
      bing: `https://www.bing.com/search?q=${encodeURIComponent(query)}`,
      yahoo: `https://search.yahoo.com/search?p=${encodeURIComponent(query)}`,
    };
    await page.goto(urls[engine] || urls.google, { waitUntil: "domcontentloaded", timeout: 20000 });
    await page.waitForTimeout(2000);
    const pageText = await page.content();
    const emails = [...new Set(pageText.match(EMAIL_REGEX) || [])];
    const links = await page.$$eval("a[href]", els => els.map(a => a.href).filter(h => h.startsWith("http")).slice(0, 5));
    const results = [];
    for (const link of links.slice(0, 3)) {
      try {
        await page.goto(link, { waitUntil: "domcontentloaded", timeout: 10000 });
        const text = await page.content();
        const found = [...new Set(text.match(EMAIL_REGEX) || [])];
        if (found.length) results.push({ website: link, emails: found, phones: [] });
      } catch (_) {}
    }
    if (emails.length) results.unshift({ website: urls[engine], emails, phones: [] });
    return NextResponse.json(results);
  } catch (e) {
    return NextResponse.json([]);
  }
}

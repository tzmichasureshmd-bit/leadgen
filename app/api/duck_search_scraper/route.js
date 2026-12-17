import { NextResponse } from "next/server";
import { chromium } from "playwright";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req) {
  try {
    const { query, limit = 5 } = await req.json();
    if (!query) return NextResponse.json([]);

    const browser = await chromium.connectOverCDP("http://localhost:9222").catch(() => null);
    if (!browser) return NextResponse.json([]);

    const context = browser.contexts()[0] || await browser.newContext();
    const page = context.pages()[0] || await context.newPage();
    await page.goto(`https://duckduckgo.com/?q=${encodeURIComponent(query)}&t=h_&ia=web`, { waitUntil: "domcontentloaded", timeout: 30000 });
    await page.waitForTimeout(3000);

    const links = await page.$$eval('section[data-testid="mainline"] li h2 a', els => els.map(a => a.href).filter(h => h).slice(0, 10));
    const results = links.slice(0, limit).map(url => ({ website: url, emails: [], phones: [], query }));
    return NextResponse.json(results);
  } catch (e) {
    return NextResponse.json([]);
  }
}

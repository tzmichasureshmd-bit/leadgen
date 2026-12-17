import { NextResponse } from "next/server";
import { chromium } from "playwright";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function POST(req) {
  let browser;
  try {
    const { query, limit = 10, type, country } = await req.json();
    if (!query) return NextResponse.json([]);
    browser = await chromium.connectOverCDP("http://localhost:9222").catch(() => null);
    if (!browser) return NextResponse.json([]);
    const context = browser.contexts()[0] || await browser.newContext();
    const page = context.pages()[0] || await context.newPage();
    await page.goto(`https://www.google.com/search?q=${encodeURIComponent(query)}&num=${limit}`, { waitUntil: "domcontentloaded", timeout: 20000 });
    await page.waitForTimeout(2000);
    const results = await page.$$eval("div.g", els => els.slice(0, 20).map(el => ({
      website: el.querySelector("a")?.href || "N/A",
      title: el.querySelector("h3")?.textContent?.trim() || "N/A",
      description: el.querySelector('[class*="VwiC3b"]')?.textContent?.trim() || "N/A",
      keywords: "N/A", phones: [], emails: [], socialMediaLinks: [],
    })));
    return NextResponse.json(results);
  } catch (e) {
    return NextResponse.json([]);
  }
}

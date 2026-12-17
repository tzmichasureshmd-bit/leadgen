import { NextResponse } from "next/server";
import { chromium } from "playwright";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req) {
  try {
    const { keyword, city, validate = false } = await req.json();
    if (!keyword) return NextResponse.json([]);

    const browser = await chromium.connectOverCDP("http://localhost:9222").catch(() => null);
    if (!browser) return NextResponse.json([]);

    const context = browser.contexts()[0] || await browser.newContext();
    const page = context.pages()[0] || await context.newPage();
    await page.goto(`https://www.indiamart.com/search.mp?ss=${encodeURIComponent(keyword)}&prdsrc=1`, { waitUntil: "domcontentloaded", timeout: 30000 });
    await page.waitForTimeout(3000);

    const results = await page.$$eval('[class*="card"]', els => els.slice(0, 20).map(el => ({
      title: el.querySelector('h2, h3, [class*="title"]')?.textContent?.trim() || "N/A",
      company: el.querySelector('[class*="company"], [class*="seller"]')?.textContent?.trim() || "N/A",
      phone: el.querySelector('[class*="phone"], [class*="contact"]')?.textContent?.trim() || "N/A",
      address: el.querySelector('[class*="address"]')?.textContent?.trim() || "N/A",
      website: el.querySelector('a[href*="indiamart"]')?.href || "N/A",
      email: "N/A", whatsapp: "N/A",
    })));

    return NextResponse.json(results);
  } catch (e) {
    return NextResponse.json([]);
  }
}

import { NextResponse } from "next/server";
import { chromium } from "playwright";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function POST(req) {
  let browser;
  try {
    const { url, validate } = await req.json();
    if (!url) return NextResponse.json([]);
    browser = await chromium.connectOverCDP("http://localhost:9222").catch(() => null);
    if (!browser) return NextResponse.json([]);
    const context = browser.contexts()[0] || await browser.newContext();
    const page = context.pages()[0] || await context.newPage();
    await page.goto(url.startsWith("http") ? url : `https://dir.indiamart.com/${url}`, { waitUntil: "domcontentloaded", timeout: 30000 });
    await page.waitForTimeout(3000);
    const results = await page.$$eval('[class*="card"]', els => els.slice(0, 30).map(el => ({
      title: el.querySelector('h2,h3,[class*="title"]')?.textContent?.trim() || "N/A",
      company: el.querySelector('[class*="company"]')?.textContent?.trim() || "N/A",
      phone: el.querySelector('[class*="phone"],[class*="contact"]')?.textContent?.trim() || "N/A",
      address: el.querySelector('[class*="address"]')?.textContent?.trim() || "N/A",
      company_site: el.querySelector('a[href*="indiamart"]')?.href || "N/A",
    })));
    return NextResponse.json(results);
  } catch (e) {
    return NextResponse.json([]);
  }
}

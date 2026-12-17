import { NextResponse } from "next/server";
import { chromium } from "playwright";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function POST(req) {
  let browser;
  try {
    const { keyword, city, url, validate } = await req.json();
    browser = await chromium.connectOverCDP("http://localhost:9222").catch(() => null);
    if (!browser) return NextResponse.json([]);
    const context = browser.contexts()[0] || await browser.newContext();
    const page = context.pages()[0] || await context.newPage();
    const targetUrl = url || `https://www.justdial.com/${city}/${keyword.replace(/\s+/g, "-")}`;
    await page.goto(targetUrl, { waitUntil: "domcontentloaded", timeout: 30000 });
    await page.waitForTimeout(3000);
    const results = await page.$$eval('[class*="resultbox_info"]', els => els.slice(0, 30).map(el => ({
      title: el.querySelector('[class*="resultbox_title"]')?.textContent?.trim() || "N/A",
      phone: el.querySelector('[class*="contact-info"]')?.textContent?.trim() || "N/A",
      address: el.querySelector('[class*="resultbox_address"]')?.textContent?.trim() || "N/A",
      enquiries: el.querySelector('[class*="enquiry"]')?.textContent?.trim() || "N/A",
      tags: [],
      product_url: el.querySelector('a')?.href || "N/A",
    })));
    return NextResponse.json(results);
  } catch (e) {
    return NextResponse.json([]);
  }
}

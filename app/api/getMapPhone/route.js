import { NextResponse } from "next/server";
import { chromium } from "playwright";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const PHONE_REGEX = /(?:\+?\d{1,3}[\s-]?)?(?:\(?\d{3}\)?[\s-]?)?\d{3}[\s-]?\d{4}/g;
export async function POST(req) {
  let browser;
  try {
    const { query, url } = await req.json();
    browser = await chromium.connectOverCDP("http://localhost:9222").catch(() => null);
    if (!browser) return NextResponse.json({ phone: "N/A", website: "N/A" });
    const context = browser.contexts()[0] || await browser.newContext();
    const page = context.pages()[0] || await context.newPage();
    const searchUrl = `https://www.google.com/maps/search/${encodeURIComponent(query || url)}`;
    await page.goto(searchUrl, { waitUntil: "domcontentloaded", timeout: 20000 });
    await page.waitForTimeout(2000);
    const text = await page.content();
    const phones = text.match(PHONE_REGEX) || [];
    const website = await page.$eval('a[data-value="Website"]', a => a.href).catch(() => "N/A");
    return NextResponse.json({ phone: phones[0] || "N/A", website, url: searchUrl });
  } catch (e) {
    return NextResponse.json({ phone: "N/A", website: "N/A" });
  }
}

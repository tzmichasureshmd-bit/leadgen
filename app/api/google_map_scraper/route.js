import { NextResponse } from "next/server";
import { chromium } from "playwright";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function POST(req) {
  let browser;
  try {
    const { query, limit = 20, country, isActivated } = await req.json();
    if (!query) return NextResponse.json({ data: [] });
    const maxResults = isActivated ? 100 : 20;
    browser = await chromium.connectOverCDP("http://localhost:9222").catch(() => null);
    if (!browser) return NextResponse.json({ data: [], error: "Browser not open. Please click Open Browser first." });
    const context = browser.contexts()[0] || await browser.newContext();
    const page = context.pages()[0] || await context.newPage();
    await page.goto(`https://www.google.com/maps/search/${encodeURIComponent(query)}`, { waitUntil: "domcontentloaded", timeout: 30000 });
    await page.waitForTimeout(3000);
    const results = [];
    const seen = new Set();
    // Scroll and collect
    for (let scroll = 0; scroll < 5 && results.length < maxResults; scroll++) {
      const items = await page.$$eval('[role="article"]', (els) => els.map(el => ({
        title: el.querySelector('[class*="fontHeadlineSmall"]')?.textContent?.trim() || "N/A",
        rating: el.querySelector('[class*="MW4etd"]')?.textContent?.trim() || "N/A",
        reviews: el.querySelector('[class*="UY7F9"]')?.textContent?.trim() || "N/A",
        address: el.querySelector('[class*="W4Efsd"]:last-child')?.textContent?.trim() || "N/A",
        phone: "N/A", email: "N/A", website: "N/A", whatsapp: "N/A",
        category: el.querySelector('[class*="DkEaL"]')?.textContent?.trim() || "N/A",
        map: el.querySelector('a[href*="maps"]')?.href || "N/A",
        cid: "N/A", pin: "N/A", city: "N/A", latitude: "N/A", longitude: "N/A",
        social_links: [], social_links_download: "N/A",
        selected_state: "N/A", query,
      })));
      for (const item of items) {
        if (!seen.has(item.title) && item.title !== "N/A") {
          seen.add(item.title); results.push(item);
        }
      }
      await page.evaluate(() => { const el = document.querySelector('[role="feed"]'); if (el) el.scrollTop += 1000; });
      await page.waitForTimeout(2000);
    }
    return NextResponse.json({ data: results.slice(0, maxResults) });
  } catch (e) {
    return NextResponse.json({ data: [], error: e.message });
  }
}

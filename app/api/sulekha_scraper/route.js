import { NextResponse } from "next/server";
import { chromium } from "playwright";
import fs from "fs";
import path from "path";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function rand(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function saveTemp(data, query, folder) {
  try {
    const dir = path.join(process.cwd(), "data", folder);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    const file = path.join(dir, query.replace(/[^a-zA-Z0-9]/g, "_") + ".json");
    fs.writeFileSync(file, JSON.stringify(data, null, 2), "utf-8");
  } catch (_) {}
}

async function extractListings(page) {
  return page.evaluate(() => {
    const items = [];
    (document.querySelectorAll("div[business-list] div.flex.flex-col") || []).forEach(el => {
      const title = el.querySelector("a[sulga]")?.innerText || "N/A";
      const url = el.querySelector("a[sulga]")?.href || "N/A";
      const address = el.querySelector("address")?.innerText || "N/A";
      const description = el.querySelector('div[readmore-name="Business About"]')?.innerText || "N/A";
      let phone = "N/A";
      el.querySelectorAll("a").forEach(a => { if (a.getAttribute("href")?.startsWith("tel:")) phone = a.innerText.trim(); });
      if (title !== "N/A" && address !== "N/A") items.push({ title, url, address, description, phone, email: "N/A", whatsapp: "N/A", category: "N/A" });
    });
    return items;
  });
}

export async function POST(req) {
  try {
    const { url, validate = false } = await req.json();
    if (!url) return NextResponse.json({ error: "URL is required" }, { status: 400 });

    const browser = await chromium.connectOverCDP("http://localhost:9222").catch(() => null);
    if (!browser) return NextResponse.json({ error: "Browser not open" }, { status: 503 });

    const context = browser.contexts()[0] || await browser.newContext();
    const page = context.pages()[0] || await context.newPage();
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
    await page.waitForTimeout(2000);

    if (validate) {
      const loadMoreSel = "div[has-more-list] span";
      for (let i = 0; i < 10; i++) {
        const results = await extractListings(page);
        if (results.length) saveTemp(results, url, "sulekha_temp_data");
        const hasMore = await page.locator(loadMoreSel).isVisible().catch(() => false);
        if (!hasMore) break;
        try {
          await page.locator(loadMoreSel).scrollIntoViewIfNeeded();
          await page.click(loadMoreSel, { timeout: rand(3850, 7510) });
          await page.waitForTimeout(rand(3850, 7510));
        } catch (_) { break; }
      }
    }

    const results = await extractListings(page);
    if (results.length) saveTemp(results, url, "sulekha_temp_data");
    return NextResponse.json(results);
  } catch (e) {
    console.error("Sulekha Error:", e.message);
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

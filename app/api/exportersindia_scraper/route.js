import { NextResponse } from "next/server";
import { chromium } from "playwright";
import fs from "fs";
import path from "path";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function saveTemp(data, query, folder) {
  try {
    const dir = path.join(process.cwd(), "data", folder);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    const file = path.join(dir, query.replace(/[^a-zA-Z0-9]/g, "_") + ".json");
    fs.writeFileSync(file, JSON.stringify(data, null, 2), "utf-8");
  } catch (_) {}
}

export async function POST(req) {
  let browser;
  try {
    const { url, validate = false, headless = true } = await req.json();
    if (!url) return NextResponse.json({ error: "URL is required" }, { status: 400 });

    browser = await chromium.connectOverCDP("http://localhost:9222").catch(() => null);
    if (!browser) return NextResponse.json({ error: "Browser not open" }, { status: 503 });

    const context = browser.contexts()[0] || await browser.newContext();
    const page = context.pages()[0] || await context.newPage();
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30000 });
    await page.waitForTimeout(2000);

    let allResults = [];
    let hasMore = true;
    let pageCount = 0;
    const maxPages = validate ? 10 : 2;

    while (hasMore && pageCount < maxPages) {
      const results = await page.evaluate(() => {
        const items = [];
        document.querySelectorAll("ul#classified_grid_wrap_ul li").forEach(el => {
          const title = el.querySelector("h3")?.innerText || "N/A";
          const productUrl = el.querySelector("h3 a")?.href || "N/A";
          const companyEl = el.querySelector(".com_address ._company a");
          const address = el.querySelector(".com_address ._address")?.innerText || "N/A";
          const phoneRaw = el.querySelector("span[data-mobile]")?.getAttribute("data-mobile") || "N/A";
          const div = document.createElement("div");
          div.innerHTML = phoneRaw;
          const phone = div.querySelector("a")?.textContent?.trim() || "N/A";
          if (title !== "N/A") items.push({ title, website: companyEl?.href || "N/A", company: companyEl?.innerText || "N/A", productUrl, address, phone, email: "N/A", whatsapp: "N/A" });
        });
        return items;
      });

      allResults.push(...results);
      saveTemp(allResults, url, "exportersindia_temp_data");

      if (!validate) break;

      const nextBtn = page.locator("#load_more_a_id");
      if (!await nextBtn.isVisible().catch(() => false)) break;
      await nextBtn.click();
      await page.waitForTimeout(3000);
      pageCount++;
    }

    return NextResponse.json(validate ? allResults : allResults.slice(0, 20));
  } catch (e) {
    console.error("ExportersIndia Error:", e.message);
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

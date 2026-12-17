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

export async function POST(req) {
  try {
    const { keyword, validate = false, headless = true, isDetailed = false } = await req.json();
    if (!keyword) return NextResponse.json({ error: "Keyword is required" }, { status: 400 });

    const browser = await chromium.connectOverCDP("http://localhost:9222").catch(() => null);
    if (!browser) return NextResponse.json({ error: "Browser not open" }, { status: 503 });

    const context = browser.contexts()[0] || await browser.newContext();
    const page = context.pages()[0] || await context.newPage();
    const searchUrl = `https://www.tradeindia.com/search.html?keyword=${keyword.split(" ").join("+")}`;
    await page.goto(searchUrl, { waitUntil: "domcontentloaded", timeout: 60000 });
    await page.waitForSelector(".card.d-flex.flex-column", { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(3000);

    let allResults = [];
    let pageCount = 0;
    const maxPages = validate ? 5 : 2;

    for (let p = 0; p < maxPages; p++) {
      const results = await page.evaluate(() => {
        const items = [];
        document.querySelectorAll(".card.d-flex.flex-column").forEach(el => {
          const title = el.querySelector(".card_title")?.innerText || "N/A";
          const productUrl = el.querySelector(".img_container a")?.href || "N/A";
          const company = el.querySelector("h3.coy-name")?.innerText || el.querySelector('a[rel="nofollow"] p.coy-name')?.innerText || "N/A";
          const companyUrl = el.querySelector('a[href*="tradeindia.com"]:not([href*="products"])')?.href || "N/A";
          const location = el.querySelectorAll(".product_details > div")[1]?.innerText?.trim() || "N/A";
          const businessType = Array.from(el.querySelectorAll("p")).find(p => p.innerText.includes("Business Type:"))?.innerText?.replace("Business Type:", "").trim() || "N/A";
          const website = el.querySelector('.product_details a[target="_blank"][rel="noreferrer nofollow"]')?.href || "N/A";
          const phoneEl = Array.from(el.querySelectorAll("a")).find(a => a.getAttribute("href")?.includes("tel"));
          const phone = phoneEl?.getAttribute("href")?.replace("tel:", "").replace(/^(\+91[\s-]?)/, "") || "N/A";
          if (title !== "N/A") items.push({ title, productUrl, company, companyUrl, location, businessType, website, phone, email: "N/A", whatsapp: "N/A", keyword: "" });
        });
        return items;
      });

      allResults.push(...results);
      saveTemp(allResults, keyword, "tradeindia_temp_data");

      if (!validate) break;
      try {
        const nextBtn = await page.$('a[aria-label="Next Page"]');
        if (!nextBtn) break;
        await nextBtn.click();
        await page.waitForTimeout(rand(2500, 5000));
      } catch (_) { break; }
    }

    return NextResponse.json(allResults);
  } catch (e) {
    console.error("TradeIndia Error:", e.message);
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

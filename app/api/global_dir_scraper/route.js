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

async function extractPractoListings(page) {
  return page.evaluate(() => {
    const items = [];
    document.querySelectorAll(".u-border-general--bottom").forEach(el => {
      const title = el.querySelector('[data-qa-id="doctor_name"]')?.innerText || "N/A";
      const phoneEl = el.querySelector('[data-qa-id="phone_number"]');
      const phoneText = phoneEl?.innerText || "";
      const phones = [...new Set(phoneText.match(/\+?\d{1,4}?[-.\s]?\(?\d{2,5}\)?[-.\s]?\d{3,4}[-.\s]?\d{4,9}/g) || [])].map(p => p.replace(/[\s()\-\+]/g, "")).filter(p => p.length >= 7 && p.length <= 15);
      const experience = el.querySelector('[data-qa-id="doctor_experience"]')?.innerText || "N/A";
      const address = el.querySelector('[data-qa-id="practice_locality"]')?.innerText || "N/A";
      const profile = el.querySelector('[data-qa-id="View Profile_button"]')?.href || "N/A";
      if (title !== "N/A") items.push({ title, phone: phones, email: "N/A", experience, address, profile, website: "N/A", whatsapp: "N/A" });
    });
    return items;
  });
}

export async function POST(req) {
  try {
    const { portalName, jobTitle, city, exp, pageLimit = 2, validate = false } = await req.json();
    if (!jobTitle) return NextResponse.json({ error: "Query is required" }, { status: 400 });

    const browser = await chromium.connectOverCDP("http://localhost:9222").catch(() => null);
    if (!browser) return NextResponse.json({ error: "Browser not open" }, { status: 503 });

    const context = browser.contexts()[0] || await browser.newContext();
    const page = context.pages()[0] || await context.newPage();
    let results = [];

    if (portalName === "practo") {
      await page.goto(`https://www.practo.com/search/doctors?results_type=doctor&q=%5B%7B%22word%22%3A%22${jobTitle}%22%2C%22autocompleted%22%3Atrue%2C%22category%22%3A%22subspeciality%22%7D%5D&city=${city}`, { waitUntil: "domcontentloaded", timeout: 60000 });
      await page.waitForSelector('[data-qa-id="doctor_card"]', { timeout: 15000 }).catch(() => {});
      await page.waitForTimeout(2000);

      if (validate) {
        let prevHeight = 0;
        for (let i = 0; i < 10; i++) {
          const items = await extractPractoListings(page);
          if (items.length) saveTemp(items, `${jobTitle} in ${city}`, "global_directory_temp_data");
          const newHeight = await page.evaluate(() => { window.scrollBy(0, 1000); return document.body.scrollHeight; });
          await page.waitForTimeout(3000);
          if (newHeight === prevHeight) break;
          prevHeight = newHeight;
        }
      }
      results = await extractPractoListings(page);
    } else if (portalName === "hotfrog") {
      const kw = jobTitle.split(" ").join("-");
      const ct = city.split(" ").join("-");
      await page.goto(`https://www.hotfrog.com/search/${ct}/${kw}`, { waitUntil: "domcontentloaded", timeout: 60000 });
      await page.waitForTimeout(3000);
      results = await page.evaluate(() => {
        const items = [];
        document.querySelectorAll("#content div.lm_item").forEach(el => {
          const title = el.querySelector("h3")?.innerText || "N/A";
          const url = el.querySelector("h3 a")?.href || "N/A";
          const address = el.querySelector("p")?.innerText || "N/A";
          if (title !== "N/A") items.push({ title, url, address, phone: "N/A", email: "N/A", website: "N/A", whatsapp: "N/A" });
        });
        return items;
      });
    } else {
      // Generic search
      await page.goto(`https://www.google.com/search?q=${encodeURIComponent(`${jobTitle} ${city}`)}`, { waitUntil: "domcontentloaded", timeout: 30000 });
      await page.waitForTimeout(2000);
      results = await page.evaluate(() => {
        const items = [];
        document.querySelectorAll("div.g").forEach(el => {
          const title = el.querySelector("h3")?.textContent?.trim() || "N/A";
          const url = el.querySelector("a")?.href || "N/A";
          const desc = el.querySelector('[class*="VwiC3b"]')?.textContent?.trim() || "N/A";
          if (title !== "N/A") items.push({ title, website: url, description: desc, phone: "N/A", email: "N/A", whatsapp: "N/A" });
        });
        return items;
      });
    }

    return NextResponse.json({ data: validate ? results : results.slice(0, 20), jobTitle });
  } catch (e) {
    console.error("Global Dir Error:", e.message);
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

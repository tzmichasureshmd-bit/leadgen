import { NextResponse } from "next/server";
import { chromium } from "playwright";
import fs from "fs";
import path from "path";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PHONE_RE = /\+?\d{1,4}?[-.\s]?\(?\d{2,5}\)?[-.\s]?\d{3,4}[-.\s]?\d{4,9}/g;
const DATA_DIR = path.join(process.cwd(), "data", "phone_data");

function isValidPhone(p) {
  const clean = p.replace(/[^\d+]/g, "");
  return clean.length >= 7 && clean.length <= 15 && /^\+?\d{1,4}[-.\s]?\(?\d{2,5}\)?[-.\s]?\d{3,4}[-.\s]?\d{4,9}$/.test(p);
}

function savePhones(data, query) {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    const file = path.join(DATA_DIR, query.replace(/[^a-zA-Z0-9]/g, "_").toLowerCase() + ".json");
    let existing = [];
    if (fs.existsSync(file)) { try { existing = JSON.parse(fs.readFileSync(file, "utf-8")); } catch (_) {} }
    existing.push(data);
    fs.writeFileSync(file, JSON.stringify(existing, null, 2));
  } catch (_) {}
}

async function extractPhonesFromPage(page) {
  const html = await page.content();
  const phones = [...new Set((html.match(PHONE_RE) || []).filter(isValidPhone))].map(p => p.replace(/[\s()\-\+]/g, ""));
  return phones;
}

async function scrapeWebsiteForPhones(url, query, browser) {
  let page;
  try {
    const context = await browser.newContext({ userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36" });
    page = await context.newPage();
    await page.route("**/*", r => ["image", "stylesheet", "font"].includes(r.request().resourceType()) ? r.abort() : r.continue());
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30000 });
    await page.waitForTimeout(2000);
    const phones = await extractPhonesFromPage(page);
    if (phones.length) savePhones({ website: url, phones, query }, query);
    await context.close();
    return phones;
  } catch (_) { return []; }
}

const ENGINE_URLS = {
  google: q => `https://www.google.com/search?q=${encodeURIComponent(q)}&num=10`,
  bing: q => `https://www.bing.com/search?q=${encodeURIComponent(q)}`,
  yahoo: q => `https://search.yahoo.com/search?p=${encodeURIComponent(q)}`,
  duck: q => `https://duckduckgo.com/?q=${encodeURIComponent(q)}&t=h_&ia=web`,
  brave: q => `https://search.brave.com/search?q=${encodeURIComponent(q)}`,
  ask: q => `https://www.ask.com/web?q=${encodeURIComponent(q)}`,
};

export async function POST(req) {
  let browser;
  try {
    const { query, limit = 3, engine = "google", headless = true } = await req.json();
    if (!query) return NextResponse.json({ error: "Query is required" }, { status: 400 });

    browser = await chromium.launch({ headless }).catch(() => null);
    if (!browser) browser = await chromium.connectOverCDP("http://localhost:9222").catch(() => null);
    if (!browser) return NextResponse.json({ error: "Browser not available" }, { status: 503 });

    const context = await browser.newContext({ userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119 Safari/537.36", viewport: { width: 1280, height: 720 } });
    const page = await context.newPage();

    const searchUrl = (ENGINE_URLS[engine] || ENGINE_URLS.google)(query);
    await page.goto(searchUrl, { waitUntil: "domcontentloaded", timeout: 60000 });
    await page.waitForTimeout(3000);

    // Extract result links
    let links = [];
    if (engine === "bing") links = await page.$$eval("#b_content h2 a", els => els.map(a => a.href).filter(h => h && !h.includes("pdf")));
    else if (engine === "duck") links = await page.$$eval('section[data-testid="mainline"] li h2 a', els => els.map(a => a.href).filter(h => h));
    else if (engine === "brave") links = await page.$$eval('#results div[data-type="web"] a', els => els.map(a => a.href).filter(h => h));
    else links = await page.$$eval("div.g a", els => els.map(a => a.href).filter(h => h && h.startsWith("http") && !h.includes("google")));

    links = [...new Set(links)].slice(0, limit * 3);

    // Scrape each link for phones
    const allResults = [];
    for (const link of links.slice(0, limit)) {
      const phones = await scrapeWebsiteForPhones(link, query, browser);
      if (phones.length) allResults.push({ website: link, phones, query });
    }

    await context.close();
    if (!browser.isConnected()) {} else await browser.close().catch(() => {});

    return NextResponse.json(allResults);
  } catch (e) {
    console.error("Phone Scraper Error:", e.message);
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

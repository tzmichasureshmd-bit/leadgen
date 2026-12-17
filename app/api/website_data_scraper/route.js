import { NextResponse } from "next/server";
import { chromium } from "playwright";
import fs from "fs";
import path from "path";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const EMAIL_RE = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
const PHONE_RE = /\+?\d{1,4}?[-.\s]?\(?\d{2,5}\)?[-.\s]?\d{3,4}[-.\s]?\d{4,9}/g;
const SKIP_EXTS = /\.(png|jpg|jpeg|gif|svg|pdf|zip|exe|mp4|mp3|css|js|woff|ttf|docx|xlsx)$/i;
const SKIP_WORDS = ["privacy", "wordpress", "sample", "example", "test", "sentry", "domain", "pixel", "%20"];

function saveExtracted(data, query) {
  try {
    const dir = path.join(process.cwd(), "data", "website_extracted_data");
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    const file = path.join(dir, query.replace(/[^a-zA-Z0-9]/g, "_").toLowerCase() + ".json");
    let existing = [];
    if (fs.existsSync(file)) { try { existing = JSON.parse(fs.readFileSync(file, "utf-8")); } catch (_) {} }
    existing.push(data);
    fs.writeFileSync(file, JSON.stringify(existing, null, 2));
  } catch (_) {}
}

export async function POST(req) {
  let browser;
  try {
    const { url, query, validity = false, country } = await req.json();
    if (!url) return NextResponse.json({ error: "URL is required" }, { status: 400 });

    const fullUrl = url.startsWith("http") ? url : `https://${url}`;

    browser = await chromium.launch({ headless: true }).catch(() => null);
    if (!browser) browser = await chromium.connectOverCDP("http://localhost:9222").catch(() => null);
    if (!browser) return NextResponse.json({ error: "Browser not available" }, { status: 503 });

    const page = await browser.newPage();
    // Block heavy resources for speed
    await page.route("**/*", r => {
      const rt = r.request().resourceType();
      if (["image", "stylesheet", "font", "media"].includes(rt)) r.abort();
      else r.continue();
    });

    await page.goto(fullUrl, { waitUntil: "domcontentloaded", timeout: 60000 });
    await page.waitForTimeout(3000);

    const title = await page.title();
    const description = await page.$eval("meta[name='description']", el => el.content).catch(() => "");
    const keywords = await page.$eval("meta[name='keywords']", el => el.content).catch(() => "");
    const html = await page.content();

    // Extract emails
    const rawEmails = [...new Set((html.match(EMAIL_RE) || []))];
    const emails = rawEmails.filter(e => !SKIP_EXTS.test(e) && SKIP_WORDS.every(w => !e.includes(w)));

    // Extract phones
    const rawPhones = [...new Set((html.match(PHONE_RE) || []))];
    const phones = rawPhones.filter(p => { const c = p.replace(/[^\d+]/g, ""); return c.length >= 7 && c.length <= 15; }).map(p => p.replace(/[\s()\-\+]/g, ""));

    // Extract social links
    const allLinks = await page.$$eval("a[href]", els => els.map(a => a.href).filter(Boolean));
    const socialMap = { facebook: "", instagram: "", twitter: "", linkedin: "", youtube: "", telegram: "", pinterest: "", reddit: "" };
    allLinks.forEach(link => {
      Object.keys(socialMap).forEach(platform => { if (link.includes(`${platform}.com`) && !socialMap[platform]) socialMap[platform] = link; });
    });
    const socialMediaLinks = Object.entries(socialMap).map(([title, url]) => ({ title, url: url || "N/A" }));

    // Extract images
    const images = await page.$$eval("img", imgs => imgs.map(i => ({ image: i.src, title: i.alt || i.title || "" })).filter(i => i.image).slice(0, 20));

    // Extract headings if validity mode
    let headlines = {}, importantLinks = [], importantWords = [], videos = [], mapURL = "";
    if (validity) {
      headlines = await page.evaluate(() => ({
        heading_one: document.querySelector("h1")?.innerText?.trim() || "",
        heading_two: [...document.querySelectorAll("h2")].map(h => h.innerText?.trim()).filter(Boolean),
        heading_three: [...document.querySelectorAll("h3")].map(h => h.innerText?.trim()).filter(Boolean),
      }));
      importantLinks = await page.$$eval("a", els => els.map(a => ({ title: a.innerText?.trim() || "", url: a.href || "" })).filter(l => l.url).slice(0, 50));
      videos = await page.$$eval("video", els => els.map(v => ({ video: v.src || "", title: v.title || "" })));
      mapURL = allLinks.find(l => l.includes("google.com/maps")) || "";
    }

    const result = {
      url, title, description, keywords,
      emails: [...new Set(emails)],
      phones: [...new Set(phones)],
      socialMediaLinks,
      images,
      headlines,
      importantLinks,
      importantWords,
      videos,
      mapURL,
      query: query || url,
    };

    if (query) saveExtracted(result, query);
    await browser.close().catch(() => {});
    return NextResponse.json(result);
  } catch (e) {
    console.error("Website Data Scraper Error:", e.message);
    if (browser) await browser.close().catch(() => {});
    return NextResponse.json({ error: e.message, url: req.url }, { status: 500 });
  }
}

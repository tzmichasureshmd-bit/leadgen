import { NextResponse } from "next/server";
import { chromium } from "playwright";
import fs from "fs";
import path from "path";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const EMAIL_RE = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
const PHONE_RE = /\+?\d{1,4}?[-.\s]?\(?\d{2,5}\)?[-.\s]?\d{3,4}[-.\s]?\d{4,9}/g;
const SKIP_EXTS = /\.(png|jpg|jpeg|gif|svg|pdf|zip|exe|mp4|mp3|css|js|woff|ttf|docx|xlsx)$/i;
const SKIP_WORDS = ["privacy", "wordpress", "sample", "example", "test", "sentry", "domain", "pixel"];

function rand(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

function saveData(data, query, folder) {
  try {
    const dir = path.join(process.cwd(), "data", folder);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    const file = path.join(dir, query.replace(/[^a-zA-Z0-9]/g, "_").toLowerCase() + ".json");
    let existing = [];
    if (fs.existsSync(file)) { try { existing = JSON.parse(fs.readFileSync(file, "utf-8")); } catch (_) {} }
    const merged = [...existing, ...(Array.isArray(data) ? data : [data])];
    fs.writeFileSync(file, JSON.stringify(merged, null, 2), "utf-8");
  } catch (e) { console.error("Save error:", e.message); }
}

function extractEmails(html) {
  return [...new Set((html.match(EMAIL_RE) || []).filter(e => !SKIP_EXTS.test(e) && SKIP_WORDS.every(w => !e.includes(w))))];
}

function extractPhones(html) {
  return [...new Set((html.match(PHONE_RE) || []).filter(p => { const c = p.replace(/[^\d+]/g, ""); return c.length >= 7 && c.length <= 15; }))].map(p => p.replace(/[\s()\-\+]/g, ""));
}

function extractSocialLinks(html) {
  const patterns = [
    { re: /https?:\/\/(www\.)?facebook\.com\/[a-zA-Z0-9._-]+/gi, title: "facebook" },
    { re: /https?:\/\/(www\.)?instagram\.com\/[a-zA-Z0-9._-]+/gi, title: "instagram" },
    { re: /https?:\/\/(www\.)?linkedin\.com\/in\/[a-zA-Z0-9._-]+/gi, title: "linkedin" },
    { re: /https?:\/\/(www\.)?twitter\.com\/[a-zA-Z0-9._-]+/gi, title: "twitter" },
    { re: /https?:\/\/(www\.)?youtube\.com\/[a-zA-Z0-9._-]+/gi, title: "youtube" },
    { re: /https?:\/\/(www\.)?telegram\.org\/[a-zA-Z0-9._-]+/gi, title: "telegram" },
  ];
  const links = [];
  patterns.forEach(({ re, title }) => {
    const matches = html.match(re) || [];
    [...new Set(matches)].forEach(url => links.push({ title, url }));
  });
  return links;
}

export async function POST(req) {
  let page;
  try {
    const { query, type = "google", limit = 10, validity = false, country, requiredLogin, startFrom = 0 } = await req.json();

    const browser = await chromium.connectOverCDP("http://localhost:9222").catch(() => null);
    if (!browser) return NextResponse.json({ error: "Browser not open. Please click Open Browser first." }, { status: 503 });

    const context = browser.contexts()[0] || await browser.newContext();
    page = context.pages()[0] || await context.newPage();

    // Handle login requirement
    if (requiredLogin?.status && requiredLogin?.url) {
      try {
        await page.goto(requiredLogin.url, { waitUntil: "domcontentloaded", timeout: 60000 });
        await page.waitForTimeout(2000);
        return NextResponse.json({ status: true });
      } catch (e) { return NextResponse.json({ status: false, error: e.message }); }
    }

    if (!query) return NextResponse.json({ error: "Query is required" }, { status: 400 });

    // Build search URL based on type
    let searchUrl = `https://www.google.com/search?q=${encodeURIComponent(query)}`;
    if (type === "indiamarturl") searchUrl = `https://www.google.com/search?q=site:indiamart.com ${encodeURIComponent(query)}`;
    else if (type === "facebook") searchUrl = `https://www.google.com/search?q=site:facebook.com ${encodeURIComponent(query)}`;
    else if (type === "instagram") searchUrl = `https://www.google.com/search?q=site:instagram.com profile ${encodeURIComponent(query)}`;
    else if (type === "youtube") searchUrl = `https://www.google.com/search?q=site:youtube.com ${encodeURIComponent(query)}`;
    else if (type === "linkedin") searchUrl = `https://www.google.com/search?q=site:linkedin.com ${encodeURIComponent(query)}`;
    else if (type === "email") searchUrl = `https://www.google.com/search?q=${encodeURIComponent(query)} email address`;
    else if (type === "whatsapp") searchUrl = `https://www.google.com/search?q=${encodeURIComponent(query)} whatsapp number`;

    await page.goto(searchUrl, { waitUntil: "domcontentloaded", timeout: 60000 });
    await page.waitForTimeout(rand(2000, 4000));

    // Close popups
    try {
      const popup = await page.$('div[role="dialog"] g-raised-button');
      if (popup) { await popup.click(); await page.waitForTimeout(1000); }
    } catch (_) {}

    const html = await page.content();
    const results = [];

    if (type === "indiamarturl") {
      // Return IndiaMart URLs
      const urls = await page.$$eval("#rso .MjjYud a", els => els.map(a => a.href).filter(h => h && h.includes("indiamart")));
      return NextResponse.json([...new Set(urls)]);
    }

    if (type === "email") {
      // Extract emails from search results
      const items = await page.$$eval("#rso .MjjYud", els => els.map(el => ({
        website: el.querySelector("a")?.href || "N/A",
        emails: [],
        phones: [],
        query: "",
      })));
      const emails = extractEmails(html);
      const phones = extractPhones(html);
      if (emails.length || phones.length) {
        items.unshift({ website: searchUrl, emails, phones, query });
        saveData(items, query, "email_data");
      }
      return NextResponse.json(items);
    }

    // Default: extract all contact info from search results
    const links = await page.$$eval("#rso .MjjYud a", els => [...new Set(els.map(a => a.href).filter(h => h && h.startsWith("http") && !h.includes("google")))]);
    const emails = extractEmails(html);
    const phones = extractPhones(html);
    const socialLinks = extractSocialLinks(html);

    if (emails.length || phones.length) {
      results.push({ website: searchUrl, emails, phones, socialMediaLinks: socialLinks, query });
    }

    // Also return raw links for further processing
    links.slice(0, limit).forEach(url => {
      if (!results.find(r => r.website === url)) results.push({ website: url, emails: [], phones: [], socialMediaLinks: [], query });
    });

    saveData(results, query, "search_data");
    return NextResponse.json(results);
  } catch (e) {
    console.error("Google Off Scraper Error:", e.message);
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

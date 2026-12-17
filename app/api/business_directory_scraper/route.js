import { NextResponse } from "next/server";
import { chromium } from "playwright";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const EMAIL_RE = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
const PHONE_RE = /\+?\d{1,4}?[-.\s]?\(?\d{2,5}\)?[-.\s]?\d{3,4}[-.\s]?\d{4,9}/g;
const SOCIAL_PATTERNS = [
  { re: /https?:\/\/(www\.)?facebook\.com\/[a-zA-Z0-9._-]+/gi, title: "facebook" },
  { re: /https?:\/\/(www\.)?instagram\.com\/[a-zA-Z0-9._-]+/gi, title: "instagram" },
  { re: /https?:\/\/(www\.)?linkedin\.com\/in\/[a-zA-Z0-9._-]+/gi, title: "linkedin" },
  { re: /https?:\/\/(www\.)?twitter\.com\/[a-zA-Z0-9._-]+/gi, title: "twitter" },
  { re: /https?:\/\/(www\.)?youtube\.com\/[a-zA-Z0-9._-]+/gi, title: "youtube" },
];
const SKIP_EXTS = /\.(png|jpg|jpeg|gif|svg|pdf|zip|exe|mp4|mp3|css|js|woff|ttf)$/i;
const SKIP_WORDS = ["privacy","wordpress","sample","example","test","sentry","domain","pixel"];

export async function POST(req) {
  let browser;
  try {
    const { url, checkValidate = true, headless = true } = await req.json();
    if (!url) return NextResponse.json({ error: "URL is required" }, { status: 400 });

    browser = await chromium.launch({ headless }).catch(() => null);
    if (!browser) {
      // Try CDP connection
      browser = await chromium.connectOverCDP("http://localhost:9222").catch(() => null);
    }
    if (!browser) return NextResponse.json({ error: "Browser not available" }, { status: 503 });

    const page = await browser.newPage();
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30000 });
    await page.waitForTimeout(2000);

    // Load more if yellowpages
    if (url.includes("yellowpages") && checkValidate) {
      for (let i = 0; i < 5; i++) {
        try {
          const btn = await page.$(".mobileLoadMore button.loadMoreBtn");
          if (!btn) break;
          await btn.click();
          await page.waitForTimeout(2000);
        } catch (_) { break; }
      }
    }

    const title = await page.title();
    const description = await page.$eval("meta[name='description']", el => el.content).catch(() => "");
    const keywords = await page.$eval("meta[name='keywords']", el => el.content).catch(() => "");
    const html = await page.content();

    // Extract emails
    const rawEmails = [...new Set(html.match(EMAIL_RE) || [])];
    const emails = rawEmails.filter(e => !SKIP_EXTS.test(e) && SKIP_WORDS.every(w => !e.includes(w)));

    // Extract phones
    const rawPhones = [...new Set(html.match(PHONE_RE) || [])];
    const phones = rawPhones.map(p => p.replace(/[\s()\-\+]/g, "")).filter(p => p.length >= 7 && p.length <= 15);

    // Extract social links
    const socialMediaLinks = [];
    SOCIAL_PATTERNS.forEach(({ re, title: t }) => {
      const matches = html.match(re) || [];
      [...new Set(matches)].forEach(url => socialMediaLinks.push({ title: t, url }));
    });

    const images = await page.$$eval("img", imgs => imgs.map(i => i.src).filter(Boolean).slice(0, 10));

    if (browser.isConnected() && !url.includes("localhost")) await browser.close().catch(() => {});

    return NextResponse.json({ url, title, description, keywords, images, emails, phones, socialMediaLinks });
  } catch (e) {
    console.error("Business Directory Error:", e.message);
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

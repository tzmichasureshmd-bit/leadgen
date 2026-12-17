import { NextResponse } from "next/server";
import { chromium } from "playwright";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const PHONE_REGEX = /(?:\+91[\s-]?)?[6-9]\d{9}/g;
const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
export async function POST(req) {
  let browser;
  try {
    const { url } = await req.json();
    if (!url || url === "N/A") return NextResponse.json({ detailed: [] });
    browser = await chromium.connectOverCDP("http://localhost:9222").catch(() => null);
    if (!browser) return NextResponse.json({ detailed: [] });
    const context = browser.contexts()[0] || await browser.newContext();
    const page = context.pages()[0] || await context.newPage();
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 20000 });
    await page.waitForTimeout(2000);
    const text = await page.content();
    const phones = [...new Set(text.match(PHONE_REGEX) || [])];
    const emails = [...new Set(text.match(EMAIL_REGEX) || [])];
    const gst = text.match(/\d{2}[A-Z]{5}\d{4}[A-Z]{1}[A-Z\d]{1}[Z]{1}[A-Z\d]{1}/)?.[0] || "N/A";
    const website = await page.$eval('a[href*="http"]:not([href*="justdial"])', a => a.href).catch(() => "N/A");
    const address = await page.$eval('[class*="address"]', el => el.textContent?.trim()).catch(() => "N/A");
    return NextResponse.json({
      url, gst, website: [website], address, establishment: "N/A", status: "N/A",
      virtual_phone: phones[0] || "N/A",
      detailed: [{ phones, emails, socialMediaLinks: [] }],
    });
  } catch (e) {
    return NextResponse.json({ detailed: [] });
  }
}

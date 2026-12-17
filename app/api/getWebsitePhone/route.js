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
    if (!url || url === "N/A") return NextResponse.json([{ phones: [], emails: [] }]);
    browser = await chromium.connectOverCDP("http://localhost:9222").catch(() => null);
    if (!browser) return NextResponse.json([{ phones: [], emails: [] }]);
    const context = browser.contexts()[0] || await browser.newContext();
    const page = context.pages()[0] || await context.newPage();
    await page.goto(url.startsWith("http") ? url : `https://${url}`, { waitUntil: "domcontentloaded", timeout: 15000 });
    await page.waitForTimeout(1500);
    const text = await page.content();
    const phones = [...new Set(text.match(PHONE_REGEX) || [])];
    const emails = [...new Set(text.match(EMAIL_REGEX) || [])];
    return NextResponse.json([{ phones, emails, website: url }]);
  } catch (e) {
    return NextResponse.json([{ phones: [], emails: [] }]);
  }
}

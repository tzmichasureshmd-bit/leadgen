import { NextResponse } from "next/server";
import { chromium } from "playwright";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PHONE_RE = /(?:\+91[\s-]?)?[6-9]\d{9}/g;
const EMAIL_RE = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
const GST_RE = /\d{2}[A-Z]{5}\d{4}[A-Z][A-Z0-9]Z[A-Z0-9]/;

export async function POST(req) {
  try {
    const { url } = await req.json();
    if (!url || url === "N/A") return NextResponse.json({ gst: "N/A", company_name: "N/A", business_legalname: "N/A", business_address: "N/A", business_pincode: "N/A" });

    const browser = await chromium.connectOverCDP("http://localhost:9222").catch(() => null);
    if (!browser) return NextResponse.json({ gst: "N/A" });

    const context = browser.contexts()[0] || await browser.newContext();
    const page = context.pages()[0] || await context.newPage();
    await page.goto(url.startsWith("http") ? url : `https://${url}`, { waitUntil: "domcontentloaded", timeout: 20000 });
    await page.waitForTimeout(2000);

    const html = await page.content();
    const gst = html.match(GST_RE)?.[0] || "N/A";
    const phones = [...new Set(html.match(PHONE_RE) || [])];
    const emails = [...new Set(html.match(EMAIL_RE) || [])];

    const companyName = await page.$eval('h1, [class*="company-name"], [class*="seller-name"]', el => el.textContent?.trim()).catch(() => "N/A");
    const address = await page.$eval('[class*="address"], [itemprop="address"]', el => el.textContent?.trim()).catch(() => "N/A");
    const pincode = address.match(/\d{6}/)?.[0] || "N/A";

    return NextResponse.json({ url, gst, company_name: companyName, business_legalname: companyName, business_address: address, business_pincode: pincode, phones, emails });
  } catch (e) {
    return NextResponse.json({ gst: "N/A", error: e.message });
  }
}

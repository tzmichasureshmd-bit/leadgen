import { NextResponse } from "next/server";
import { chromium } from "playwright";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const WA_GROUP_RE = /(https?:\/\/)?chat\.whatsapp\.\s*com\/[A-Za-z0-9]+/gi;

export async function POST(req) {
  try {
    const { keyword, city, validate = false } = await req.json();
    if (!keyword) return NextResponse.json({ error: "keyword required" }, { status: 400 });

    const browser = await chromium.connectOverCDP("http://localhost:9222").catch(() => null);
    if (!browser) return NextResponse.json([]);

    const context = browser.contexts()[0] || await browser.newContext();
    const page = context.pages()[0] || await context.newPage();

    const query = `WhatsApp group link ${keyword} ${city || ""}`;
    await page.goto(`https://www.google.com/search?q=${encodeURIComponent(query)}`, { waitUntil: "domcontentloaded", timeout: 30000 });
    await page.waitForTimeout(2000);

    const html = await page.content();
    const rawLinks = html.match(WA_GROUP_RE) || [];
    const links = [...new Set(rawLinks.map(l => { const clean = l.replace(/\s+/g, ""); return clean.startsWith("http") ? clean : `https://${clean}`; }))];

    const results = links.map(url => ({ title: keyword, url, query: `${keyword} ${city || ""}` }));
    return NextResponse.json(results);
  } catch (e) {
    return NextResponse.json([]);
  }
}

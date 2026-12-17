import { NextResponse } from "next/server";
import axios from "axios";
import fs from "fs/promises";
import path from "path";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const USAGE_FILE = path.join(process.cwd(), "data", "google_api_usage.json");

async function getUsage() {
  try { return JSON.parse(await fs.readFile(USAGE_FILE, "utf-8")); } catch (_) { return {}; }
}

async function saveUsage(data) {
  try {
    const dir = path.dirname(USAGE_FILE);
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(USAGE_FILE, JSON.stringify(data, null, 2));
  } catch (_) {}
}

async function getApiKeys() {
  try {
    const keysPath = path.join(process.cwd(), "keys.json");
    const data = JSON.parse(await fs.readFile(keysPath, "utf-8"));
    return (data.google_keys || []).map(k => ({ key: k.key, cx: k.cx }));
  } catch (_) { return []; }
}

export async function POST(req) {
  try {
    const { query, limit = 10, validity, country } = await req.json();
    if (!query) return NextResponse.json({ error: "Query is required" }, { status: 400 });

    const keys = await getApiKeys();
    if (!keys.length) return NextResponse.json({ error: "No Google API keys configured" }, { status: 500 });

    const today = new Date().toISOString().split("T")[0];
    const usage = await getUsage();

    // Find key with remaining quota
    const available = keys.filter(k => !usage[k.key] || usage[k.key].date !== today || usage[k.key].count < 100);
    if (!available.length) return NextResponse.json({ message: "Daily API limit reached!" }, { status: 429 });

    available.sort((a, b) => (usage[a.key]?.count || 0) - (usage[b.key]?.count || 0));
    const { key, cx } = available[0];

    const results = [];
    const pages = Math.min(Math.ceil(limit / 10), 10);

    for (let i = 0; i < pages; i++) {
      const start = 10 * i + 1;
      try {
        const res = await axios.get("https://www.googleapis.com/customsearch/v1", {
          params: { key, cx, q: query, start, num: 10 },
          timeout: 10000,
        });
        const links = (res.data.items || []).map(item => item.link).filter(Boolean);
        results.push(...links);
        // Update usage
        if (!usage[key] || usage[key].date !== today) usage[key] = { date: today, count: 0 };
        usage[key].count += 1;
        if (usage[key].count >= 100) break;
      } catch (e) {
        console.error("Google API error:", e.message);
        break;
      }
    }

    await saveUsage(usage);
    return NextResponse.json(results);
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

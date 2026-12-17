import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const LEADS_FILE = path.join(process.cwd(), "data", "users_local", "client_leads.json");
function readLeads() {
  try { return JSON.parse(fs.readFileSync(LEADS_FILE, "utf-8")); } catch (_) { return []; }
}
function writeLeads(leads) {
  const dir = path.dirname(LEADS_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(LEADS_FILE, JSON.stringify(leads, null, 2));
}
export async function POST(req) {
  try {
    const body = await req.json();
    const { action, lead, id } = body;
    let leads = readLeads();
    if (action === "get") return NextResponse.json(leads);
    if (action === "delete") { writeLeads(leads.filter(l => l.id !== id)); return NextResponse.json({ message: "deleted" }); }
    if (action === "add" && lead) { leads.unshift({ ...lead, id: Date.now() }); writeLeads(leads); return NextResponse.json({ message: "added", lead }); }
    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

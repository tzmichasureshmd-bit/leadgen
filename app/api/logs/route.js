import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function POST(req) {
  try {
    const body = await req.json();
    const { action, tool, data, note, followUpDate, id } = body;
    const logsPath = path.join(process.cwd(), "data", "temp_logs", "followups.json");
    const dir = path.dirname(logsPath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    let logs = [];
    if (fs.existsSync(logsPath)) {
      try { logs = JSON.parse(fs.readFileSync(logsPath, "utf-8")); } catch (_) {}
    }
    if (action === "get") return NextResponse.json(logs);
    if (action === "delete") {
      logs = logs.filter(l => l.id !== id);
      fs.writeFileSync(logsPath, JSON.stringify(logs, null, 2));
      return NextResponse.json({ message: "deleted" });
    }
    // Add new follow-up
    const entry = {
      id: Date.now(),
      tool: tool || "unknown",
      name: data?.title || data?.name || data?.company || "N/A",
      phone: data?.phone || "N/A",
      email: data?.email || "N/A",
      note: note || "",
      followUpDate: followUpDate || "",
      created: new Date().toLocaleDateString(),
    };
    logs.unshift(entry);
    fs.writeFileSync(logsPath, JSON.stringify(logs, null, 2));
    return NextResponse.json({ message: "saved", entry });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

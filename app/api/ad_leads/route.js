import { NextResponse } from "next/server";
import { google } from "googleapis";
import path from "path";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req) {
  try {
    const { url } = await req.json();
    if (!url) return NextResponse.json({ error: "Google Sheet URL is required" }, { status: 400 });

    const match = url.match(/\/d\/([a-zA-Z0-9-_]+)/);
    const spreadsheetId = match?.[1];
    if (!spreadsheetId) return NextResponse.json({ error: "Invalid Google Sheet URL" }, { status: 400 });

    const keyFile = path.join(process.cwd(), "d-access.json");
    const auth = new google.auth.GoogleAuth({ keyFile, scopes: ["https://www.googleapis.com/auth/spreadsheets.readonly"] });
    const sheets = google.sheets({ version: "v4", auth });

    const meta = await sheets.spreadsheets.get({ spreadsheetId });
    const sheetName = meta.data.sheets?.[0]?.properties?.title;
    if (!sheetName) return NextResponse.json({ error: "No sheets found" }, { status: 404 });

    const res = await sheets.spreadsheets.values.get({ spreadsheetId, range: `${sheetName}!A1:Z` });
    const values = res.data.values;
    if (!values || values.length < 2) return NextResponse.json({ records: [] });

    const headers = values[0];
    const records = values.slice(1).map(row => {
      const obj = {};
      headers.forEach((h, i) => { obj[h] = row[i] || ""; });
      return obj;
    });

    return NextResponse.json({ records });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

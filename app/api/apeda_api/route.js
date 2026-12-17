import { NextResponse } from "next/server";
import axios from "axios";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req) {
  try {
    const { obj } = await req.json();
    if (!obj) return NextResponse.json({ error: "Object is required" }, { status: 400 });

    let results = [];
    try {
      const res = await axios.post(
        "https://traceability.apeda.gov.in/apedamobile/api/apedaWebsite/ExporterDirectory_AllResult",
        { ...obj },
        { timeout: 15000 }
      );
      results = res?.data?.table || [];
    } catch (e) {
      console.log("APEDA API error:", e.message);
    }

    return NextResponse.json(results, { status: results.length ? 200 : 400 });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

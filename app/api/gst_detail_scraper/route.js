import { NextResponse } from "next/server";
import axios from "axios";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req) {
  try {
    const { gst, name = "first_app" } = await req.json();
    if (!gst) return NextResponse.json({ error: "GST number is required" }, { status: 400 });

    let data = {};

    if (name === "first_app" || name === "first") {
      try {
        // Try whitebooks API
        const res = await axios.get(`https://api.whitebooks.in/public/search?email=support@designcollection.in&gstin=${gst}`, {
          headers: { client_id: "GSTP658aba7e-3436-489e-b1b4-016ad478ae29", client_secret: "GSTP23738850-00f2-446a-aecf-5ac763b76083" },
          timeout: 10000,
        });
        const e = res.data?.data;
        if (e) {
          const addr = e?.pradr?.addr;
          data = {
            business_legalname: e?.lgnm || "N/A",
            business_tradename: e?.tradeNam || "N/A",
            business_address: addr ? `${addr.flno || ""}, ${addr.bno || ""}, ${addr.bnm || ""}, ${addr.st || ""}, ${addr.locality || ""}, ${addr.dst || ""}, ${addr.stcd || ""}, ${addr.pncd || ""}`.replace(/,\s*,/g, ",").trim() : "N/A",
            business_reg_status: e?.sts || "N/A",
            business_reg_date: e?.rgdt || "N/A",
            business_gst: e?.gstin || gst,
            business_pincode: addr?.pncd || "N/A",
            business_type: e?.ctb || "N/A",
            business_pan: "N/A",
            business_turnover: "N/A",
            business_rtx: [],
            business_other_gst: [],
            source: name,
          };
        }
      } catch (_) {}
    }

    if (!data.business_tradename) {
      try {
        // Fallback: signalx API
        const res = await axios.get(`https://app.signalx.ai/apps/gst-verification/gstin-overview/${gst}`, { timeout: 10000 });
        const e = res.data;
        const fmt = d => { const dt = new Date(d); return `${String(dt.getDate()).padStart(2,"0")}/${String(dt.getMonth()+1).padStart(2,"0")}/${dt.getFullYear()}`; };
        data = {
          business_legalname: e?.legal_business_name || "N/A",
          business_tradename: e?.trade_name || "N/A",
          business_address: e?.principal_place_of_business || "N/A",
          business_reg_status: e?.gstin_uin_status || "N/A",
          business_reg_date: e?.effective_date_of_reg ? fmt(e.effective_date_of_reg) : "N/A",
          business_gst: e?.gstin || gst,
          business_pincode: e?.pincode || "N/A",
          business_type: e?.constitution_of_business || "N/A",
          business_pan: e?.pan || "N/A",
          business_turnover: e?.aggreTurnOver || "N/A",
          business_rtx: (e?.filings || []).map(f => ({ date: fmt(f.date_of_filing), due_month: f.tax_period })),
          business_other_gst: e?.related || [],
          source: "signalx",
        };
      } catch (_) {}
    }

    return NextResponse.json({ status: !!data.business_tradename, data });
  } catch (e) {
    return NextResponse.json({ status: false, error: e.message }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import axios from "axios";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req) {
  try {
    const { companyType = "nse", isActivated = 500, pageIndex = 1 } = await req.json();
    const exchange = companyType === "nse" ? "NSE" : "BOM";
    const res = await axios.get(
      `https://stockanalysis.com/_api/endpoints/screener/table?type=a&m=marketCap&s=desc&c=no,s,n,marketCap,price,change,revenue&sc=marketCap&cn=${isActivated}&f=exchangeCode-is-${exchange},subtype-is-stock&p=${pageIndex}&i=symbols`,
      { timeout: 15000 }
    );
    return NextResponse.json(res.data?.data?.data || []);
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

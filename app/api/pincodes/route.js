import { NextResponse } from "next/server";
import axios from "axios";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req) {
  try {
    const { countryISO = "in", stateISO = "mp", statename, officename, from_db = false } = await req.json();

    // Non-India countries: use zippopotam
    if (countryISO.toLowerCase() !== "in") {
      try {
        const res = await axios.get(`https://api.zippopotam.us/${countryISO}/${stateISO}/${officename}`, { timeout: 8000 });
        const places = res.data.places || [];
        const unique = [...new Map(places.map(p => [p["post code"], { label: `${p["place name"]} | ${p["post code"]}`, value: p["post code"] }])).values()];
        return NextResponse.json(unique);
      } catch (e) {
        return NextResponse.json([]);
      }
    }

    // India: use data.gov.in API
    if (!statename && !officename) return NextResponse.json([]);

    try {
      const url = `https://api.data.gov.in/resource/5c2f62fe-5afa-4119-a499-fec9d604d5bd?api-key=579b464db66ec23bdd0000011f4cccaaddbb4f355b4604cfd45414a6&format=json&${statename || ""}&limit=200000`;
      const res = await axios.get(url, { timeout: 15000 });
      const records = res.data.records || [];
      const filtered = officename ? records.filter(r => r.officename?.toLowerCase().includes(officename.toLowerCase())) : records;
      const unique = [...new Map(filtered.map(r => [r.pincode, { label: `${r.officename} | ${r.pincode}`, value: r.pincode }])).values()];
      return NextResponse.json(unique);
    } catch (_) {
      // Fallback: try postalpincode.in
      try {
        const res = await axios.get(`https://api.postalpincode.in/postoffice/${officename}`, { timeout: 8000 });
        const data = res.data?.[0]?.PostOffice || [];
        const unique = [...new Map(data.map(p => [p.Pincode, { label: `${p.Name} | ${p.Pincode}`, value: p.Pincode }])).values()];
        return NextResponse.json(unique);
      } catch (_) {
        return NextResponse.json([]);
      }
    }
  } catch (e) {
    return NextResponse.json([]);
  }
}

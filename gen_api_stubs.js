const fs = require("fs");
const path = require("path");

// These are the core APIs needed for the app to function
// They proxy to the old compiled API routes via the .next server
const apis = [
  "device_id", "update_usage", "open_browser", "saved",
  "common_searches_date", "common_searches_json", "common_searches_fetch",
  "common_searches_delete", "logs", "save_profile", "assign_leads",
  "city_finder", "pincodes", "check_whatsapp", "check_whatsapp_api",
  "google_map_scraper", "google_search_scraper", "email_scraper",
  "phone_scraper", "justdial_scraper", "justdial_leads", "justdial_detail_scraper",
  "india_mart_leads", "indiamart_leads", "indiamart_detail_scraper",
  "exportersindia_scraper", "exportersindia_detail_scraper",
  "trade_india", "tradeindia_detail_scraper",
  "sulekha_scraper", "sulekha_detail_scraper",
  "business_directory_scraper", "global_dir_scraper",
  "linkedin_detail_scraper", "facebook_ad_library", "facebook_detail_scraper",
  "insta_gram", "instagram_detail_scraper",
  "mlm_diary_scraper", "mlm_diary_detail_scraper",
  "flipkart_scraper", "flipkart_detail_scraper",
  "job_portal_scraper", "real_estate",
  "gst_detail_scraper", "apeda_api", "nse_bse_api", "google_search_api",
  "bulk_contact_scraper", "website_data_scraper", "google_off_scraper",
  "data_api", "check_website", "process_pdf",
  "whatsapp_group_scraper", "validate_email", "validate_phone",
  "get_domain", "ad_leads", "save_client_leads",
  "getMapPhone", "getWebsitePhone", "getGooglePhoneEmail",
  "google_map_details", "lat_long", "s_t_d",
  "web_unlocker", "web_unlocker_2",
  "get_profile", "get_user_profile", "save_user_profile",
  "get_keys", "verified_mails", "check_email",
  "smtp", "send_grid_new", "webhook", "whatsapp_sender",
  "export_drive", "save_website_data",
  "amazon_scraper", "amazon_detail_scraper",
  "meesho_scraper", "meesho_detail_scraper",
  "myntra_scraper", "myntra_detail_scraper",
  "snapdeal_scraper", "snapdeal_detail_scraper",
  "bing_search_scraper", "duck_search_scraper", "yahoo_search_scraper",
  "youtube_url_scraper", "youtube_detail_scraper",
  "nextdoor_detail_scraper", "trustpilot_detail_scraper",
  "tata_tel", "s_user", "demo_usases",
];

const base = path.join(__dirname, "app", "api");

// Route template - passes through to old compiled route
const routeTemplate = (apiName) => `import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { NextRequest } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function handler(req) {
  try {
    // Read from old compiled API if it exists
    const oldApiPath = path.join(process.cwd(), ".next", "server", "app", "api", "${apiName}", "route.js");
    if (fs.existsSync(oldApiPath)) {
      // Dynamic require the compiled route
      delete require.cache[require.resolve(oldApiPath)];
      const mod = require(oldApiPath);
      const method = req.method?.toUpperCase() || "GET";
      if (mod[method]) return mod[method](req);
      if (mod.GET) return mod.GET(req);
      if (mod.POST) return mod.POST(req);
    }
    return NextResponse.json({ message: "API not available", api: "${apiName}" }, { status: 200 });
  } catch (e) {
    return NextResponse.json({ error: e.message, api: "${apiName}" }, { status: 500 });
  }
}

export const GET = handler;
export const POST = handler;
export const PUT = handler;
export const DELETE = handler;
`;

let created = 0;
for (const api of apis) {
  const dir = path.join(base, api);
  const file = path.join(dir, "route.js");
  if (!fs.existsSync(file)) {
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(file, routeTemplate(api), "utf8");
    created++;
  }
}
console.log(`Created ${created} API route stubs`);

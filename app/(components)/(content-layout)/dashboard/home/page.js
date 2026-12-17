"use client";
export const dynamic = "force-dynamic";
import { useState, useEffect } from "react";
import Link from "next/link";
import { SE } from "@/shared/context/AppContext";
import { AdBanner, UpgradeBanner } from "@/shared/components/ui/index";
import axios from "@/shared/lib/axios";

// ── Quick Stats ───────────────────────────────────────────────────────────────
const STAT_ICONS = {
  google: { icon: "ri-google-line", color: "bg-green-50 text-green-600", border: "border-green-100" },
  map: { icon: "ri-map-2-line", color: "bg-emerald-50 text-emerald-600", border: "border-emerald-100" },
  website: { icon: "ri-global-line", color: "bg-teal-50 text-teal-600", border: "border-teal-100" },
  email: { icon: "ri-mail-line", color: "bg-green-50 text-green-500", border: "border-green-100" },
  phone: { icon: "ri-phone-line", color: "bg-emerald-50 text-emerald-500", border: "border-emerald-100" },
};

// ── Top Tools ─────────────────────────────────────────────────────────────────
const TOP_TOOLS = [
  { id:1, icon:"ri-map-2-line", title:"Google Map Scraper", desc:"Scrape business listings", url:"/dashboard/google-map-scraper", color:"bg-green-600", badge:"Popular" },
  { id:2, icon:"ri-search-line", title:"Search Engine Scraper", desc:"Multi-engine search", url:"/dashboard/search-engine-scraper", color:"bg-emerald-600", badge:"" },
  { id:3, icon:"ri-store-2-line", title:"JustDial Scraper", desc:"Local business data", url:"/dashboard/justdial-scraper", color:"bg-teal-600", badge:"" },
  { id:4, icon:"ri-building-line", title:"IndiaMart Scraper", desc:"B2B marketplace leads", url:"/dashboard/indiamart-scraper", color:"bg-green-500", badge:"" },
  { id:5, icon:"ri-mail-line", title:"Email Scraper", desc:"Extract email addresses", url:"/dashboard/email-scraper", color:"bg-emerald-500", badge:"" },
  { id:6, icon:"ri-whatsapp-line", title:"WhatsApp Verifier", desc:"Verify WA numbers", url:"/dashboard/whatsapp-verifier", color:"bg-green-500", badge:"New" },
];

// ── Quick Actions ─────────────────────────────────────────────────────────────
const QUICK_ACTIONS = [
  { icon:"ri-map-2-line", label:"Google Maps", url:"/dashboard/google-map-scraper", color:"text-green-600 bg-green-50" },
  { icon:"ri-store-2-line", label:"JustDial", url:"/dashboard/justdial-scraper", color:"text-teal-600 bg-teal-50" },
  { icon:"ri-building-line", label:"IndiaMart", url:"/dashboard/indiamart-scraper", color:"text-emerald-600 bg-emerald-50" },
  { icon:"ri-mail-check-line", label:"Email Verify", url:"/dashboard/email-verifier", color:"text-green-500 bg-green-50" },
  { icon:"ri-phone-check-line", label:"Phone Verify", url:"/dashboard/phone-verifier", color:"text-emerald-500 bg-emerald-50" },
  { icon:"ri-whatsapp-line", label:"WA Verify", url:"/dashboard/whatsapp-verifier", color:"text-green-600 bg-green-50" },
  { icon:"ri-government-line", label:"GST Lookup", url:"/dashboard/gst-no-scraper", color:"text-teal-500 bg-teal-50" },
  { icon:"ri-user-add-line", label:"Custom Leads", url:"/dashboard/custom-leads", color:"text-emerald-600 bg-emerald-50" },
];

// ── Recent Activity ───────────────────────────────────────────────────────────
const PROVIDER_ICONS = {
  youtube_data: { icon: "ri-youtube-line", color: "text-red-500 bg-red-50" },
  search_data: { icon: "ri-search-line", color: "text-blue-500 bg-blue-50" },
  facebook_data: { icon: "ri-facebook-line", color: "text-blue-600 bg-blue-50" },
  map_data: { icon: "ri-map-pin-line", color: "text-green-500 bg-green-50" },
};

export default function HomePage() {
  const { user, localUser, isActivated, activationCode } = SE();

  const defaultStats = [
    { id:1, title:"google", label:"Google Searches", text:0, trend:"+12%" },
    { id:2, title:"map", label:"Map Searches", text:0, trend:"+8%" },
    { id:3, title:"website", label:"Websites Scraped", text:0, trend:"+24%" },
    { id:4, title:"email", label:"Emails Scraped", text:0, trend:"+18%" },
    { id:5, title:"phone", label:"Phones Scraped", text:0, trend:"+6%" },
  ];

  const [stats, setStats] = useState(defaultStats);
  const [recentSearches, setRecentSearches] = useState([]);
  const [downloading, setDownloading] = useState({ query: "", status: false });
  const [aiInput, setAiInput] = useState("");
  const [greeting, setGreeting] = useState("Good Morning");

  useEffect(() => {
    const h = new Date().getHours();
    setGreeting(h < 12 ? "Good Morning" : h < 17 ? "Good Afternoon" : "Good Evening");
    try {
      const saved = JSON.parse(localStorage.getItem("totalRecords"));
      if (saved?.length) setStats(saved.map((s, i) => ({ ...defaultStats[i], ...s })));
    } catch (_) {}
    (async () => {
      const folders = ["search_data", "map_data", "facebook_data", "youtube_data"];
      const results = [];
      for (const folder of folders) {
        try {
          const res = await axios.post("/api/common_searches_json", { folder });
          if (res?.data?.length) res.data.reverse().slice(0, 2).forEach(q => results.push({ query: q, provider: folder }));
        } catch (_) {}
      }
      setRecentSearches(results.slice(0, 6));
    })();
  }, []);

  const downloadSearch = async (item) => {
    setDownloading({ query: item.query, status: true });
    try {
      const res = await axios.post("/api/common_searches_fetch", { query: item.query, folder: item.provider });
      if (res?.data?.length) {
        const keys = Object.keys(res.data[0]);
        const esc = v => `"${String(v ?? "N/A").replace(/"/g, '""')}"`;
        const csv = [keys.map(k => `"${k}"`).join(","), ...res.data.map(r => keys.map(k => esc(r[k])).join(","))].join("\n");
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
        a.download = `${item.query}.csv`; a.click();
      }
    } catch (_) {} finally { setDownloading({ query: "", status: false }); }
  };

  const totalRecords = stats.reduce((sum, s) => sum + (typeof s.text === "number" ? s.text : 0), 0);

  return (
    <div className="min-h-screen bg-gray-50/50 dark:bg-bodybg">
      {/* ── Welcome Banner ── */}
      <div className="mb-6">
        <div className="bg-gradient-to-r from-green-600 via-emerald-600 to-teal-500 rounded-2xl p-6 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-32 translate-x-32" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-24 -translate-x-24" />
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-white/70 text-sm font-medium">{greeting} 👋</p>
              <h1 className="text-2xl sm:text-3xl font-bold mt-1">{localUser?.name || "Welcome back!"}</h1>
              <p className="text-white/80 text-sm mt-1">Here's what's happening with your lead generation today.</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-center bg-white/10 backdrop-blur-sm rounded-xl px-4 py-3 border border-white/20">
                <p className="text-2xl font-bold">{totalRecords.toLocaleString()}</p>
                <p className="text-white/70 text-xs">Total Records</p>
              </div>
              <div className="text-center bg-white/10 backdrop-blur-sm rounded-xl px-4 py-3 border border-white/20">
                <p className="text-2xl font-bold">{isActivated ? "Pro" : "Free"}</p>
                <p className="text-white/70 text-xs">Plan</p>
              </div>
              {user?.valid_till && (
                <div className="text-center bg-white/10 backdrop-blur-sm rounded-xl px-4 py-3 border border-white/20">
                  <p className="text-sm font-bold">{user.valid_till.split("T")[0]}</p>
                  <p className="text-white/70 text-xs">Expires</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Stats Grid ── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-6">
        {stats.map(s => {
          const cfg = STAT_ICONS[s.title] || { icon: "ri-bar-chart-line", color: "bg-gray-50 text-gray-500", border: "border-gray-100" };
          return (
            <div key={s.id} className={`bg-white dark:bg-bodybg rounded-2xl p-4 border ${cfg.border} dark:border-white/10 hover:shadow-md transition-all duration-200 group`}>
              <div className="flex items-center justify-between mb-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${cfg.color}`}>
                  <i className={`${cfg.icon} text-lg`} />
                </div>
                <span className="text-xs font-medium text-green-500 bg-green-50 px-2 py-0.5 rounded-full">{s.trend}</span>
              </div>
              <p className="text-2xl font-bold text-gray-800 dark:text-white">{typeof s.text === "number" ? s.text.toLocaleString() : s.text}</p>
              <p className="text-xs text-gray-500 dark:text-white/60 mt-1">{s.label}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* ── Left Column ── */}
        <div className="col-span-12 xl:col-span-8 space-y-6">

          {/* Quick Actions */}
          <div className="bg-white dark:bg-bodybg rounded-2xl p-5 border border-gray-100 dark:border-white/10">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-800 dark:text-white text-base">Quick Actions</h3>
              <Link href="/dashboard/google-map-scraper" className="text-xs text-green-600 hover:underline">View all tools →</Link>
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-3">
              {QUICK_ACTIONS.map(a => (
                <Link key={a.label} href={a.url} className="flex flex-col items-center gap-2 group">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${a.color} group-hover:scale-110 transition-transform duration-200`}>
                    <i className={`${a.icon} text-xl`} />
                  </div>
                  <span className="text-xs text-gray-600 dark:text-white/70 text-center leading-tight">{a.label}</span>
                </Link>
              ))}
            </div>
          </div>

          {/* Top Tools */}
          <div className="bg-white dark:bg-bodybg rounded-2xl p-5 border border-gray-100 dark:border-white/10">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-800 dark:text-white text-base">Top Scraping Tools</h3>
              <span className="text-xs text-gray-400">46+ tools available</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {TOP_TOOLS.map(tool => (
                <Link key={tool.id} href={tool.url} className="flex items-center gap-3 p-3 rounded-xl border border-gray-100 dark:border-white/10 hover:border-green-200 hover:bg-green-50/50 dark:hover:bg-white/5 transition-all duration-200 group">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${tool.color} text-white flex-shrink-0`}>
                    <i className={`${tool.icon} text-lg`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-gray-800 dark:text-white truncate">{tool.title}</p>
                      {tool.badge && <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium flex-shrink-0 ${tool.badge === "New" ? "bg-green-100 text-green-600" : "bg-emerald-100 text-emerald-700"}`}>{tool.badge}</span>}
                    </div>
                    <p className="text-xs text-gray-400 dark:text-white/50 truncate">{tool.desc}</p>
                  </div>
                  <i className="ri-arrow-right-s-line text-gray-300 group-hover:text-green-500 transition-colors flex-shrink-0" />
                </Link>
              ))}
            </div>
          </div>

          {/* Recent Searches */}
          <div className="bg-white dark:bg-bodybg rounded-2xl p-5 border border-gray-100 dark:border-white/10">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-800 dark:text-white text-base">Recent Searches</h3>
              <span className="text-xs text-gray-400">{recentSearches.length} recent</span>
            </div>
            {recentSearches.length > 0 ? (
              <div className="space-y-2">
                {recentSearches.map((item, i) => {
                  const cfg = PROVIDER_ICONS[item.provider] || { icon: "ri-search-line", color: "text-gray-500 bg-gray-50" };
                  return (
                    <div key={i} className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-white/5 transition-colors group">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${cfg.color}`}>
                        <i className={`${cfg.icon} text-base`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-800 dark:text-white capitalize truncate">{item.query}</p>
                        <p className="text-xs text-gray-400 capitalize">{item.provider.replace("_data", "").replace("_", " ")}</p>
                      </div>
                      <button onClick={() => downloadSearch(item)} className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-green-600 hover:bg-green-50 transition-all opacity-0 group-hover:opacity-100">
                        {downloading.query === item.query && downloading.status
                          ? <div className="ti-spinner w-4 h-4" role="status" />
                          : <i className="ri-download-2-line text-base" />}
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
                  <i className="ri-history-line text-2xl text-gray-400" />
                </div>
                <p className="text-sm text-gray-500">No recent searches yet</p>
                <p className="text-xs text-gray-400 mt-1">Start scraping to see your history here</p>
              </div>
            )}
          </div>
        </div>

        {/* ── Right Column ── */}
        <div className="col-span-12 xl:col-span-4 space-y-6">

          {/* AI Assistant */}
          <div className="bg-white dark:bg-bodybg rounded-2xl p-5 border border-gray-100 dark:border-white/10">
            <div className="text-center mb-4">
              <div className="w-16 h-16 mx-auto mb-3 relative">
                <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl flex items-center justify-center shadow-lg">
                  <i className="ri-robot-line text-white text-2xl" />
                </div>
                <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-400 rounded-full border-2 border-white" />
              </div>
              <h3 className="font-semibold text-gray-800 dark:text-white">Welcome, {localUser?.name?.split(" ")[0] || "User"}!</h3>
              <p className="text-xs text-gray-500 dark:text-white/60 mt-1">What can I help you with today?</p>
            </div>
            <div className="grid grid-cols-3 gap-2 mb-4">
              {[
                { icon:"ri-user-line", label:"Profile" },
                { icon:"ri-bar-chart-line", label:"Reports" },
                { icon:"ri-settings-line", label:"Settings" },
              ].map(a => (
                <button key={a.label} className="flex flex-col items-center gap-1.5 p-2.5 rounded-xl border border-gray-100 dark:border-white/10 hover:border-green-200 hover:bg-green-50/50 transition-all text-xs text-gray-600 dark:text-white/70">
                  <i className={`${a.icon} text-base text-green-600`} />
                  {a.label}
                </button>
              ))}
            </div>
            <div className="relative">
              <input type="text" value={aiInput} onChange={e => setAiInput(e.target.value)} placeholder="Ask anything..."
                className="w-full border border-gray-200 dark:border-white/10 rounded-xl py-2.5 pl-4 pr-10 text-sm focus:border-green-500 focus:ring-2 focus:ring-green-100 dark:bg-white/5 dark:text-white/80 outline-none transition-all" />
              <button className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 bg-green-600 rounded-lg flex items-center justify-center hover:bg-green-700 transition-colors">
                <i className="ri-send-plane-fill text-white text-xs" />
              </button>
            </div>
            <div className="flex gap-2 mt-2">
              {["Attach file", "Create"].map(a => (
                <button key={a} className="flex items-center gap-1 text-xs text-gray-500 hover:text-green-600 transition-colors px-2 py-1 rounded-lg hover:bg-green-50">
                  <i className={`${a === "Attach file" ? "ri-attachment-line" : "ri-add-line"} text-sm`} />
                  {a}
                </button>
              ))}
              <span className="ml-auto text-xs text-gray-300">0/300</span>
            </div>
          </div>

          {/* Plan Status */}
          <div className={`rounded-2xl p-5 ${isActivated ? "bg-gradient-to-br from-green-600 to-emerald-700" : "bg-gradient-to-br from-teal-500 to-green-600"} text-white`}>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                <i className={`${isActivated ? "ri-vip-crown-line" : "ri-user-line"} text-xl`} />
              </div>
              <div>
                <p className="font-semibold">{isActivated ? "Pro Plan Active" : "Free Plan"}</p>
                <p className="text-white/70 text-xs">{isActivated ? `Expires: ${user?.valid_till?.split("T")[0] || "N/A"}` : "Upgrade for unlimited access"}</p>
              </div>
            </div>
            {!isActivated && (
              <a href="mailto:admin@tzmichasolutions.com" className="block w-full text-center bg-white text-orange-500 font-semibold text-sm py-2 rounded-xl hover:bg-orange-50 transition-colors mt-2">
                Upgrade Now →
              </a>
            )}
            {isActivated && (
              <div className="grid grid-cols-2 gap-2 mt-2">
                <div className="bg-white/10 rounded-xl p-2 text-center">
                  <p className="text-lg font-bold">∞</p>
                  <p className="text-white/70 text-xs">Searches</p>
                </div>
                <div className="bg-white/10 rounded-xl p-2 text-center">
                  <p className="text-lg font-bold">46+</p>
                  <p className="text-white/70 text-xs">Tools</p>
                </div>
              </div>
            )}
          </div>

          {/* All Tools List */}
          <div className="bg-white dark:bg-bodybg rounded-2xl p-5 border border-gray-100 dark:border-white/10">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-800 dark:text-white text-base">All Tools</h3>
              <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">46 tools</span>
            </div>
            <div className="space-y-1 max-h-64 overflow-y-auto pr-1">
              {[
                { icon:"ri-map-2-line", label:"Google Map Scraper", url:"/dashboard/google-map-scraper", color:"text-green-600" },
                { icon:"ri-search-line", label:"Search Engine Scraper", url:"/dashboard/search-engine-scraper", color:"text-emerald-600" },
                { icon:"ri-mail-line", label:"Email Scraper", url:"/dashboard/email-scraper", color:"text-green-500" },
                { icon:"ri-phone-line", label:"Phone Scraper", url:"/dashboard/phone-no-scraper", color:"text-teal-600" },
                { icon:"ri-store-2-line", label:"JustDial Scraper", url:"/dashboard/justdial-scraper", color:"text-emerald-500" },
                { icon:"ri-building-line", label:"IndiaMart Scraper", url:"/dashboard/indiamart-scraper", color:"text-green-600" },
                { icon:"ri-ship-line", label:"ExportersIndia", url:"/dashboard/exportersindia-scraper", color:"text-teal-500" },
                { icon:"ri-exchange-line", label:"TradeIndia Scraper", url:"/dashboard/tradeindia-scraper", color:"text-emerald-600" },
                { icon:"ri-service-line", label:"Sulekha Scraper", url:"/dashboard/sulekha-scraper", color:"text-green-500" },
                { icon:"ri-linkedin-line", label:"LinkedIn Directory", url:"/dashboard/linkedin-company-directory", color:"text-teal-600" },
                { icon:"ri-facebook-line", label:"Facebook Ad Library", url:"/dashboard/facebook-ad-library-scraper", color:"text-emerald-500" },
                { icon:"ri-whatsapp-line", label:"WhatsApp Scraper", url:"/dashboard/whatsapp-number-scraper", color:"text-green-600" },
                { icon:"ri-government-line", label:"GST Scraper", url:"/dashboard/gst-no-scraper", color:"text-teal-500" },
                { icon:"ri-stock-line", label:"NSE/BSE Company", url:"/dashboard/nse-bse-company", color:"text-emerald-600" },
                { icon:"ri-mail-check-line", label:"Email Verifier", url:"/dashboard/email-verifier", color:"text-green-500" },
                { icon:"ri-shield-check-line", label:"Verified Domains", url:"/dashboard/verified-domains", color:"text-teal-600" },
                { icon:"ri-history-line", label:"Follow-up History", url:"/dashboard/followup-history", color:"text-emerald-500" },
              ].map(t => (
                <Link key={t.url} href={t.url} className="flex items-center gap-2.5 px-2 py-2 rounded-lg hover:bg-gray-50 dark:hover:bg-white/5 transition-colors group">
                  <i className={`${t.icon} ${t.color} text-base w-5 text-center`} />
                  <span className="text-sm text-gray-700 dark:text-white/80 group-hover:text-green-600 transition-colors">{t.label}</span>
                  <i className="ri-arrow-right-s-line text-gray-300 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Upgrade Banner */}
      {!isActivated && !activationCode && (
        <div className="mt-6">
          <UpgradeBanner type="upgrade" />
        </div>
      )}
    </div>
  );
}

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
    <div style={{minHeight:"100vh",background:"var(--eg-bg)"}}>
      {/* ── Welcome Banner ── */}
      <div style={{marginBottom:24}}>
        <div style={{background:"linear-gradient(135deg,var(--eg-primary),var(--eg-accent))",borderRadius:"var(--r-xl)",padding:"24px",color:"#fff",position:"relative",overflow:"hidden"}}>
          <div style={{position:"absolute",top:-80,right:-80,width:240,height:240,background:"rgba(255,255,255,.06)",borderRadius:"50%"}} />
          <div style={{position:"absolute",bottom:-80,left:-60,width:180,height:180,background:"rgba(255,255,255,.04)",borderRadius:"50%"}} />
          <div style={{position:"relative",zIndex:1,display:"flex",flexWrap:"wrap",alignItems:"center",justifyContent:"space-between",gap:16}}>
            <div>
              <p style={{color:"rgba(255,255,255,.75)",fontSize:13,fontWeight:500}}>{greeting} 👋</p>
              <h1 style={{fontSize:26,fontWeight:700,marginTop:4}}>{localUser?.name || "Welcome back!"}</h1>
              <p style={{color:"rgba(255,255,255,.8)",fontSize:13,marginTop:4}}>Here&apos;s what&apos;s happening with your lead generation today.</p>
            </div>
            <div style={{display:"flex",alignItems:"center",gap:12}}>
              <div style={{textAlign:"center",background:"rgba(255,255,255,.12)",borderRadius:"var(--r-md)",padding:"10px 16px",border:"1px solid rgba(255,255,255,.2)"}}>
                <p style={{fontSize:22,fontWeight:700}}>{totalRecords.toLocaleString()}</p>
                <p style={{color:"rgba(255,255,255,.7)",fontSize:11}}>Total Records</p>
              </div>
              <div style={{textAlign:"center",background:"rgba(255,255,255,.12)",borderRadius:"var(--r-md)",padding:"10px 16px",border:"1px solid rgba(255,255,255,.2)"}}>
                <p style={{fontSize:22,fontWeight:700}}>{isActivated ? "Pro" : "Free"}</p>
                <p style={{color:"rgba(255,255,255,.7)",fontSize:11}}>Plan</p>
              </div>
              {user?.valid_till && (
                <div style={{textAlign:"center",background:"rgba(255,255,255,.12)",borderRadius:"var(--r-md)",padding:"10px 16px",border:"1px solid rgba(255,255,255,.2)"}}>
                  <p style={{fontSize:13,fontWeight:700}}>{user.valid_till.split("T")[0]}</p>
                  <p style={{color:"rgba(255,255,255,.7)",fontSize:11}}>Expires</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Stats Grid ── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-6">
        {stats.map(s => {
          const cfg = STAT_ICONS[s.title] || { icon: "ri-bar-chart-line" };
          return (
            <div key={s.id} style={{background:"var(--eg-card-bg)",border:"1px solid var(--eg-border)",borderRadius:"var(--r-lg)",padding:16,transition:"box-shadow .2s,border-color .2s,transform .2s"}} className="eg-kpi-stat-card">
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:12}}>
                <div style={{width:40,height:40,borderRadius:"var(--r-md)",background:"var(--eg-accent-dim)",display:"flex",alignItems:"center",justifyContent:"center"}}>
                  <i className={cfg.icon} style={{fontSize:18,color:"var(--eg-primary)"}} />
                </div>
                <span style={{fontSize:11,fontWeight:600,color:"var(--eg-success)",background:"var(--eg-accent-dim)",padding:"2px 8px",borderRadius:"var(--r-pill)"}}>{s.trend}</span>
              </div>
              <p style={{fontSize:22,fontWeight:700,color:"var(--eg-text-1)",lineHeight:1}}>{typeof s.text === "number" ? s.text.toLocaleString() : s.text}</p>
              <p style={{fontSize:11,color:"var(--eg-text-3)",marginTop:4}}>{s.label}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* ── Left Column ── */}
        <div className="col-span-12 xl:col-span-8" style={{display:"flex",flexDirection:"column",gap:20}}>

          {/* Quick Actions */}
          <div style={{background:"var(--eg-card-bg)",border:"1px solid var(--eg-border)",borderRadius:"var(--r-xl)",padding:20}}>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:16}}>
              <h3 style={{fontWeight:600,color:"var(--eg-text-1)",fontSize:15}}>Quick Actions</h3>
              <Link href="/dashboard/google-map-scraper" style={{fontSize:12,color:"var(--eg-primary)"}}>View all tools →</Link>
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-3">
              {QUICK_ACTIONS.map(a => (
                <Link key={a.label} href={a.url} style={{display:"flex",flexDirection:"column",alignItems:"center",gap:8}}>
                  <div style={{width:48,height:48,borderRadius:"var(--r-lg)",background:"var(--eg-accent-dim)",display:"flex",alignItems:"center",justifyContent:"center",transition:"transform .2s"}} className="qa-icon">
                    <i className={a.icon} style={{fontSize:20,color:"var(--eg-primary)"}} />
                  </div>
                  <span style={{fontSize:11,color:"var(--eg-text-2)",textAlign:"center",lineHeight:1.3}}>{a.label}</span>
                </Link>
              ))}
            </div>
          </div>

          {/* Top Tools */}
          <div style={{background:"var(--eg-card-bg)",border:"1px solid var(--eg-border)",borderRadius:"var(--r-xl)",padding:20}}>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:16}}>
              <h3 style={{fontWeight:600,color:"var(--eg-text-1)",fontSize:15}}>Top Scraping Tools</h3>
              <span style={{fontSize:11,color:"var(--eg-text-3)"}}>46+ tools available</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {TOP_TOOLS.map(tool => (
                <Link key={tool.id} href={tool.url} style={{display:"flex",alignItems:"center",gap:12,padding:12,borderRadius:"var(--r-md)",border:"1px solid var(--eg-border)",transition:"border-color .2s,background .2s"}} className="tool-card-link">
                  <div style={{width:40,height:40,borderRadius:"var(--r-md)",background:"var(--eg-primary)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                    <i className={tool.icon} style={{fontSize:18,color:"#fff"}} />
                  </div>
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{display:"flex",alignItems:"center",gap:6}}>
                      <p style={{fontSize:13,fontWeight:600,color:"var(--eg-text-1)",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{tool.title}</p>
                      {tool.badge && <span style={{fontSize:10,padding:"2px 6px",borderRadius:"var(--r-pill)",fontWeight:600,flexShrink:0,background:"var(--eg-accent-dim)",color:"var(--eg-primary)"}}>{tool.badge}</span>}
                    </div>
                    <p style={{fontSize:11,color:"var(--eg-text-3)",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{tool.desc}</p>
                  </div>
                  <i className="ri-arrow-right-s-line" style={{color:"var(--eg-border)",flexShrink:0}} />
                </Link>
              ))}
            </div>
          </div>

          {/* Recent Searches */}
          <div style={{background:"var(--eg-card-bg)",border:"1px solid var(--eg-border)",borderRadius:"var(--r-xl)",padding:20}}>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:16}}>
              <h3 style={{fontWeight:600,color:"var(--eg-text-1)",fontSize:15}}>Recent Searches</h3>
              <span style={{fontSize:11,color:"var(--eg-text-3)"}}>{recentSearches.length} recent</span>
            </div>
            {recentSearches.length > 0 ? (
              <div style={{display:"flex",flexDirection:"column",gap:4}}>
                {recentSearches.map((item, i) => {
                  const cfg = PROVIDER_ICONS[item.provider] || { icon: "ri-search-line" };
                  return (
                    <div key={i} style={{display:"flex",alignItems:"center",gap:12,padding:"10px 12px",borderRadius:"var(--r-md)",transition:"background .15s"}} className="recent-row">
                      <div style={{width:36,height:36,borderRadius:"var(--r-md)",background:"var(--eg-accent-dim)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                        <i className={cfg.icon} style={{fontSize:15,color:"var(--eg-primary)"}} />
                      </div>
                      <div style={{flex:1,minWidth:0}}>
                        <p style={{fontSize:13,fontWeight:500,color:"var(--eg-text-1)",textTransform:"capitalize",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{item.query}</p>
                        <p style={{fontSize:11,color:"var(--eg-text-3)",textTransform:"capitalize"}}>{item.provider.replace("_data","").replace("_"," ")}</p>
                      </div>
                      <button onClick={() => downloadSearch(item)} style={{width:32,height:32,borderRadius:"var(--r-sm)",border:"none",background:"transparent",color:"var(--eg-text-3)",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",transition:"background .15s,color .15s"}}>
                        {downloading.query === item.query && downloading.status
                          ? <div className="ti-spinner" style={{width:14,height:14}} />
                          : <i className="ri-download-2-line" style={{fontSize:15}} />}
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div style={{textAlign:"center",padding:"32px 0"}}>
                <div style={{width:56,height:56,background:"var(--eg-elevated)",borderRadius:"var(--r-lg)",display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 12px"}}>
                  <i className="ri-history-line" style={{fontSize:24,color:"var(--eg-text-3)"}} />
                </div>
                <p style={{fontSize:13,color:"var(--eg-text-3)"}}>No recent searches yet</p>
                <p style={{fontSize:11,color:"var(--eg-text-3)",marginTop:4,opacity:.7}}>Start scraping to see your history here</p>
              </div>
            )}
          </div>
        </div>

        {/* ── Right Column ── */}
        <div className="col-span-12 xl:col-span-4" style={{display:"flex",flexDirection:"column",gap:20}}>

          {/* AI Assistant */}
          <div style={{background:"var(--eg-card-bg)",border:"1px solid var(--eg-border)",borderRadius:"var(--r-xl)",padding:20}}>
            <div style={{textAlign:"center",marginBottom:16}}>
              <div style={{width:64,height:64,margin:"0 auto 12px",position:"relative"}}>
                <div style={{width:64,height:64,background:"linear-gradient(135deg,var(--eg-primary),var(--eg-accent))",borderRadius:"var(--r-lg)",display:"flex",alignItems:"center",justifyContent:"center",boxShadow:"var(--eg-sh-md)"}}>
                  <i className="ri-robot-line" style={{color:"#fff",fontSize:28}} />
                </div>
                <div style={{position:"absolute",bottom:-2,right:-2,width:18,height:18,background:"var(--eg-success)",borderRadius:"50%",border:"2px solid var(--eg-card-bg)"}} />
              </div>
              <h3 style={{fontWeight:600,color:"var(--eg-text-1)",fontSize:14}}>Welcome, {localUser?.name?.split(" ")[0] || "User"}!</h3>
              <p style={{fontSize:11,color:"var(--eg-text-3)",marginTop:4}}>What can I help you with today?</p>
            </div>
            <div className="grid grid-cols-3 gap-2" style={{marginBottom:16}}>
              {[
                { icon:"ri-user-line", label:"Profile" },
                { icon:"ri-bar-chart-line", label:"Reports" },
                { icon:"ri-settings-line", label:"Settings" },
              ].map(a => (
                <button key={a.label} style={{display:"flex",flexDirection:"column",alignItems:"center",gap:6,padding:10,borderRadius:"var(--r-md)",border:"1px solid var(--eg-border)",background:"transparent",cursor:"pointer",fontSize:11,color:"var(--eg-text-2)",transition:"background .15s,border-color .15s"}}>
                  <i className={a.icon} style={{fontSize:15,color:"var(--eg-primary)"}} />
                  {a.label}
                </button>
              ))}
            </div>
            <div style={{position:"relative"}}>
              <input type="text" value={aiInput} onChange={e => setAiInput(e.target.value)} placeholder="Ask anything..."
                className="ti-form-input" style={{paddingRight:40,borderRadius:"var(--r-md)"}} />
              <button style={{position:"absolute",right:8,top:"50%",transform:"translateY(-50%)",width:28,height:28,background:"var(--eg-primary)",border:"none",borderRadius:"var(--r-sm)",display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer"}}>
                <i className="ri-send-plane-fill" style={{color:"#fff",fontSize:12}} />
              </button>
            </div>
            <div style={{display:"flex",gap:8,marginTop:8}}>
              {["Attach file","Create"].map(a => (
                <button key={a} style={{display:"flex",alignItems:"center",gap:4,fontSize:11,color:"var(--eg-text-3)",background:"none",border:"none",cursor:"pointer",padding:"4px 8px",borderRadius:"var(--r-sm)",transition:"color .15s"}}>
                  <i className={a === "Attach file" ? "ri-attachment-line" : "ri-add-line"} style={{fontSize:13}} />
                  {a}
                </button>
              ))}
              <span style={{marginLeft:"auto",fontSize:11,color:"var(--eg-border)"}}>0/300</span>
            </div>
          </div>

          {/* Plan Status */}
          <div style={{borderRadius:"var(--r-xl)",padding:20,background:"linear-gradient(135deg,var(--eg-primary),var(--eg-accent))",color:"#fff"}}>
            <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:12}}>
              <div style={{width:40,height:40,background:"rgba(255,255,255,.2)",borderRadius:"var(--r-md)",display:"flex",alignItems:"center",justifyContent:"center"}}>
                <i className={isActivated ? "ri-vip-crown-line" : "ri-user-line"} style={{fontSize:20}} />
              </div>
              <div>
                <p style={{fontWeight:600,fontSize:14}}>{isActivated ? "Pro Plan Active" : "Free Plan"}</p>
                <p style={{color:"rgba(255,255,255,.75)",fontSize:11}}>{isActivated ? `Expires: ${user?.valid_till?.split("T")[0] || "N/A"}` : "Upgrade for unlimited access"}</p>
              </div>
            </div>
            {!isActivated && (
              <a href="mailto:admin@tzmichasolutions.com" style={{display:"block",width:"100%",textAlign:"center",background:"rgba(255,255,255,.95)",color:"var(--eg-primary)",fontWeight:700,fontSize:13,padding:"8px 0",borderRadius:"var(--r-md)",marginTop:8,textDecoration:"none"}}>
                Upgrade Now →
              </a>
            )}
            {isActivated && (
              <div className="grid grid-cols-2 gap-2" style={{marginTop:8}}>
                <div style={{background:"rgba(255,255,255,.12)",borderRadius:"var(--r-md)",padding:8,textAlign:"center"}}>
                  <p style={{fontSize:18,fontWeight:700}}>∞</p>
                  <p style={{color:"rgba(255,255,255,.75)",fontSize:11}}>Searches</p>
                </div>
                <div style={{background:"rgba(255,255,255,.12)",borderRadius:"var(--r-md)",padding:8,textAlign:"center"}}>
                  <p style={{fontSize:18,fontWeight:700}}>46+</p>
                  <p style={{color:"rgba(255,255,255,.75)",fontSize:11}}>Tools</p>
                </div>
              </div>
            )}
          </div>

          {/* All Tools List */}
          <div style={{background:"var(--eg-card-bg)",border:"1px solid var(--eg-border)",borderRadius:"var(--r-xl)",padding:20}}>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:16}}>
              <h3 style={{fontWeight:600,color:"var(--eg-text-1)",fontSize:15}}>All Tools</h3>
              <span style={{fontSize:11,background:"var(--eg-accent-dim)",color:"var(--eg-primary)",padding:"2px 8px",borderRadius:"var(--r-pill)",fontWeight:600}}>46 tools</span>
            </div>
            <div style={{display:"flex",flexDirection:"column",gap:2,maxHeight:256,overflowY:"auto",paddingRight:4}}>
              {[
                { icon:"ri-map-2-line", label:"Google Map Scraper", url:"/dashboard/google-map-scraper" },
                { icon:"ri-search-line", label:"Search Engine Scraper", url:"/dashboard/search-engine-scraper" },
                { icon:"ri-mail-line", label:"Email Scraper", url:"/dashboard/email-scraper" },
                { icon:"ri-phone-line", label:"Phone Scraper", url:"/dashboard/phone-no-scraper" },
                { icon:"ri-store-2-line", label:"JustDial Scraper", url:"/dashboard/justdial-scraper" },
                { icon:"ri-building-line", label:"IndiaMart Scraper", url:"/dashboard/indiamart-scraper" },
                { icon:"ri-ship-line", label:"ExportersIndia", url:"/dashboard/exportersindia-scraper" },
                { icon:"ri-exchange-line", label:"TradeIndia Scraper", url:"/dashboard/tradeindia-scraper" },
                { icon:"ri-service-line", label:"Sulekha Scraper", url:"/dashboard/sulekha-scraper" },
                { icon:"ri-linkedin-line", label:"LinkedIn Directory", url:"/dashboard/linkedin-company-directory" },
                { icon:"ri-facebook-line", label:"Facebook Ad Library", url:"/dashboard/facebook-ad-library-scraper" },
                { icon:"ri-whatsapp-line", label:"WhatsApp Scraper", url:"/dashboard/whatsapp-number-scraper" },
                { icon:"ri-government-line", label:"GST Scraper", url:"/dashboard/gst-no-scraper" },
                { icon:"ri-stock-line", label:"NSE/BSE Company", url:"/dashboard/nse-bse-company" },
                { icon:"ri-mail-check-line", label:"Email Verifier", url:"/dashboard/email-verifier" },
                { icon:"ri-shield-check-line", label:"Verified Domains", url:"/dashboard/verified-domains" },
                { icon:"ri-history-line", label:"Follow-up History", url:"/dashboard/followup-history" },
              ].map(t => (
                <Link key={t.url} href={t.url} style={{display:"flex",alignItems:"center",gap:10,padding:"7px 8px",borderRadius:"var(--r-sm)",transition:"background .15s"}} className="all-tools-link">
                  <i className={t.icon} style={{fontSize:15,color:"var(--eg-primary)",width:20,textAlign:"center"}} />
                  <span style={{fontSize:13,color:"var(--eg-text-2)"}}>{t.label}</span>
                  <i className="ri-arrow-right-s-line" style={{color:"var(--eg-border)",marginLeft:"auto",fontSize:14}} />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      {!isActivated && !activationCode && (
        <div style={{marginTop:24}}>
          <UpgradeBanner type="upgrade" />
        </div>
      )}
    </div>
  );
}

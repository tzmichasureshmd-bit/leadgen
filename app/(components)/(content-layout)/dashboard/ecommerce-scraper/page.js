"use client";
export const dynamic = "force-dynamic";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { SE } from "@/shared/context/AppContext";
import { PageHeader, ToolHeader, ActionButtons, AdBanner, WhatsAppFinderBtn } from "@/shared/components/ui/index";
import { SuccessModal, DownloadModal, FollowUpModal, AssignLeadsModal, HistoryModal, LimitErrorModal } from "@/shared/components/modals/index";
import StatsCard from "@/shared/components/ui/StatsCard";
import QueryBox from "@/shared/components/ui/QueryBox";
import DataTable from "@/shared/components/ui/DataTable";
import { ECOMMERCE_HEADERS } from "@/shared/data/csvHeaders";
import axios from "@/shared/lib/axios";

const DEF = [
  { id:1, icon:"ri-clipboard-line", title:"records", class:"Total Records", text:0 },
  { id:2, icon:"ri-shopping-cart-line", title:"products", class:"Total Products", text:0 },
  { id:3, icon:"ri-store-line", title:"sellers", class:"Total Sellers", text:0 },
];

const PLATFORMS = [
  { label: "Flipkart", value: "flipkart", api: "/api/flipkart_scraper" },
  { label: "Amazon", value: "amazon", api: "/api/amazon_scraper" },
  { label: "Meesho", value: "meesho", api: "/api/meesho_scraper" },
  { label: "Myntra", value: "myntra", api: "/api/myntra_scraper" },
  { label: "Snapdeal", value: "snapdeal", api: "/api/snapdeal_scraper" },
];

export default function EcommerceScraper() {
  const { isActivated, localUser, openSuccessPop, openSnackBar, handleSnackMessage, waitForInternetConnection, save_locally, saveData, fetchWhoAm, openBrowser, setIsToolRunning, queryLimitAmount, chunkArray, yt_links, isHistory, fetchLocalReminders, followUpRowData, assigning, fetch_json } = SE();
  const cancelRef = useRef(null);
  const stopRef = useRef(false);
  useEffect(() => { cancelRef.current = (() => { const c = new AbortController(); c.cancel = (m) => c.abort(m); c.token = c.signal; return c; })(); fetchLocalReminders("ecommerce_scraper"); return () => cancelRef.current?.abort?.("unmount"); }, []);
  const [stats, setStats] = useState(DEF);
  const [data, setData] = useState([]);
  const [queries, setQueries] = useState([]);
  const [form, setForm] = useState({ keyword: "" });
  const [platform, setPlatform] = useState(PLATFORMS[0]);
  const [isScraping, setIsScraping] = useState(false);
  const [progress, setProgress] = useState({ index: 0, query: "" });
  const [showDownload, setShowDownload] = useState(false);
  const [historyOptions, setHistoryOptions] = useState([]);
  useEffect(() => { if (isHistory) fetch_json("ecommerce_data").then(setHistoryOptions); }, [isHistory]);
  const updStats = d => setStats([{ ...DEF[0], text: d.length }, { ...DEF[1], text: d.length }, { ...DEF[2], text: [...new Set(d.map(r => r.seller).filter(Boolean))].length }]);
  const addQuery = () => {
    const kw = form.keyword?.trim();
    if (!kw) { openSnackBar(); handleSnackMessage("Please type a keyword.", "danger", "text-white"); return; }
    const limit = isActivated ? queryLimitAmount : 5;
    if (queries.length >= limit) { openSnackBar(); handleSnackMessage(`Max ${limit} queries.`, "danger", "text-white"); return; }
    setQueries(p => [...p, { keyword: kw, platform: platform.value }]);
    setForm({ keyword: "" });
  };
  const stop = () => { stopRef.current = true; cancelRef.current?.abort("Stopped"); cancelRef.current = (() => { const c = new AbortController(); c.cancel = (m) => c.abort(m); c.token = c.signal; return c; })(); setIsScraping(false); setIsToolRunning(false); openSnackBar(); handleSnackMessage("Process stopped!", "danger", "text-white"); };
  const start = async () => {
    if (!queries.length) { openSnackBar(); handleSnackMessage("Please add queries.", "danger", "text-white"); return; }
    setIsScraping(true); setIsToolRunning(true); stopRef.current = false; cancelRef.current = (() => { const c = new AbortController(); c.cancel = (m) => c.abort(m); c.token = c.signal; return c; })(); setData([]); setStats(DEF);
    if (!await fetchWhoAm()) { setIsScraping(false); setIsToolRunning(false); return; }
    await openBrowser();
    let all = [];
    for (const [i, q] of queries.entries()) {
      if (stopRef.current) break;
      setProgress({ index: i + 1, query: q.keyword });
      await waitForInternetConnection();
      const plt = PLATFORMS.find(p => p.value === q.platform) || PLATFORMS[0];
      try {
        const res = await axios.post(plt.api, { keyword: q.keyword, validate: !!isActivated }, { signal: cancelRef.current.signal });
        const raw = res.data?.data || res.data || [];
        const rows = raw.map(r => ({ title: r.title || r.name || "N/A", price: r.price || "N/A", rating: r.rating || "N/A", reviews: r.reviews || "N/A", seller: r.seller || r.company || "N/A", url: r.product_url || r.url || "N/A", platform: plt.label, phone: r.phone || "N/A", email: r.email || "N/A", website: r.website || "N/A", whatsapp: "N/A", keyword: q.keyword }));
        all = [...all, ...rows]; setData([...all]); updStats(all);
        await save_locally(rows, q.keyword, "ecommerce_data");
        if (!isActivated && all.length >= 20) { stop(); break; }
      } catch (e) { if (!(e?.name === "AbortError" || e?.code === "ERR_CANCELED")) console.log(e); }
    }
    if (all.length) { openSuccessPop(); saveData(all, "ecommerce_data"); } else { openSnackBar(); handleSnackMessage("No data found!", "danger", "text-white"); }
    setIsScraping(false); setIsToolRunning(false); setProgress({ index: 0, query: "" });
  };
  const columns = [
    { field:"actions", headerName:"Actions", width:180, renderCell:p => <ActionButtons phone={p.row.phone} email={p.row.email} followUp dataRow={p.row} /> },
    { field:"url", headerName:"Product URL", width:180, renderCell:({row}) => row.url !== "N/A" ? <Link href={row.url} target="_blank" style={{ color:"var(--eg-info)", fontSize:12 }}>View Product</Link> : <span style={{ fontSize:12 }}>N/A</span> },
    { field:"title", headerName:"Product Name", width:300 },
    { field:"price", headerName:"Price", width:120 },
    { field:"rating", headerName:"Rating", width:100 },
    { field:"reviews", headerName:"Reviews", width:120 },
    { field:"seller", headerName:"Seller", width:220 },
    { field:"phone", headerName:"Phone", width:180, renderCell:({row}) => <span style={{ fontSize:12 }}>{row.phone !== "N/A" ? `+${localUser?.countryCode} ${row.phone}` : "N/A"}</span> },
    { field:"email", headerName:"Email", width:220 },
    { field:"platform", headerName:"Platform", width:120 },
    { field:"keyword", headerName:"Keyword", width:180 },
  ];
  return (
    <div>
      <PageHeader currentpage="eCommerce Scraper" activepage="Lead Generation" mainpage="eCommerce Scraper" />
      <div className="grid grid-cols-12 gap-x-5 mt-4">
        {stats.map(s => <StatsCard key={s.id} icon={s.icon} label={s.class} value={s.text} />)}
        <AdBanner />
        <div className="col-span-12"><div className="box">
          <ToolHeader heading="Initial steps" url={yt_links?.google || "dQw4w9WgXcQ"} title="eCommerce Scraper." historyRequired />
          <div className="box-body grid grid-cols-12 sm:gap-5 items-end">
            <div className="col-span-12 xl:col-span-6 my-2 sm:my-0">
              <label className="ti-form-select-label">Product Keyword</label>
              <input type="text" value={form.keyword} onChange={e => setForm(p => ({ ...p, keyword: e.target.value }))} className="py-2 px-3 ti-form-input" placeholder="Eg. Mobile Phones, Laptops, Shoes" />
            </div>
              <div className="col-span-12 xl:col-span-6 my-2 sm:my-0">
              <label className="ti-form-select-label">Platform</label>
              <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
                {PLATFORMS.map(p => (
                  <button key={p.value} onClick={() => setPlatform(p)} style={{
                    padding:"5px 12px", borderRadius:"var(--r-sm)", fontSize:13, fontWeight:500,
                    border:`1px solid ${platform.value === p.value ? "var(--eg-primary)" : "var(--eg-border)"}`,
                    background: platform.value === p.value ? "var(--eg-primary)" : "transparent",
                    color: platform.value === p.value ? "#fff" : "var(--eg-text-2)",
                    cursor:"pointer", transition:"all .15s",
                  }}>
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
            <QueryBox queries={queries} onRemove={i => setQueries(p => p.filter((_, idx) => idx !== i))} onClearAll={() => setQueries([])} disabled={isScraping} />
            <div className="col-span-12 flex flex-wrap gap-2 items-center mt-2">
              <button type="button" onClick={addQuery} className="ti-btn ti-btn-outline">Add</button>
              {isScraping && <button type="button" onClick={stop} className="ti-btn ti-btn-danger" style={{ display:"flex", alignItems:"center", gap:6 }}><div className="ti-spinner" style={{ width:14, height:14 }} role="status" /> Stop</button>}
              {!isScraping && <button type="button" onClick={start} className="ti-btn ti-btn-primary">Start</button>}
              {isScraping && progress.index > 0 && <p className="scraper-progress"><span style={{ position:"relative", display:"flex", width:12, height:12 }}><span className="animate-ping" style={{ position:"absolute", inset:0, borderRadius:"50%", background:"var(--eg-primary)", opacity:.75 }} /><span style={{ position:"relative", width:12, height:12, borderRadius:"50%", background:"var(--eg-primary)", display:"inline-block" }} /></span>Processing — <b>{progress.index} {progress.query}...</b></p>}
            </div>
          </div>
        </div></div>
      </div>
      <div className="grid grid-cols-12 mt-4"><div className="col-span-12"><div className="box orders-table">
        <div className="box-header"><div className="flex flex-wrap gap-2 justify-between items-center">
          <h5 className="box-title my-auto">{isScraping && !data.length ? <span style={{ display:"flex", alignItems:"center", gap:6 }}><div className="ti-spinner" style={{ width:18, height:18 }} role="status" /> Processing...</span> : <span>Records <b style={{ color:"var(--eg-primary)" }}>{data.length}</b></span>}</h5>
          {data.length > 0 && <button onClick={() => setShowDownload(true)} className="ti-btn ti-btn-primary" style={{ display:"flex", alignItems:"center", gap:4, fontSize:13 }}><i className="ri-download-2-fill" /> Download</button>}
        </div></div>
        {data.length > 0 ? <DataTable columns={columns} data={data} clearData={() => { setData([]); setStats(DEF); }} progressStatus={{ isScraping }} /> : <div className="box-body"><p style={{ textAlign:"center", color:"var(--eg-text-3)", padding:"32px 0" }}>No data to display. Add queries and click Start.</p></div>}
      </div></div></div>
      <SuccessModal /><LimitErrorModal />
      <DownloadModal csvHeaders={ECOMMERCE_HEADERS} data={data} fileName="ecommerce-scraper" isModal={showDownload} closeModel={() => setShowDownload(false)} />
      <HistoryModal folderName="ecommerce_data" toolName="eCommerce Scraper" value="" options={historyOptions} handleChange={() => {}} updateToolTempData={() => {}} />
      {followUpRowData?.title && <FollowUpModal folderName="ecommerce_scraper" />}
      {assigning && <AssignLeadsModal data={data} fileName="ecommerce-scraper" />}
    </div>
  );
}

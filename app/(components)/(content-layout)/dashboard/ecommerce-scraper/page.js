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
    { field:"url", headerName:"Product URL", width:180, renderCell:({row}) => row.url !== "N/A" ? <Link href={row.url} target="_blank" className="text-blue-500 hover:underline text-xs">View Product</Link> : <span className="text-xs">N/A</span> },
    { field:"title", headerName:"Product Name", width:300 },
    { field:"price", headerName:"Price", width:120 },
    { field:"rating", headerName:"Rating", width:100 },
    { field:"reviews", headerName:"Reviews", width:120 },
    { field:"seller", headerName:"Seller", width:220 },
    { field:"phone", headerName:"Phone", width:180, renderCell:({row}) => <span className="text-xs">{row.phone !== "N/A" ? `+${localUser?.countryCode} ${row.phone}` : "N/A"}</span> },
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
              <div className="flex flex-wrap gap-2">
                {PLATFORMS.map(p => (
                  <button key={p.value} onClick={() => setPlatform(p)} className={`px-3 py-1.5 rounded-lg border text-sm font-medium transition-all ${platform.value === p.value ? "bg-indigo-500 text-white border-indigo-500" : "border-gray-200 text-gray-600 hover:border-indigo-300 hover:bg-indigo-50"}`}>
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
            <QueryBox queries={queries} onRemove={i => setQueries(p => p.filter((_, idx) => idx !== i))} onClearAll={() => setQueries([])} disabled={isScraping} />
            <div className="col-span-12 flex flex-wrap gap-2 items-center mt-2">
              <button type="button" onClick={addQuery} className={`ti-btn ti-btn-outline !border-indigo-500 text-indigo-500 ${form.keyword ? "bg-indigo-500 text-white" : "hover:text-white hover:bg-indigo-500"} hover:!border-indigo-500`}>Add</button>
              {isScraping && <button type="button" onClick={stop} className="ti-btn ti-btn-outline !border-indigo-500 bg-indigo-500 text-white flex items-center gap-2"><div className="ti-spinner w-4 h-4" role="status" /> Stop</button>}
              {!isScraping && <button type="button" onClick={start} className={`ti-btn ti-btn-outline !border-indigo-500 text-indigo-500 ${queries.length ? "text-white bg-indigo-500" : "hover:text-white hover:bg-indigo-500"} hover:!border-indigo-500`}>Start</button>}
              {isScraping && progress.index > 0 && <p className="py-1 px-2 bg-green-50 border border-green-500 rounded-sm text-green-500 text-sm flex items-center gap-1"><span className="relative flex h-3 w-3"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" /><span className="relative inline-flex rounded-full h-3 w-3 bg-green-500" /></span>Processing — <b>{progress.index} {progress.query}...</b></p>}
            </div>
          </div>
        </div></div>
      </div>
      <div className="grid grid-cols-12 mt-4"><div className="col-span-12"><div className="box orders-table">
        <div className="box-header"><div className="flex flex-wrap gap-2 justify-between items-center">
          <h5 className="box-title my-auto">{isScraping && !data.length ? <span className="flex items-center gap-2"><div className="ti-spinner w-5 h-5 text-primary" role="status" /> Processing...</span> : <span>Records <b className="text-indigo-500">{data.length}</b></span>}</h5>
          {data.length > 0 && <button onClick={() => setShowDownload(true)} className="ti-btn ti-btn-outline !border-indigo-500 bg-indigo-500 text-white hover:bg-indigo-600 flex items-center gap-1 text-sm"><i className="ri-download-2-fill" /> Download</button>}
        </div></div>
        {data.length > 0 ? <DataTable columns={columns} data={data} clearData={() => { setData([]); setStats(DEF); }} progressStatus={{ isScraping }} /> : <div className="box-body"><p className="text-center text-gray-400 py-8">No data to display. Add queries and click Start.</p></div>}
      </div></div></div>
      <SuccessModal /><LimitErrorModal />
      <DownloadModal csvHeaders={ECOMMERCE_HEADERS} data={data} fileName="ecommerce-scraper" isModal={showDownload} closeModel={() => setShowDownload(false)} />
      <HistoryModal folderName="ecommerce_data" toolName="eCommerce Scraper" value="" options={historyOptions} handleChange={() => {}} updateToolTempData={() => {}} />
      {followUpRowData?.title && <FollowUpModal folderName="ecommerce_scraper" />}
      {assigning && <AssignLeadsModal data={data} fileName="ecommerce-scraper" />}
    </div>
  );
}

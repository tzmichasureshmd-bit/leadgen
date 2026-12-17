"use client";
export const dynamic = "force-dynamic";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { SE } from "@/shared/context/AppContext";
import { PageHeader, ToolHeader, AdBanner } from "@/shared/components/ui/index";
import { SuccessModal, LimitErrorModal } from "@/shared/components/modals/index";
import StatsCard from "@/shared/components/ui/StatsCard";
import DataTable from "@/shared/components/ui/DataTable";
import { downloadCSV } from "@/shared/lib/csvExport";
import axios from "@/shared/lib/axios";

const HEADERS = [
  { label:"URL", key:"url" }, { label:"Title", key:"title" }, { label:"Description", key:"description" },
  { label:"Emails", key:"emailsStr" }, { label:"Phones", key:"phonesStr" },
  { label:"Social Links", key:"socialStr" }, { label:"Keywords", key:"keywords" },
];

const DEF = [
  { id:1, icon:"ri-global-line", title:"total", class:"Total Scraped", text:0 },
  { id:2, icon:"ri-mail-line", title:"email", class:"With Email", text:0 },
  { id:3, icon:"ri-phone-line", title:"phone", class:"With Phone", text:0 },
];

export default function WebsiteDataScraper() {
  const { openSuccessPop, openSnackBar, handleSnackMessage, setIsToolRunning, yt_links } = SE();
  const cancelRef = useRef(null);
  const stopRef = useRef(false);
  useEffect(() => { cancelRef.current = (() => { const c = new AbortController(); c.cancel = (m) => c.abort(m); c.token = c.signal; return c; })(); return () => cancelRef.current?.abort?.("unmount"); }, []);
  const [stats, setStats] = useState(DEF);
  const [data, setData] = useState([]);
  const [input, setInput] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [deepScan, setDeepScan] = useState(false);

  const updStats = d => setStats([{ ...DEF[0], text: d.length }, { ...DEF[1], text: d.filter(r => r.emails?.length).length }, { ...DEF[2], text: d.filter(r => r.phones?.length).length }]);

  const stop = () => { stopRef.current = true; cancelRef.current?.abort("Stopped"); cancelRef.current = (() => { const c = new AbortController(); c.cancel = (m) => c.abort(m); c.token = c.signal; return c; })(); setIsScanning(false); setIsToolRunning(false); openSnackBar(); handleSnackMessage("Scan stopped!", "danger", "text-white"); };

  const start = async () => {
    const urls = [...new Set(input.split(/[\n,;]+/).map(u => u.trim()).filter(u => u.includes(".")))];
    if (!urls.length) { openSnackBar(); handleSnackMessage("Please enter website URLs.", "danger", "text-white"); return; }
    setIsScanning(true); setIsToolRunning(true); stopRef.current = false; cancelRef.current = (() => { const c = new AbortController(); c.cancel = (m) => c.abort(m); c.token = c.signal; return c; })();
    setData([]); setStats(DEF); setProgress({ current: 0, total: urls.length });
    const results = [];
    for (const [i, url] of urls.entries()) {
      if (stopRef.current) break;
      setProgress({ current: i + 1, total: urls.length });
      try {
        const res = await axios.post("/api/website_data_scraper", { url, validity: deepScan }, { signal: cancelRef.current.signal });
        const r = res.data;
        results.push({ url: r.url || url, title: r.title || "N/A", description: r.description || "N/A", emails: r.emails || [], phones: r.phones || [], socialMediaLinks: r.socialMediaLinks || [], keywords: r.keywords || "N/A", emailsStr: (r.emails || []).join(", ") || "N/A", phonesStr: (r.phones || []).join(", ") || "N/A", socialStr: (r.socialMediaLinks || []).filter(s => s.url !== "N/A").map(s => `${s.title}: ${s.url}`).join(", ") || "N/A" });
        setData([...results]); updStats(results);
      } catch (_) { results.push({ url, title: "Error", description: "Failed to scrape", emails: [], phones: [], emailsStr: "N/A", phonesStr: "N/A", socialStr: "N/A" }); setData([...results]); }
    }
    openSuccessPop(); setIsScanning(false); setIsToolRunning(false);
  };

  const columns = [
    { field:"url", headerName:"Website", width:220, renderCell:({row}) => <Link href={row.url.startsWith("http") ? row.url : `https://${row.url}`} target="_blank" className="text-blue-500 hover:underline text-xs truncate">{row.url}</Link> },
    { field:"title", headerName:"Title", width:250 },
    { field:"emailsStr", headerName:"Emails", width:280 },
    { field:"phonesStr", headerName:"Phones", width:220 },
    { field:"description", headerName:"Description", width:300 },
    { field:"socialStr", headerName:"Social Links", width:300 },
    { field:"keywords", headerName:"Keywords", width:250 },
  ];

  return (
    <div>
      <PageHeader currentpage="Website Data Scraper" activepage="Website Tools" mainpage="Website Data Scraper" />
      <div className="grid grid-cols-12 gap-x-5 mt-4">
        {stats.map(s => <StatsCard key={s.id} icon={s.icon} label={s.class} value={s.text} />)}
        <AdBanner />
        <div className="col-span-12"><div className="box">
          <ToolHeader heading="Extract Data from Websites" url={yt_links?.google || "dQw4w9WgXcQ"} title="Website Data Scraper." historyRequired={false} />
          <div className="box-body">
            <label className="ti-form-select-label">Enter Website URLs <span className="text-xs text-gray-400">(one per line, or comma separated)</span></label>
            <textarea value={input} onChange={e => setInput(e.target.value)} rows={8} disabled={isScanning}
              className="w-full border border-gray-200 rounded-lg p-3 text-sm focus:border-indigo-500 resize-y font-mono"
              placeholder={"https://example.com\nhttps://company.in\nhttps://business.org"} />
            <p className="text-xs text-gray-400 mt-1">Total: <b>{[...new Set(input.split(/[\n,;]+/).map(u => u.trim()).filter(u => u.includes(".")))].length}</b> URLs</p>
            <div className="flex items-center gap-3 mt-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={deepScan} onChange={e => setDeepScan(e.target.checked)} className="w-4 h-4 text-indigo-500" />
                <span className="text-sm text-gray-600">Deep Scan (extract headings, links, images)</span>
              </label>
            </div>
            {isScanning && (
              <div className="mt-3">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm text-gray-600">Scanning {progress.current} of {progress.total}...</span>
                  <span className="text-sm font-semibold text-indigo-600">{Math.round((progress.current / progress.total) * 100)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2"><div className="bg-indigo-500 h-2 rounded-full transition-all duration-300" style={{ width: `${(progress.current / progress.total) * 100}%` }} /></div>
              </div>
            )}
            <div className="flex gap-2 mt-3">
              {isScanning ? <button onClick={stop} className="ti-btn ti-btn-outline !border-red-500 bg-red-500 text-white flex items-center gap-2"><div className="ti-spinner w-4 h-4" role="status" /> Stop</button>
                : <button onClick={start} className="ti-btn ti-btn-primary flex items-center gap-2"><i className="ri-global-line" /> Start Scanning</button>}
              {data.length > 0 && !isScanning && <button onClick={() => downloadCSV(data, "website-data-scraper", HEADERS)} className="ti-btn ti-btn-outline !border-indigo-500 bg-indigo-500 text-white flex items-center gap-2"><i className="ri-download-2-fill" /> Download</button>}
            </div>
          </div>
        </div></div>
      </div>
      {data.length > 0 && (
        <div className="grid grid-cols-12 mt-4"><div className="col-span-12"><div className="box orders-table">
          <div className="box-header"><h5 className="box-title">Scraped Data <b className="text-indigo-500">{data.length}</b></h5></div>
          <DataTable columns={columns} data={data} clearData={() => { setData([]); setStats(DEF); }} progressStatus={{ isScraping: isScanning }} />
        </div></div></div>
      )}
      <SuccessModal /><LimitErrorModal />
    </div>
  );
}

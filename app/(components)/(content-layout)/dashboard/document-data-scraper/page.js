"use client";
export const dynamic = "force-dynamic";
import { useState, useRef, useEffect } from "react";
import { SE } from "@/shared/context/AppContext";
import { PageHeader, ToolHeader, AdBanner } from "@/shared/components/ui/index";
import { SuccessModal, LimitErrorModal } from "@/shared/components/modals/index";
import StatsCard from "@/shared/components/ui/StatsCard";
import DataTable from "@/shared/components/ui/DataTable";
import { downloadCSV } from "@/shared/lib/csvExport";
import axios from "@/shared/lib/axios";

const HEADERS = [
  { label:"URL", key:"url" }, { label:"Emails", key:"emailsStr" },
  { label:"Phones", key:"phonesStr" }, { label:"Text Preview", key:"textPreview" },
];

const DEF = [
  { id:1, icon:"ri-file-text-line", title:"total", class:"Total Processed", text:0 },
  { id:2, icon:"ri-mail-line", title:"email", class:"With Email", text:0 },
  { id:3, icon:"ri-phone-line", title:"phone", class:"With Phone", text:0 },
];

export default function DocumentDataScraper() {
  const { openSuccessPop, openSnackBar, handleSnackMessage, setIsToolRunning, yt_links } = SE();
  const cancelRef = useRef(null);
  const stopRef = useRef(false);
  useEffect(() => { cancelRef.current = (() => { const c = new AbortController(); c.cancel = (m) => c.abort(m); c.token = c.signal; return c; })(); return () => cancelRef.current?.abort?.("unmount"); }, []);
  const [stats, setStats] = useState(DEF);
  const [data, setData] = useState([]);
  const [input, setInput] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });

  const updStats = d => setStats([{ ...DEF[0], text: d.length }, { ...DEF[1], text: d.filter(r => r.emails?.length).length }, { ...DEF[2], text: d.filter(r => r.phones?.length).length }]);

  const stop = () => { stopRef.current = true; cancelRef.current?.abort("Stopped"); cancelRef.current = (() => { const c = new AbortController(); c.cancel = (m) => c.abort(m); c.token = c.signal; return c; })(); setIsProcessing(false); setIsToolRunning(false); openSnackBar(); handleSnackMessage("Processing stopped!", "danger", "text-white"); };

  const start = async () => {
    const urls = [...new Set(input.split(/[\n,;]+/).map(u => u.trim()).filter(u => u.startsWith("http")))];
    if (!urls.length) { openSnackBar(); handleSnackMessage("Please enter document URLs (PDF, DOC, etc.).", "danger", "text-white"); return; }
    setIsProcessing(true); setIsToolRunning(true); stopRef.current = false; cancelRef.current = (() => { const c = new AbortController(); c.cancel = (m) => c.abort(m); c.token = c.signal; return c; })();
    setData([]); setStats(DEF); setProgress({ current: 0, total: urls.length });
    const results = [];
    for (const [i, url] of urls.entries()) {
      if (stopRef.current) break;
      setProgress({ current: i + 1, total: urls.length });
      try {
        const res = await axios.post("/api/process_pdf", { url }, { signal: cancelRef.current.signal });
        results.push({ url, emails: res.data?.emails || [], phones: res.data?.phones || [], emailsStr: (res.data?.emails || []).join(", ") || "N/A", phonesStr: (res.data?.phones || []).join(", ") || "N/A", textPreview: (res.data?.text || "").slice(0, 200) || "N/A" });
        setData([...results]); updStats(results);
      } catch (_) { results.push({ url, emails: [], phones: [], emailsStr: "N/A", phonesStr: "N/A", textPreview: "Failed to process" }); setData([...results]); }
    }
    openSuccessPop(); setIsProcessing(false); setIsToolRunning(false);
  };

  const columns = [
    { field:"url", headerName:"Document URL", width:280, renderCell:({row}) => <a href={row.url} target="_blank" className="text-blue-500 hover:underline text-xs truncate">{row.url}</a> },
    { field:"emailsStr", headerName:"Emails Found", width:280 },
    { field:"phonesStr", headerName:"Phones Found", width:220 },
    { field:"textPreview", headerName:"Text Preview", width:350 },
  ];

  return (
    <div>
      <PageHeader currentpage="Document Data Scraper" activepage="Website Tools" mainpage="Document Data Scraper" />
      <div className="grid grid-cols-12 gap-x-5 mt-4">
        {stats.map(s => <StatsCard key={s.id} icon={s.icon} label={s.class} value={s.text} />)}
        <AdBanner />
        <div className="col-span-12"><div className="box">
          <ToolHeader heading="Extract Data from Documents" url={yt_links?.google || "dQw4w9WgXcQ"} title="Document Data Scraper." historyRequired={false} />
          <div className="box-body">
            <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-700">
              <i className="ri-information-line mr-1" /> Supports PDF, DOC, DOCX, TXT files. Enter direct download URLs.
            </div>
            <label className="ti-form-select-label">Enter Document URLs <span className="text-xs text-gray-400">(one per line)</span></label>
            <textarea value={input} onChange={e => setInput(e.target.value)} rows={8} disabled={isProcessing}
              className="w-full border border-gray-200 rounded-lg p-3 text-sm focus:border-indigo-500 resize-y font-mono"
              placeholder={"https://example.com/document.pdf\nhttps://company.com/report.pdf"} />
            {isProcessing && (
              <div className="mt-3">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm text-gray-600">Processing {progress.current} of {progress.total}...</span>
                  <span className="text-sm font-semibold text-indigo-600">{Math.round((progress.current / progress.total) * 100)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2"><div className="bg-indigo-500 h-2 rounded-full transition-all duration-300" style={{ width: `${(progress.current / progress.total) * 100}%` }} /></div>
              </div>
            )}
            <div className="flex gap-2 mt-3">
              {isProcessing ? <button onClick={stop} className="ti-btn ti-btn-outline !border-red-500 bg-red-500 text-white flex items-center gap-2"><div className="ti-spinner w-4 h-4" role="status" /> Stop</button>
                : <button onClick={start} className="ti-btn ti-btn-primary flex items-center gap-2"><i className="ri-file-text-line" /> Start Processing</button>}
              {data.length > 0 && !isProcessing && <button onClick={() => downloadCSV(data, "document-data-scraper", HEADERS)} className="ti-btn ti-btn-outline !border-indigo-500 bg-indigo-500 text-white flex items-center gap-2"><i className="ri-download-2-fill" /> Download</button>}
            </div>
          </div>
        </div></div>
      </div>
      {data.length > 0 && (
        <div className="grid grid-cols-12 mt-4"><div className="col-span-12"><div className="box orders-table">
          <div className="box-header"><h5 className="box-title">Extracted Data <b className="text-indigo-500">{data.length}</b></h5></div>
          <DataTable columns={columns} data={data} clearData={() => { setData([]); setStats(DEF); }} progressStatus={{ isScraping: isProcessing }} />
        </div></div></div>
      )}
      <SuccessModal /><LimitErrorModal />
    </div>
  );
}

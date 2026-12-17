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

const GST_HEADERS = [
  { label:"GSTIN", key:"business_gst" }, { label:"Business Name", key:"business_tradename" },
  { label:"Legal Name", key:"business_legalname" }, { label:"Address", key:"business_address" },
  { label:"Pincode", key:"business_pincode" }, { label:"Status", key:"business_reg_status" },
  { label:"Reg Date", key:"business_reg_date" }, { label:"Type", key:"business_type" },
];

const DEF = [
  { id:1, icon:"ri-clipboard-line", title:"total", class:"Total Searched", text:0 },
  { id:2, icon:"ri-checkbox-circle-line", title:"found", class:"Found", text:0 },
  { id:3, icon:"ri-close-circle-line", title:"notfound", class:"Not Found", text:0 },
];

export default function GSTNoScraper() {
  const { openSuccessPop, openSnackBar, handleSnackMessage, setIsToolRunning, yt_links } = SE();
  const cancelRef = useRef(null);
  const stopRef = useRef(false);
  useEffect(() => { cancelRef.current = (() => { const c = new AbortController(); c.cancel = (m) => c.abort(m); c.token = c.signal; return c; })(); return () => cancelRef.current?.abort?.("unmount"); }, []);
  const [stats, setStats] = useState(DEF);
  const [data, setData] = useState([]);
  const [input, setInput] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });

  const updStats = d => setStats([{ ...DEF[0], text: d.length }, { ...DEF[1], text: d.filter(r => r.business_tradename && r.business_tradename !== "N/A").length }, { ...DEF[2], text: d.filter(r => !r.business_tradename || r.business_tradename === "N/A").length }]);

  const stop = () => { stopRef.current = true; cancelRef.current?.abort("Stopped"); cancelRef.current = (() => { const c = new AbortController(); c.cancel = (m) => c.abort(m); c.token = c.signal; return c; })(); setIsSearching(false); setIsToolRunning(false); openSnackBar(); handleSnackMessage("Search stopped!", "danger", "text-white"); };

  const start = async () => {
    const gstNums = [...new Set(input.split(/[\n,;]+/).map(g => g.trim().toUpperCase()).filter(g => /\d{2}[A-Z]{5}\d{4}[A-Z][A-Z0-9]Z[A-Z0-9]/.test(g)))];
    if (!gstNums.length) { openSnackBar(); handleSnackMessage("Please enter valid GST numbers.", "danger", "text-white"); return; }
    setIsSearching(true); setIsToolRunning(true); stopRef.current = false; cancelRef.current = (() => { const c = new AbortController(); c.cancel = (m) => c.abort(m); c.token = c.signal; return c; })();
    setData([]); setStats(DEF); setProgress({ current: 0, total: gstNums.length });
    const results = [];
    for (const [i, gst] of gstNums.entries()) {
      if (stopRef.current) break;
      setProgress({ current: i + 1, total: gstNums.length });
      try {
        const res = await axios.post("/api/gst_detail_scraper", { gst, name: "first_app" }, { signal: cancelRef.current.signal });
        results.push({ business_gst: gst, ...res.data?.data, found: res.data?.status });
        setData([...results]); updStats(results);
      } catch (_) { results.push({ business_gst: gst, business_tradename: "N/A", found: false }); setData([...results]); }
    }
    openSuccessPop(); setIsSearching(false); setIsToolRunning(false);
  };

  const columns = [
    { field:"business_gst", headerName:"GSTIN", width:220 },
    { field:"business_tradename", headerName:"Trade Name", width:250 },
    { field:"business_legalname", headerName:"Legal Name", width:250 },
    { field:"business_address", headerName:"Address", width:350 },
    { field:"business_pincode", headerName:"Pincode", width:120 },
    { field:"business_reg_status", headerName:"Status", width:150, renderCell:({row}) => <span className={`px-2 py-1 rounded-full text-xs font-medium ${row.business_reg_status === "Active" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>{row.business_reg_status || "N/A"}</span> },
    { field:"business_reg_date", headerName:"Reg Date", width:150 },
    { field:"business_type", headerName:"Type", width:200 },
  ];

  return (
    <div>
      <PageHeader currentpage="GST No. Scraper" activepage="Company Data" mainpage="GST No. Scraper" />
      <div className="grid grid-cols-12 gap-x-5 mt-4">
        {stats.map(s => <StatsCard key={s.id} icon={s.icon} label={s.class} value={s.text} />)}
        <AdBanner />
        <div className="col-span-12"><div className="box">
          <ToolHeader heading="GST Number Lookup" url={yt_links?.google || "dQw4w9WgXcQ"} title="GST No. Scraper." historyRequired={false} />
          <div className="box-body">
            <label className="ti-form-select-label">Enter GST Numbers <span className="text-xs text-gray-400">(one per line, or comma separated)</span></label>
            <textarea value={input} onChange={e => setInput(e.target.value)} rows={8} disabled={isSearching}
              className="w-full border border-gray-200 rounded-lg p-3 text-sm focus:border-indigo-500 resize-y font-mono"
              placeholder={"27AAPFU0939F1ZV\n29AABCT1332L1ZN\n07AAGCM8702N1ZC"} />
            <p className="text-xs text-gray-400 mt-1">Valid GST numbers: <b>{[...new Set(input.split(/[\n,;]+/).map(g => g.trim().toUpperCase()).filter(g => /\d{2}[A-Z]{5}\d{4}[A-Z][A-Z0-9]Z[A-Z0-9]/.test(g)))].length}</b></p>
            {isSearching && (
              <div className="mt-3">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm text-gray-600">Searching {progress.current} of {progress.total}...</span>
                  <span className="text-sm font-semibold text-indigo-600">{Math.round((progress.current / progress.total) * 100)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2"><div className="bg-indigo-500 h-2 rounded-full transition-all duration-300" style={{ width: `${(progress.current / progress.total) * 100}%` }} /></div>
              </div>
            )}
            <div className="flex gap-2 mt-3">
              {isSearching ? <button onClick={stop} className="ti-btn ti-btn-outline !border-red-500 bg-red-500 text-white flex items-center gap-2"><div className="ti-spinner w-4 h-4" role="status" /> Stop</button>
                : <button onClick={start} className="ti-btn ti-btn-primary flex items-center gap-2"><i className="ri-government-line" /> Start Lookup</button>}
              {data.length > 0 && !isSearching && <button onClick={() => downloadCSV(data, "gst-scraper", GST_HEADERS)} className="ti-btn ti-btn-outline !border-indigo-500 bg-indigo-500 text-white flex items-center gap-2"><i className="ri-download-2-fill" /> Download</button>}
            </div>
          </div>
        </div></div>
      </div>
      {data.length > 0 && (
        <div className="grid grid-cols-12 mt-4"><div className="col-span-12"><div className="box orders-table">
          <div className="box-header"><h5 className="box-title">GST Results <b className="text-indigo-500">{data.length}</b></h5></div>
          <DataTable columns={columns} data={data} clearData={() => { setData([]); setStats(DEF); }} progressStatus={{ isScraping: isSearching }} />
        </div></div></div>
      )}
      <SuccessModal /><LimitErrorModal />
    </div>
  );
}

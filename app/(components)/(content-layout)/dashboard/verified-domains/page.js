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

const HEADERS = [{ label:"Domain", key:"domain" }, { label:"Status", key:"status" }, { label:"IP", key:"ip" }, { label:"Server", key:"server" }, { label:"Response Time", key:"responseTime" }];
const DEF = [
  { id:1, icon:"ri-global-line", title:"total", class:"Total Domains", text:0 },
  { id:2, icon:"ri-checkbox-circle-line", title:"live", class:"Live Domains", text:0 },
  { id:3, icon:"ri-close-circle-line", title:"dead", class:"Dead Domains", text:0 },
];

export default function VerifiedDomains() {
  const { openSuccessPop, openSnackBar, handleSnackMessage, setIsToolRunning, yt_links } = SE();
  const cancelRef = useRef(null);
  const stopRef = useRef(false);
  useEffect(() => { cancelRef.current = (() => { const c = new AbortController(); c.cancel = (m) => c.abort(m); c.token = c.signal; return c; })(); return () => cancelRef.current?.abort?.("unmount"); }, []);
  const [stats, setStats] = useState(DEF);
  const [data, setData] = useState([]);
  const [input, setInput] = useState("");
  const [isChecking, setIsChecking] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });

  const updStats = d => setStats([{ ...DEF[0], text: d.length }, { ...DEF[1], text: d.filter(r => r.status === "Live").length }, { ...DEF[2], text: d.filter(r => r.status !== "Live").length }]);

  const stop = () => { stopRef.current = true; cancelRef.current?.abort("Stopped"); cancelRef.current = (() => { const c = new AbortController(); c.cancel = (m) => c.abort(m); c.token = c.signal; return c; })(); setIsChecking(false); setIsToolRunning(false); openSnackBar(); handleSnackMessage("Check stopped!", "danger", "text-white"); };

  const start = async () => {
    const domains = [...new Set(input.split(/[\n,;]+/).map(d => d.trim().replace(/^https?:\/\//, "").replace(/\/$/, "")).filter(Boolean))];
    if (!domains.length) { openSnackBar(); handleSnackMessage("Please enter domain names.", "danger", "text-white"); return; }
    setIsChecking(true); setIsToolRunning(true); stopRef.current = false; cancelRef.current = (() => { const c = new AbortController(); c.cancel = (m) => c.abort(m); c.token = c.signal; return c; })();
    setData([]); setStats(DEF); setProgress({ current: 0, total: domains.length });
    const results = [];
    for (const [i, domain] of domains.entries()) {
      if (stopRef.current) break;
      setProgress({ current: i + 1, total: domains.length });
      try {
        const res = await axios.post("/api/check_website", { url: `https://${domain}` }, { signal: cancelRef.current.signal });
        results.push({ domain, status: res.data?.live ? "Live" : "Dead", ip: res.data?.ip || "N/A", server: res.data?.server || "N/A", responseTime: res.data?.responseTime ? `${res.data.responseTime}ms` : "N/A" });
        setData([...results]); updStats(results);
      } catch (_) { results.push({ domain, status: "Dead", ip: "N/A", server: "N/A", responseTime: "N/A" }); setData([...results]); }
    }
    openSuccessPop(); setIsChecking(false); setIsToolRunning(false);
  };

  const columns = [
    { field:"domain", headerName:"Domain", width:280, renderCell:({row}) => <Link href={`https://${row.domain}`} target="_blank" className="text-blue-500 hover:underline text-sm">{row.domain}</Link> },
    { field:"status", headerName:"Status", width:150, renderCell:({row}) => <span className={`px-2 py-1 rounded-full text-xs font-medium ${row.status === "Live" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>{row.status === "Live" ? "✓ Live" : "✗ Dead"}</span> },
    { field:"ip", headerName:"IP Address", width:180 },
    { field:"server", headerName:"Server", width:200 },
    { field:"responseTime", headerName:"Response Time", width:150 },
  ];

  return (
    <div>
      <PageHeader currentpage="Verified Domains" activepage="Verifiers" mainpage="Verified Domains" />
      <div className="grid grid-cols-12 gap-x-5 mt-4">
        {stats.map(s => <StatsCard key={s.id} icon={s.icon} label={s.class} value={s.text} />)}
        <AdBanner />
        <div className="col-span-12"><div className="box">
          <ToolHeader heading="Check Domain Status" url={yt_links?.google || "dQw4w9WgXcQ"} title="Verified Domains." historyRequired={false} />
          <div className="box-body">
            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-12">
                <label className="ti-form-select-label">Enter Domain Names <span className="text-xs text-gray-400">(one per line, or comma separated)</span></label>
                <textarea value={input} onChange={e => setInput(e.target.value)} rows={8} disabled={isChecking}
                  className="w-full border border-gray-200 rounded-lg p-3 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 resize-y font-mono"
                  placeholder={"google.com\nfacebook.com\nexample.com"} />
              </div>
              {isChecking && (
                <div className="col-span-12">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-gray-600">Checking {progress.current} of {progress.total}...</span>
                    <span className="text-sm font-semibold text-indigo-600">{Math.round((progress.current / progress.total) * 100)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2"><div className="bg-indigo-500 h-2 rounded-full transition-all duration-300" style={{ width: `${(progress.current / progress.total) * 100}%` }} /></div>
                </div>
              )}
              <div className="col-span-12 flex gap-2">
                {isChecking ? <button onClick={stop} className="ti-btn ti-btn-outline !border-red-500 bg-red-500 text-white flex items-center gap-2"><div className="ti-spinner w-4 h-4" role="status" /> Stop</button>
                  : <button onClick={start} className="ti-btn ti-btn-primary flex items-center gap-2"><i className="ri-shield-check-line" /> Start Checking</button>}
                {data.length > 0 && !isChecking && <button onClick={() => downloadCSV(data, "verified-domains", HEADERS)} className="ti-btn ti-btn-outline !border-indigo-500 bg-indigo-500 text-white flex items-center gap-2"><i className="ri-download-2-fill" /> Download</button>}
              </div>
            </div>
          </div>
        </div></div>
      </div>
      {data.length > 0 && (
        <div className="grid grid-cols-12 mt-4"><div className="col-span-12"><div className="box orders-table">
          <div className="box-header"><h5 className="box-title">Results <b className="text-green-500">{data.filter(r => r.status === "Live").length}</b> Live / <b className="text-indigo-500">{data.length}</b> Total</h5></div>
          <DataTable columns={columns} data={data} clearData={() => { setData([]); setStats(DEF); }} progressStatus={{ isScraping: isChecking }} />
        </div></div></div>
      )}
      <SuccessModal /><LimitErrorModal />
    </div>
  );
}

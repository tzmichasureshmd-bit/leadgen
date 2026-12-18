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

const HEADERS = [{ label:"Domain", key:"domain" }, { label:"Registrar", key:"registrar" }, { label:"Created", key:"created" }, { label:"Expires", key:"expires" }, { label:"Status", key:"status" }, { label:"Owner", key:"owner" }];
const DEF = [
  { id:1, icon:"ri-global-line", title:"total", class:"Total Domains", text:0 },
  { id:2, icon:"ri-information-line", title:"found", class:"WHOIS Found", text:0 },
];

export default function WhoisDomains() {
  const { openSuccessPop, openSnackBar, handleSnackMessage, setIsToolRunning, yt_links } = SE();
  const cancelRef = useRef(null);
  const stopRef = useRef(false);
  useEffect(() => { cancelRef.current = (() => { const c = new AbortController(); c.cancel = (m) => c.abort(m); c.token = c.signal; return c; })(); return () => cancelRef.current?.abort?.("unmount"); }, []);
  const [stats, setStats] = useState(DEF);
  const [data, setData] = useState([]);
  const [input, setInput] = useState("");
  const [isChecking, setIsChecking] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });

  const updStats = d => setStats([{ ...DEF[0], text: d.length }, { ...DEF[1], text: d.filter(r => r.registrar !== "N/A").length }]);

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
        const res = await axios.post("/api/get_domain", { domain }, { signal: cancelRef.current.signal });
        results.push({ domain, registrar: res.data?.registrar || "N/A", created: res.data?.created || "N/A", expires: res.data?.expires || "N/A", status: res.data?.status || "N/A", owner: res.data?.owner || "N/A" });
        setData([...results]); updStats(results);
      } catch (_) { results.push({ domain, registrar: "N/A", created: "N/A", expires: "N/A", status: "Error", owner: "N/A" }); setData([...results]); }
    }
    openSuccessPop(); setIsChecking(false); setIsToolRunning(false);
  };

  const columns = [
    { field:"domain", headerName:"Domain", width:250, renderCell:({row}) => <Link href={`https://${row.domain}`} target="_blank" style={{ color: "var(--eg-info)", fontSize: 13 }}>{row.domain}</Link> },
    { field:"registrar", headerName:"Registrar", width:220 },
    { field:"created", headerName:"Created Date", width:180 },
    { field:"expires", headerName:"Expiry Date", width:180 },
    { field:"status", headerName:"Status", width:200 },
    { field:"owner", headerName:"Owner", width:250 },
  ];

  return (
    <div>
      <PageHeader currentpage="WHOIS Domains" activepage="Verifiers" mainpage="WHOIS Domains" />
      <div className="grid grid-cols-12 gap-x-5 mt-4">
        {stats.map(s => <StatsCard key={s.id} icon={s.icon} label={s.class} value={s.text} />)}
        <AdBanner />
        <div className="col-span-12"><div className="box">
          <ToolHeader heading="WHOIS Domain Lookup" url={yt_links?.google || "dQw4w9WgXcQ"} title="WHOIS Domains." historyRequired={false} />
          <div className="box-body">
            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-12">
                <label className="ti-form-select-label">Enter Domain Names <span style={{ fontSize: 11, color: "var(--eg-text-3)" }}>(one per line, or comma separated)</span></label>
                <textarea value={input} onChange={e => setInput(e.target.value)} rows={8} disabled={isChecking}
                  className="ti-form-input"
                  style={{ resize: "vertical", fontFamily: "monospace", fontSize: 13 }}
                  placeholder={"google.com\nfacebook.com\nexample.com"} />
              </div>
              {isChecking && (
                <div className="col-span-12">
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                    <span style={{ fontSize: 13, color: "var(--eg-text-2)" }}>Looking up {progress.current} of {progress.total}...</span>
                    <span style={{ fontSize: 13, fontWeight: 600, color: "var(--eg-primary)" }}>{Math.round((progress.current / progress.total) * 100)}%</span>
                  </div>
                  <div className="eg-progress"><div className="eg-progress-bar" style={{ width: `${(progress.current / progress.total) * 100}%` }} /></div>
                </div>
              )}
              <div className="col-span-12 flex gap-2">
                {isChecking ? <button onClick={stop} className="ti-btn ti-btn-danger" style={{ display: "flex", alignItems: "center", gap: 6 }}><div className="ti-spinner" style={{ width: 14, height: 14 }} role="status" /> Stop</button>
                  : <button onClick={start} className="ti-btn ti-btn-primary" style={{ display: "flex", alignItems: "center", gap: 6 }}><i className="ri-information-line" /> Start WHOIS Lookup</button>}
                {data.length > 0 && !isChecking && <button onClick={() => downloadCSV(data, "whois-domains", HEADERS)} className="ti-btn ti-btn-outline" style={{ display: "flex", alignItems: "center", gap: 4 }}><i className="ri-download-2-fill" /> Download</button>}
              </div>
            </div>
          </div>
        </div></div>
      </div>
      {data.length > 0 && (
        <div className="grid grid-cols-12 mt-4"><div className="col-span-12"><div className="box orders-table">
          <div className="box-header"><h5 className="box-title">WHOIS Results <b style={{ color: "var(--eg-primary)" }}>{data.length}</b></h5></div>
          <DataTable columns={columns} data={data} clearData={() => { setData([]); setStats(DEF); }} progressStatus={{ isScraping: isChecking }} />
        </div></div></div>
      )}
      <SuccessModal /><LimitErrorModal />
    </div>
  );
}

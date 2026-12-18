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
  { label:"Phone", key:"phone" }, { label:"Valid", key:"valid" },
  { label:"Country", key:"country" }, { label:"Carrier", key:"carrier" }, { label:"Type", key:"type" },
];

const DEF = [
  { id:1, icon:"ri-phone-line", title:"total", class:"Total Numbers", text:0 },
  { id:2, icon:"ri-checkbox-circle-line", title:"valid", class:"Valid Numbers", text:0 },
  { id:3, icon:"ri-close-circle-line", title:"invalid", class:"Invalid Numbers", text:0 },
];

export default function PhoneVerifier() {
  const { openSuccessPop, openSnackBar, handleSnackMessage, setIsToolRunning, localUser, yt_links } = SE();
  const cancelRef = useRef(null);
  const stopRef = useRef(false);
  useEffect(() => { cancelRef.current = (() => { const c = new AbortController(); c.cancel = (m) => c.abort(m); c.token = c.signal; return c; })(); return () => cancelRef.current?.abort?.("unmount"); }, []);
  const [stats, setStats] = useState(DEF);
  const [data, setData] = useState([]);
  const [input, setInput] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });

  const updStats = d => setStats([{ ...DEF[0], text: d.length }, { ...DEF[1], text: d.filter(r => r.valid).length }, { ...DEF[2], text: d.filter(r => !r.valid).length }]);

  const stop = () => { stopRef.current = true; cancelRef.current?.abort("Stopped"); cancelRef.current = (() => { const c = new AbortController(); c.cancel = (m) => c.abort(m); c.token = c.signal; return c; })(); setIsVerifying(false); setIsToolRunning(false); openSnackBar(); handleSnackMessage("Verification stopped!", "danger", "text-white"); };

  const start = async () => {
    const phones = [...new Set(input.split(/[\n,;]+/).map(p => p.trim().replace(/\D/g, "")).filter(p => p.length >= 7))];
    if (!phones.length) { openSnackBar(); handleSnackMessage("Please enter valid phone numbers.", "danger", "text-white"); return; }
    setIsVerifying(true); setIsToolRunning(true); stopRef.current = false; cancelRef.current = (() => { const c = new AbortController(); c.cancel = (m) => c.abort(m); c.token = c.signal; return c; })();
    setData([]); setStats(DEF); setProgress({ current: 0, total: phones.length });
    const results = [];
    for (const [i, phone] of phones.entries()) {
      if (stopRef.current) break;
      setProgress({ current: i + 1, total: phones.length });
      try {
        const res = await axios.post("/api/validate_phone", { phone, countryCode: localUser?.countryCode, countryISO: localUser?.countryISO }, { signal: cancelRef.current.signal });
        results.push({ phone, valid: res.data?.valid || false, country: res.data?.country || "N/A", carrier: res.data?.carrier || "N/A", type: res.data?.type || "N/A" });
        setData([...results]); updStats(results);
      } catch (_) { results.push({ phone, valid: false, country: "N/A", carrier: "N/A", type: "Error" }); setData([...results]); }
    }
    if (results.length) openSuccessPop();
    setIsVerifying(false); setIsToolRunning(false);
  };

  const columns = [
    { field:"phone", headerName:"Phone Number", width:200, renderCell:({row}) => <span style={{ fontFamily: "monospace", fontSize: 13 }}>+{localUser?.countryCode} {row.phone}</span> },
    { field:"valid", headerName:"Status", width:150, renderCell:({row}) => <span style={{ padding: "2px 10px", borderRadius: "999px", fontSize: 11, fontWeight: 600, background: row.valid ? "var(--eg-accent-dim)" : "#DC5B5B20", color: row.valid ? "var(--eg-success)" : "var(--eg-error)" }}>{row.valid ? "✓ Valid" : "✗ Invalid"}</span> },
    { field:"country", headerName:"Country", width:150 },
    { field:"carrier", headerName:"Carrier", width:200 },
    { field:"type", headerName:"Type", width:150 },
  ];

  return (
    <div>
      <PageHeader currentpage="Phone Verifier" activepage="Verifiers" mainpage="Phone Verifier" />
      <div className="grid grid-cols-12 gap-x-5 mt-4">
        {stats.map(s => <StatsCard key={s.id} icon={s.icon} label={s.class} value={s.text} />)}
        <AdBanner />
        <div className="col-span-12"><div className="box">
          <ToolHeader heading="Verify Phone Numbers" url={yt_links?.google || "dQw4w9WgXcQ"} title="Phone Verifier." historyRequired={false} />
          <div className="box-body">
            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-12">
                <label className="ti-form-select-label">Enter Phone Numbers <span style={{ fontSize: 11, color: "var(--eg-text-3)" }}>(one per line, or comma separated)</span></label>
                <textarea value={input} onChange={e => setInput(e.target.value)} rows={8} disabled={isVerifying}
                  className="ti-form-input"
                  style={{ resize: "vertical", fontFamily: "monospace", fontSize: 13 }}
                  placeholder={"9876543210\n8765432109\n7654321098"} />
                <p style={{ fontSize: 11, color: "var(--eg-text-3)", marginTop: 4 }}>Total: <b style={{ color: "var(--eg-text-1)" }}>{[...new Set(input.split(/[\n,;]+/).map(p => p.trim().replace(/\D/g, "")).filter(p => p.length >= 7))].length}</b> unique numbers</p>
              </div>
              {isVerifying && (
                <div className="col-span-12">
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                    <span style={{ fontSize: 13, color: "var(--eg-text-2)" }}>Verifying {progress.current} of {progress.total}...</span>
                    <span style={{ fontSize: 13, fontWeight: 600, color: "var(--eg-primary)" }}>{Math.round((progress.current / progress.total) * 100)}%</span>
                  </div>
                  <div className="eg-progress"><div className="eg-progress-bar" style={{ width: `${(progress.current / progress.total) * 100}%` }} /></div>
                </div>
              )}
              <div className="col-span-12 flex gap-2">
                {isVerifying ? (
                  <button onClick={stop} className="ti-btn ti-btn-danger" style={{ display: "flex", alignItems: "center", gap: 6 }}><div className="ti-spinner" style={{ width: 14, height: 14 }} role="status" /> Stop</button>
                ) : (
                  <button onClick={start} className="ti-btn ti-btn-primary" style={{ display: "flex", alignItems: "center", gap: 6 }}><i className="ri-phone-check-line" /> Start Verification</button>
                )}
                {data.length > 0 && !isVerifying && (
                  <button onClick={() => downloadCSV(data, "phone-verifier", HEADERS)} className="ti-btn ti-btn-outline" style={{ display: "flex", alignItems: "center", gap: 4 }}><i className="ri-download-2-fill" /> Download</button>
                )}
              </div>
            </div>
          </div>
        </div></div>
      </div>
      {data.length > 0 && (
        <div className="grid grid-cols-12 mt-4"><div className="col-span-12"><div className="box orders-table">
          <div className="box-header"><h5 className="box-title">Verification Results <b style={{ color: "var(--eg-primary)" }}>{data.length}</b></h5></div>
          <DataTable columns={columns} data={data} clearData={() => { setData([]); setStats(DEF); }} progressStatus={{ isScraping: isVerifying }} />
        </div></div></div>
      )}
      <SuccessModal /><LimitErrorModal />
    </div>
  );
}

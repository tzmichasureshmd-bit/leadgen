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
  { label:"Phone", key:"phone" }, { label:"WhatsApp Active", key:"whatsapp" },
  { label:"Status", key:"status" },
];

const DEF = [
  { id:1, icon:"ri-phone-line", title:"total", class:"Total Numbers", text:0 },
  { id:2, icon:"ri-whatsapp-line", title:"active", class:"WhatsApp Active", text:0 },
  { id:3, icon:"ri-close-circle-line", title:"inactive", class:"Not on WhatsApp", text:0 },
];

export default function WhatsAppVerifier() {
  const { openSuccessPop, openSnackBar, handleSnackMessage, setIsToolRunning, localUser, chunkArray, yt_links } = SE();
  const cancelRef = useRef(null);
  const stopRef = useRef(false);
  useEffect(() => { cancelRef.current = (() => { const c = new AbortController(); c.cancel = (m) => c.abort(m); c.token = c.signal; return c; })(); return () => cancelRef.current?.abort?.("unmount"); }, []);
  const [stats, setStats] = useState(DEF);
  const [data, setData] = useState([]);
  const [input, setInput] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });

  const updStats = d => setStats([{ ...DEF[0], text: d.length }, { ...DEF[1], text: d.filter(r => r.whatsapp === "Active").length }, { ...DEF[2], text: d.filter(r => r.whatsapp !== "Active").length }]);

  const stop = () => { stopRef.current = true; cancelRef.current?.abort("Stopped"); cancelRef.current = (() => { const c = new AbortController(); c.cancel = (m) => c.abort(m); c.token = c.signal; return c; })(); setIsVerifying(false); setIsToolRunning(false); openSnackBar(); handleSnackMessage("Verification stopped!", "danger", "text-white"); };

  const start = async () => {
    const phones = [...new Set(input.split(/[\n,;]+/).map(p => p.trim().replace(/\D/g, "")).filter(p => p.length >= 7))];
    if (!phones.length) { openSnackBar(); handleSnackMessage("Please enter valid phone numbers.", "danger", "text-white"); return; }
    setIsVerifying(true); setIsToolRunning(true); stopRef.current = false; cancelRef.current = (() => { const c = new AbortController(); c.cancel = (m) => c.abort(m); c.token = c.signal; return c; })();
    setData([]); setStats(DEF); setProgress({ current: 0, total: phones.length });
    const results = phones.map(p => ({ phone: p, whatsapp: "Checking...", status: "Pending" }));
    setData([...results]);
    const chunks = chunkArray(phones, 500);
    let processed = 0;
    for (const chunk of chunks) {
      if (stopRef.current) break;
      try {
        const res = await axios.post("/api/check_whatsapp_api", { numbers: chunk, countryCode: localUser?.countryCode }, { signal: cancelRef.current.signal });
        const wa = res.data.whatsapp_numbers || [];
        processed += chunk.length;
        setProgress({ current: processed, total: phones.length });
        setData(p => p.map(r => chunk.includes(r.phone) ? { ...r, whatsapp: wa.includes(r.phone) ? "Active" : "Not Active", status: wa.includes(r.phone) ? "✓ On WhatsApp" : "✗ Not Found" } : r));
      } catch (_) { processed += chunk.length; setProgress({ current: processed, total: phones.length }); }
    }
    const final = results.map(r => ({ ...r, whatsapp: r.whatsapp === "Checking..." ? "Not Active" : r.whatsapp, status: r.status === "Pending" ? "✗ Not Found" : r.status }));
    setData(final); updStats(final);
    openSuccessPop(); setIsVerifying(false); setIsToolRunning(false);
  };

  const columns = [
    { field:"phone", headerName:"Phone Number", width:200, renderCell:({row}) => <span style={{ fontFamily: "monospace", fontSize: 13 }}>+{localUser?.countryCode} {row.phone}</span> },
    { field:"whatsapp", headerName:"WhatsApp", width:180, renderCell:({row}) => (
      <span style={{
        padding: "2px 10px", borderRadius: "999px", fontSize: 11, fontWeight: 600,
        display: "inline-flex", alignItems: "center", gap: 4,
        background: row.whatsapp === "Active" ? "var(--eg-accent-dim)" : row.whatsapp === "Checking..." ? "#E5A33A20" : "#DC5B5B20",
        color: row.whatsapp === "Active" ? "var(--eg-success)" : row.whatsapp === "Checking..." ? "var(--eg-warning)" : "var(--eg-error)",
      }}>
        {row.whatsapp === "Active" && <i className="ri-whatsapp-line" />}
        {row.whatsapp}
      </span>
    )},
    { field:"status", headerName:"Status", width:200 },
  ];

  return (
    <div>
      <PageHeader currentpage="WhatsApp Verifier" activepage="Verifiers" mainpage="WhatsApp Verifier" />
      <div className="grid grid-cols-12 gap-x-5 mt-4">
        {stats.map(s => <StatsCard key={s.id} icon={s.icon} label={s.class} value={s.text} />)}
        <AdBanner />
        <div className="col-span-12"><div className="box">
          <ToolHeader heading="Verify WhatsApp Numbers" url={yt_links?.whatsapp || "dQw4w9WgXcQ"} title="WhatsApp Verifier." historyRequired={false} />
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
                    <span style={{ fontSize: 13, color: "var(--eg-text-2)", display: "flex", alignItems: "center", gap: 6 }}><div className="ti-spinner" style={{ width: 14, height: 14 }} role="status" /> Checking {progress.current} of {progress.total}...</span>
                    <span style={{ fontSize: 13, fontWeight: 600, color: "var(--eg-primary)" }}>{Math.round((progress.current / progress.total) * 100)}%</span>
                  </div>
                  <div className="eg-progress">
                    <div className="eg-progress-bar" style={{ width: `${(progress.current / progress.total) * 100}%` }} />
                  </div>
                </div>
              )}
              <div className="col-span-12 flex gap-2">
                {isVerifying ? (
                  <button onClick={stop} className="ti-btn ti-btn-danger" style={{ display: "flex", alignItems: "center", gap: 6 }}><div className="ti-spinner" style={{ width: 14, height: 14 }} role="status" /> Stop</button>
                ) : (
                  <button onClick={start} className="ti-btn ti-btn-primary" style={{ display: "flex", alignItems: "center", gap: 6 }}><i className="ri-whatsapp-line" /> Start Verification</button>
                )}
                {data.length > 0 && !isVerifying && (
                  <>
                    <button onClick={() => downloadCSV(data, "whatsapp-verifier", HEADERS)} className="ti-btn ti-btn-outline" style={{ display: "flex", alignItems: "center", gap: 4 }}><i className="ri-download-2-fill" /> Download All</button>
                    <button onClick={() => downloadCSV(data.filter(r => r.whatsapp === "Active"), "whatsapp-active", HEADERS)} className="ti-btn ti-btn-primary" style={{ display: "flex", alignItems: "center", gap: 4 }}><i className="ri-whatsapp-line" /> Active Only</button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div></div>
      </div>
      {data.length > 0 && (
        <div className="grid grid-cols-12 mt-4"><div className="col-span-12"><div className="box orders-table">
          <div className="box-header"><h5 className="box-title">Verification Results <b style={{ color: "var(--eg-success)" }}>{data.filter(r => r.whatsapp === "Active").length}</b> Active / <b style={{ color: "var(--eg-primary)" }}>{data.length}</b> Total</h5></div>
          <DataTable columns={columns} data={data} clearData={() => { setData([]); setStats(DEF); }} progressStatus={{ isScraping: isVerifying }} />
        </div></div></div>
      )}
      <SuccessModal /><LimitErrorModal />
    </div>
  );
}

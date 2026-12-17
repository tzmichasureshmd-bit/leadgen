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
    { field:"phone", headerName:"Phone Number", width:200, renderCell:({row}) => <span className="font-mono text-sm">+{localUser?.countryCode} {row.phone}</span> },
    { field:"whatsapp", headerName:"WhatsApp", width:180, renderCell:({row}) => (
      <span className={`px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1 w-fit ${row.whatsapp === "Active" ? "bg-green-100 text-green-700" : row.whatsapp === "Checking..." ? "bg-yellow-100 text-yellow-700 animate-pulse" : "bg-red-100 text-red-700"}`}>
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
                <label className="ti-form-select-label">Enter Phone Numbers <span className="text-xs text-gray-400">(one per line, or comma separated)</span></label>
                <textarea value={input} onChange={e => setInput(e.target.value)} rows={8} disabled={isVerifying}
                  className="w-full border border-gray-200 rounded-lg p-3 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 resize-y font-mono"
                  placeholder={"9876543210\n8765432109\n7654321098"} />
                <p className="text-xs text-gray-400 mt-1">Total: <b>{[...new Set(input.split(/[\n,;]+/).map(p => p.trim().replace(/\D/g, "")).filter(p => p.length >= 7))].length}</b> unique numbers</p>
              </div>
              {isVerifying && (
                <div className="col-span-12">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-gray-600 flex items-center gap-2"><div className="ti-spinner w-4 h-4 text-green-500" role="status" /> Checking {progress.current} of {progress.total}...</span>
                    <span className="text-sm font-semibold text-green-600">{Math.round((progress.current / progress.total) * 100)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-green-500 h-2 rounded-full transition-all duration-300" style={{ width: `${(progress.current / progress.total) * 100}%` }} />
                  </div>
                </div>
              )}
              <div className="col-span-12 flex gap-2">
                {isVerifying ? (
                  <button onClick={stop} className="ti-btn ti-btn-outline !border-red-500 bg-red-500 text-white flex items-center gap-2"><div className="ti-spinner w-4 h-4" role="status" /> Stop</button>
                ) : (
                  <button onClick={start} className="ti-btn bg-green-600 text-white hover:bg-green-700 flex items-center gap-2"><i className="ri-whatsapp-line" /> Start Verification</button>
                )}
                {data.length > 0 && !isVerifying && (
                  <>
                    <button onClick={() => downloadCSV(data, "whatsapp-verifier", HEADERS)} className="ti-btn ti-btn-outline !border-indigo-500 bg-indigo-500 text-white flex items-center gap-2"><i className="ri-download-2-fill" /> Download All</button>
                    <button onClick={() => downloadCSV(data.filter(r => r.whatsapp === "Active"), "whatsapp-active", HEADERS)} className="ti-btn bg-green-600 text-white hover:bg-green-700 flex items-center gap-2"><i className="ri-whatsapp-line" /> Download Active Only</button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div></div>
      </div>
      {data.length > 0 && (
        <div className="grid grid-cols-12 mt-4"><div className="col-span-12"><div className="box orders-table">
          <div className="box-header"><h5 className="box-title">Verification Results <b className="text-green-500">{data.filter(r => r.whatsapp === "Active").length}</b> Active / <b className="text-indigo-500">{data.length}</b> Total</h5></div>
          <DataTable columns={columns} data={data} clearData={() => { setData([]); setStats(DEF); }} progressStatus={{ isScraping: isVerifying }} />
        </div></div></div>
      )}
      <SuccessModal /><LimitErrorModal />
    </div>
  );
}

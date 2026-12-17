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
    { field:"phone", headerName:"Phone Number", width:200, renderCell:({row}) => <span className="font-mono text-sm">+{localUser?.countryCode} {row.phone}</span> },
    { field:"valid", headerName:"Status", width:150, renderCell:({row}) => <span className={`px-2 py-1 rounded-full text-xs font-medium ${row.valid ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>{row.valid ? "✓ Valid" : "✗ Invalid"}</span> },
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
                <label className="ti-form-select-label">Enter Phone Numbers <span className="text-xs text-gray-400">(one per line, or comma separated)</span></label>
                <textarea value={input} onChange={e => setInput(e.target.value)} rows={8} disabled={isVerifying}
                  className="w-full border border-gray-200 rounded-lg p-3 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 resize-y font-mono"
                  placeholder={"9876543210\n8765432109\n7654321098"} />
                <p className="text-xs text-gray-400 mt-1">Total: <b>{[...new Set(input.split(/[\n,;]+/).map(p => p.trim().replace(/\D/g, "")).filter(p => p.length >= 7))].length}</b> unique numbers</p>
              </div>
              {isVerifying && (
                <div className="col-span-12">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-gray-600">Verifying {progress.current} of {progress.total}...</span>
                    <span className="text-sm font-semibold text-indigo-600">{Math.round((progress.current / progress.total) * 100)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-indigo-500 h-2 rounded-full transition-all duration-300" style={{ width: `${(progress.current / progress.total) * 100}%` }} />
                  </div>
                </div>
              )}
              <div className="col-span-12 flex gap-2">
                {isVerifying ? (
                  <button onClick={stop} className="ti-btn ti-btn-outline !border-red-500 bg-red-500 text-white flex items-center gap-2"><div className="ti-spinner w-4 h-4" role="status" /> Stop</button>
                ) : (
                  <button onClick={start} className="ti-btn ti-btn-primary flex items-center gap-2"><i className="ri-phone-check-line" /> Start Verification</button>
                )}
                {data.length > 0 && !isVerifying && (
                  <button onClick={() => downloadCSV(data, "phone-verifier", HEADERS)} className="ti-btn ti-btn-outline !border-indigo-500 bg-indigo-500 text-white flex items-center gap-2"><i className="ri-download-2-fill" /> Download</button>
                )}
              </div>
            </div>
          </div>
        </div></div>
      </div>
      {data.length > 0 && (
        <div className="grid grid-cols-12 mt-4"><div className="col-span-12"><div className="box orders-table">
          <div className="box-header"><h5 className="box-title">Verification Results <b className="text-indigo-500">{data.length}</b></h5></div>
          <DataTable columns={columns} data={data} clearData={() => { setData([]); setStats(DEF); }} progressStatus={{ isScraping: isVerifying }} />
        </div></div></div>
      )}
      <SuccessModal /><LimitErrorModal />
    </div>
  );
}

"use client";
export const dynamic = "force-dynamic";
import { useState, useRef, useEffect } from "react";
import { SE } from "@/shared/context/AppContext";
import { PageHeader, ToolHeader, AdBanner } from "@/shared/components/ui/index";
import { SuccessModal, DownloadModal, LimitErrorModal } from "@/shared/components/modals/index";
import StatsCard from "@/shared/components/ui/StatsCard";
import DataTable from "@/shared/components/ui/DataTable";
import { downloadCSV } from "@/shared/lib/csvExport";
import axios from "@/shared/lib/axios";

const HEADERS = [
  { label:"Email", key:"email" }, { label:"Status", key:"status" },
  { label:"Valid", key:"valid" }, { label:"Reason", key:"reason" },
];

const DEF = [
  { id:1, icon:"ri-mail-line", title:"total", class:"Total Emails", text:0 },
  { id:2, icon:"ri-checkbox-circle-line", title:"valid", class:"Valid Emails", text:0 },
  { id:3, icon:"ri-close-circle-line", title:"invalid", class:"Invalid Emails", text:0 },
];

export default function EmailVerifier() {
  const { isActivated, openSuccessPop, openSnackBar, handleSnackMessage, setIsToolRunning, yt_links } = SE();
  const cancelRef = useRef(null);
  const stopRef = useRef(false);
  useEffect(() => { cancelRef.current = (() => { const c = new AbortController(); c.cancel = (m) => c.abort(m); c.token = c.signal; return c; })(); return () => cancelRef.current?.abort?.("unmount"); }, []);
  const [stats, setStats] = useState(DEF);
  const [data, setData] = useState([]);
  const [input, setInput] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [showDownload, setShowDownload] = useState(false);

  const updStats = d => setStats([
    { ...DEF[0], text: d.length },
    { ...DEF[1], text: d.filter(r => r.valid).length },
    { ...DEF[2], text: d.filter(r => !r.valid).length },
  ]);

  const stop = () => { stopRef.current = true; cancelRef.current?.abort("Stopped"); cancelRef.current = (() => { const c = new AbortController(); c.cancel = (m) => c.abort(m); c.token = c.signal; return c; })(); setIsVerifying(false); setIsToolRunning(false); openSnackBar(); handleSnackMessage("Verification stopped!", "danger", "text-white"); };

  const start = async () => {
    const emails = [...new Set(input.split(/[\n,;]+/).map(e => e.trim()).filter(e => e.includes("@")))];
    if (!emails.length) { openSnackBar(); handleSnackMessage("Please enter valid email addresses.", "danger", "text-white"); return; }
    setIsVerifying(true); setIsToolRunning(true); stopRef.current = false;
    cancelRef.current = (() => { const c = new AbortController(); c.cancel = (m) => c.abort(m); c.token = c.signal; return c; })();
    setData([]); setStats(DEF); setProgress({ current: 0, total: emails.length });
    const results = [];
    for (const [i, email] of emails.entries()) {
      if (stopRef.current) break;
      setProgress({ current: i + 1, total: emails.length });
      try {
        const res = await axios.post("/api/validate_email", { email }, { signal: cancelRef.current.signal });
        const r = { email, valid: res.data?.valid || false, status: res.data?.valid ? "Valid" : "Invalid", reason: res.data?.reason || "N/A" };
        results.push(r); setData([...results]); updStats(results);
      } catch (_) { results.push({ email, valid: false, status: "Error", reason: "Verification failed" }); setData([...results]); }
    }
    if (results.length) openSuccessPop();
    setIsVerifying(false); setIsToolRunning(false);
  };

  const columns = [
    { field:"email", headerName:"Email Address", width:300 },
    { field:"status", headerName:"Status", width:150, renderCell:({row}) => (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${row.valid ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
        {row.valid ? "✓ Valid" : "✗ Invalid"}
      </span>
    )},
    { field:"reason", headerName:"Reason", width:300 },
  ];

  return (
    <div>
      <PageHeader currentpage="Email Verifier" activepage="Verifiers" mainpage="Email Verifier" />
      <div className="grid grid-cols-12 gap-x-5 mt-4">
        {stats.map(s => <StatsCard key={s.id} icon={s.icon} label={s.class} value={s.text} />)}
        <AdBanner />
        <div className="col-span-12"><div className="box">
          <ToolHeader heading="Verify Email Addresses" url={yt_links?.google || "dQw4w9WgXcQ"} title="Email Verifier." historyRequired={false} />
          <div className="box-body">
            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-12">
                <label className="ti-form-select-label">Enter Email Addresses <span className="text-xs text-gray-400">(one per line, or comma/semicolon separated)</span></label>
                <textarea value={input} onChange={e => setInput(e.target.value)} rows={8} disabled={isVerifying}
                  className="w-full border border-gray-200 rounded-lg p-3 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 resize-y"
                  placeholder={"example@gmail.com\ntest@yahoo.com\ninfo@company.com"} />
                <p className="text-xs text-gray-400 mt-1">Total: <b>{[...new Set(input.split(/[\n,;]+/).map(e => e.trim()).filter(e => e.includes("@")))].length}</b> unique emails</p>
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
                  <button onClick={stop} className="ti-btn ti-btn-outline !border-red-500 bg-red-500 text-white flex items-center gap-2"><div className="ti-spinner w-4 h-4" role="status" /> Stop Verification</button>
                ) : (
                  <button onClick={start} className="ti-btn ti-btn-primary flex items-center gap-2"><i className="ri-mail-check-line" /> Start Verification</button>
                )}
                {data.length > 0 && !isVerifying && (
                  <button onClick={() => downloadCSV(data, "email-verifier", HEADERS)} className="ti-btn ti-btn-outline !border-indigo-500 bg-indigo-500 text-white flex items-center gap-2"><i className="ri-download-2-fill" /> Download Results</button>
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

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
  { label:"Name", key:"name" }, { label:"Phone", key:"phone" }, { label:"Email", key:"email" },
  { label:"Message", key:"message" }, { label:"Date", key:"date" },
];

const DEF = [
  { id:1, icon:"ri-google-line", title:"total", class:"Total Leads", text:0 },
  { id:2, icon:"ri-phone-line", title:"phone", class:"With Phone", text:0 },
  { id:3, icon:"ri-mail-line", title:"email", class:"With Email", text:0 },
];

export default function GoogleAdLeads() {
  const { openSuccessPop, openSnackBar, handleSnackMessage, setIsToolRunning, yt_links } = SE();
  const [stats, setStats] = useState(DEF);
  const [data, setData] = useState([]);
  const [sheetUrl, setSheetUrl] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const updStats = d => setStats([{ ...DEF[0], text: d.length }, { ...DEF[1], text: d.filter(r => r.phone && r.phone !== "").length }, { ...DEF[2], text: d.filter(r => r.email && r.email !== "").length }]);

  const load = async () => {
    if (!sheetUrl.trim()) { openSnackBar(); handleSnackMessage("Please enter a Google Sheet URL.", "danger", "text-white"); return; }
    setIsLoading(true); setIsToolRunning(true);
    try {
      const res = await axios.post("/api/ad_leads", { url: sheetUrl });
      const records = res.data?.records || [];
      setData(records); updStats(records);
      if (records.length) openSuccessPop();
      else { openSnackBar(); handleSnackMessage("No leads found in the sheet!", "danger", "text-white"); }
    } catch (e) { openSnackBar(); handleSnackMessage("Failed to load sheet: " + e.message, "danger", "text-white"); }
    finally { setIsLoading(false); setIsToolRunning(false); }
  };

  const columns = data.length > 0 ? Object.keys(data[0]).map(key => ({ field: key, headerName: key.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase()), width: 200 })) : [];

  return (
    <div>
      <PageHeader currentpage="Google Ad Leads" activepage="Lead Generation" mainpage="Google Ad Leads" />
      <div className="grid grid-cols-12 gap-x-5 mt-4">
        {stats.map(s => <StatsCard key={s.id} icon={s.icon} label={s.class} value={s.text} />)}
        <AdBanner />
        <div className="col-span-12"><div className="box">
          <ToolHeader heading="Import Google Ad Leads" url={yt_links?.google || "dQw4w9WgXcQ"} title="Google Ad Leads." historyRequired={false} />
          <div className="box-body">
            <div style={{ marginBottom:16, padding:"10px 14px", background:"#4387D818", border:"1px solid #4387D830", borderRadius:"var(--r-sm)", fontSize:13, color:"var(--eg-info)" }}>
              <i className="ri-information-line" style={{ marginRight:4 }} /> Connect your Google Ads lead form to a Google Sheet, then paste the sheet URL below to import leads.
            </div>
            <label className="ti-form-select-label">Google Sheet URL</label>
            <div style={{ display:"flex", gap:8 }}>
              <input type="url" value={sheetUrl} onChange={e => setSheetUrl(e.target.value)} disabled={isLoading}
                className="ti-form-input" style={{ flex:1 }} placeholder="https://docs.google.com/spreadsheets/d/..." />
              <button onClick={load} disabled={isLoading} className="ti-btn ti-btn-primary" style={{ display:"flex", alignItems:"center", gap:6, whiteSpace:"nowrap" }}>
                {isLoading ? <><div className="ti-spinner" style={{ width:14, height:14 }} role="status" /> Loading...</> : <><i className="ri-google-line" /> Load Leads</>}
              </button>
            </div>
          </div>
        </div></div>
      </div>
      {data.length > 0 && (
        <div className="grid grid-cols-12 mt-4"><div className="col-span-12"><div className="box orders-table">
          <div className="box-header"><div className="flex justify-between items-center">
            <h5 className="box-title">Leads <b style={{ color:"var(--eg-primary)" }}>{data.length}</b></h5>
            <button onClick={() => downloadCSV(data, "google-ad-leads")} className="ti-btn ti-btn-primary" style={{ display:"flex", alignItems:"center", gap:4, fontSize:13 }}><i className="ri-download-2-fill" /> Download</button>
          </div></div>
          <DataTable columns={columns} data={data} clearData={() => { setData([]); setStats(DEF); }} progressStatus={{}} />
        </div></div></div>
      )}
      <SuccessModal /><LimitErrorModal />
    </div>
  );
}

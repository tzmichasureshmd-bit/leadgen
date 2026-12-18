"use client";
export const dynamic = "force-dynamic";
import { useState, useEffect } from "react";
import { SE } from "@/shared/context/AppContext";
import { PageHeader, AdBanner } from "@/shared/components/ui/index";
import { SuccessModal, LimitErrorModal } from "@/shared/components/modals/index";
import DataTable from "@/shared/components/ui/DataTable";
import { downloadCSV } from "@/shared/lib/csvExport";
import axios from "@/shared/lib/axios";

const HEADERS = [
  { label:"Name/Title", key:"name" }, { label:"Phone", key:"phone" }, { label:"Email", key:"email" },
  { label:"Note", key:"note" }, { label:"Follow-up Date", key:"followUpDate" },
  { label:"Tool", key:"tool" }, { label:"Created", key:"created" },
];

export default function FollowupHistory() {
  const { openSnackBar, handleSnackMessage } = SE();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");

  useEffect(() => {
    (async () => {
      try { const res = await axios.post("/api/logs", { action: "get" }); setHistory(res.data || []); }
      catch (_) {} finally { setLoading(false); }
    })();
  }, []);

  const deleteEntry = async id => {
    if (!window.confirm("Delete this follow-up?")) return;
    try { await axios.post("/api/logs", { action: "delete", id }); setHistory(p => p.filter(h => h.id !== id)); }
    catch (_) { openSnackBar(); handleSnackMessage("Failed to delete.", "danger", "text-white"); }
  };

  const filtered = filter ? history.filter(h => h.name?.toLowerCase().includes(filter.toLowerCase()) || h.phone?.includes(filter) || h.note?.toLowerCase().includes(filter.toLowerCase())) : history;

  const today = new Date().toISOString().split("T")[0];
  const upcoming = history.filter(h => h.followUpDate && h.followUpDate >= today);
  const overdue = history.filter(h => h.followUpDate && h.followUpDate < today);

  const columns = [
    { field:"name", headerName:"Name/Title", width:220 },
    { field:"phone", headerName:"Phone", width:180 },
    { field:"email", headerName:"Email", width:220 },
    { field:"note", headerName:"Note", width:300 },
    { field:"followUpDate", headerName:"Follow-up Date", width:180, renderCell:({row}) => row.followUpDate ? (
      <span style={{
        padding: "2px 10px", borderRadius: "999px", fontSize: 11, fontWeight: 600,
        background: row.followUpDate < today ? "#DC5B5B20" : row.followUpDate === today ? "#E5A33A20" : "var(--eg-accent-dim)",
        color: row.followUpDate < today ? "var(--eg-error)" : row.followUpDate === today ? "var(--eg-warning)" : "var(--eg-success)",
      }}>
        {row.followUpDate < today ? "⚠ Overdue" : row.followUpDate === today ? "📅 Today" : "✓ " + row.followUpDate}
      </span>
    ) : <span style={{ fontSize: 12, color: "var(--eg-text-3)" }}>No date set</span> },
    { field:"tool", headerName:"Source Tool", width:200, renderCell:({row}) => <span style={{ fontSize: 12, textTransform: "capitalize" }}>{row.tool?.replace(/_/g, " ")}</span> },
    { field:"created", headerName:"Created", width:150 },
    { field:"actions", headerName:"Actions", width:120, renderCell:({row}) => (
      <button onClick={() => deleteEntry(row.id)} style={{ color: "var(--eg-error)", background: "none", border: "none", cursor: "pointer", fontSize: 12, display: "flex", alignItems: "center", gap: 4 }}><i className="ri-delete-bin-line" /> Delete</button>
    )},
  ];

  return (
    <div>
      <PageHeader currentpage="Follow-up History" activepage="CRM" mainpage="Follow-up History" />
      <div className="grid grid-cols-12 gap-x-5 mt-4">
        {/* Summary Cards */}
        <div className="col-span-12 md:col-span-4">
          <div className="box"><div className="box-body">
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span style={{ width: 44, height: 44, borderRadius: "var(--r-md)", background: "var(--eg-accent-dim)", display: "flex", alignItems: "center", justifyContent: "center" }}><i className="ri-history-line" style={{ color: "var(--eg-primary)", fontSize: 20 }} /></span>
              <div><p style={{ fontSize: 12, color: "var(--eg-text-3)" }}>Total Follow-ups</p><p style={{ fontSize: 24, fontWeight: 700, color: "var(--eg-text-1)" }}>{history.length}</p></div>
            </div>
          </div></div>
        </div>
        <div className="col-span-12 md:col-span-4">
          <div className="box"><div className="box-body">
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span style={{ width: 44, height: 44, borderRadius: "var(--r-md)", background: "var(--eg-accent-dim)", display: "flex", alignItems: "center", justifyContent: "center" }}><i className="ri-calendar-check-line" style={{ color: "var(--eg-success)", fontSize: 20 }} /></span>
              <div><p style={{ fontSize: 12, color: "var(--eg-text-3)" }}>Upcoming</p><p style={{ fontSize: 24, fontWeight: 700, color: "var(--eg-success)" }}>{upcoming.length}</p></div>
            </div>
          </div></div>
        </div>
        <div className="col-span-12 md:col-span-4">
          <div className="box"><div className="box-body">
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span style={{ width: 44, height: 44, borderRadius: "var(--r-md)", background: "#DC5B5B18", display: "flex", alignItems: "center", justifyContent: "center" }}><i className="ri-alarm-warning-line" style={{ color: "var(--eg-error)", fontSize: 20 }} /></span>
              <div><p style={{ fontSize: 12, color: "var(--eg-text-3)" }}>Overdue</p><p style={{ fontSize: 24, fontWeight: 700, color: "var(--eg-error)" }}>{overdue.length}</p></div>
            </div>
          </div></div>
        </div>
        <AdBanner />
      </div>
      <div className="grid grid-cols-12 mt-4"><div className="col-span-12"><div className="box orders-table">
        <div className="box-header">
          <div className="flex flex-wrap gap-3 justify-between items-center">
            <h5 className="box-title">Follow-up History <b style={{ color: "var(--eg-primary)" }}>{filtered.length}</b></h5>
            <div className="flex items-center gap-2">
              <div style={{ position: "relative" }}>
                <i className="ri-search-line" style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "var(--eg-text-3)", fontSize: 14 }} />
                <input type="text" value={filter} onChange={e => setFilter(e.target.value)} placeholder="Search..." className="ti-form-input" style={{ paddingLeft: 30, width: 192, padding: "6px 12px 6px 30px" }} />
              </div>
              {history.length > 0 && <button onClick={() => downloadCSV(history, "followup-history", HEADERS)} className="ti-btn ti-btn-primary" style={{ fontSize: 13, display: "flex", alignItems: "center", gap: 4 }}><i className="ri-download-2-fill" /> Export</button>}
            </div>
          </div>
        </div>
        {loading ? <div className="box-body text-center py-8"><div className="ti-spinner w-8 h-8 text-primary mx-auto" role="status" /></div>
          : filtered.length > 0 ? <DataTable columns={columns} data={filtered} clearData={() => setHistory([])} progressStatus={{}} />
          : <div className="box-body"><p style={{ textAlign: "center", color: "var(--eg-text-3)", padding: "32px 0" }}>No follow-up history found. Add notes from any scraper page.</p></div>}
      </div></div></div>
      <SuccessModal /><LimitErrorModal />
    </div>
  );
}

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
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${row.followUpDate < today ? "bg-red-100 text-red-700" : row.followUpDate === today ? "bg-yellow-100 text-yellow-700" : "bg-green-100 text-green-700"}`}>
        {row.followUpDate < today ? "⚠ Overdue" : row.followUpDate === today ? "📅 Today" : "✓ " + row.followUpDate}
      </span>
    ) : <span className="text-xs text-gray-400">No date set</span> },
    { field:"tool", headerName:"Source Tool", width:200, renderCell:({row}) => <span className="capitalize text-xs">{row.tool?.replace(/_/g, " ")}</span> },
    { field:"created", headerName:"Created", width:150 },
    { field:"actions", headerName:"Actions", width:120, renderCell:({row}) => (
      <button onClick={() => deleteEntry(row.id)} className="text-red-500 hover:text-red-700 text-xs flex items-center gap-1"><i className="ri-delete-bin-line" /> Delete</button>
    )},
  ];

  return (
    <div>
      <PageHeader currentpage="Follow-up History" activepage="CRM" mainpage="Follow-up History" />
      <div className="grid grid-cols-12 gap-x-5 mt-4">
        {/* Summary Cards */}
        <div className="col-span-12 md:col-span-4">
          <div className="box hover:shadow-md transition-shadow"><div className="box-body">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center"><i className="ri-history-line text-indigo-500 text-xl" /></span>
              <div><p className="text-sm text-gray-500">Total Follow-ups</p><p className="text-2xl font-bold text-gray-800">{history.length}</p></div>
            </div>
          </div></div>
        </div>
        <div className="col-span-12 md:col-span-4">
          <div className="box hover:shadow-md transition-shadow"><div className="box-body">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center"><i className="ri-calendar-check-line text-green-500 text-xl" /></span>
              <div><p className="text-sm text-gray-500">Upcoming</p><p className="text-2xl font-bold text-green-600">{upcoming.length}</p></div>
            </div>
          </div></div>
        </div>
        <div className="col-span-12 md:col-span-4">
          <div className="box hover:shadow-md transition-shadow"><div className="box-body">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center"><i className="ri-alarm-warning-line text-red-500 text-xl" /></span>
              <div><p className="text-sm text-gray-500">Overdue</p><p className="text-2xl font-bold text-red-600">{overdue.length}</p></div>
            </div>
          </div></div>
        </div>
        <AdBanner />
      </div>
      <div className="grid grid-cols-12 mt-4"><div className="col-span-12"><div className="box orders-table">
        <div className="box-header">
          <div className="flex flex-wrap gap-3 justify-between items-center">
            <h5 className="box-title">Follow-up History <b className="text-indigo-500">{filtered.length}</b></h5>
            <div className="flex items-center gap-2">
              <div className="relative">
                <i className="ri-search-line absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
                <input type="text" value={filter} onChange={e => setFilter(e.target.value)} placeholder="Search..." className="pl-8 py-1.5 px-3 border border-gray-200 rounded-lg text-sm focus:border-indigo-500 w-48" />
              </div>
              {history.length > 0 && <button onClick={() => downloadCSV(history, "followup-history", HEADERS)} className="ti-btn ti-btn-outline !border-indigo-500 bg-indigo-500 text-white text-sm flex items-center gap-1"><i className="ri-download-2-fill" /> Export</button>}
            </div>
          </div>
        </div>
        {loading ? <div className="box-body text-center py-8"><div className="ti-spinner w-8 h-8 text-primary mx-auto" role="status" /></div>
          : filtered.length > 0 ? <DataTable columns={columns} data={filtered} clearData={() => setHistory([])} progressStatus={{}} />
          : <div className="box-body"><p className="text-center text-gray-400 py-8">No follow-up history found. Add notes from any scraper page.</p></div>}
      </div></div></div>
      <SuccessModal /><LimitErrorModal />
    </div>
  );
}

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
  { label:"Symbol", key:"s" }, { label:"Company Name", key:"n" },
  { label:"Market Cap", key:"marketCap" }, { label:"Price", key:"price" },
  { label:"Change", key:"change" }, { label:"Revenue", key:"revenue" },
];

const DEF = [
  { id:1, icon:"ri-stock-line", title:"total", class:"Total Companies", text:0 },
  { id:2, icon:"ri-arrow-up-line", title:"up", class:"Price Up", text:0 },
  { id:3, icon:"ri-arrow-down-line", title:"down", class:"Price Down", text:0 },
];

export default function NSEBSECompany() {
  const { openSuccessPop, openSnackBar, handleSnackMessage, setIsToolRunning, yt_links } = SE();
  const [stats, setStats] = useState(DEF);
  const [data, setData] = useState([]);
  const [exchange, setExchange] = useState("nse");
  const [limit, setLimit] = useState(100);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);

  const updStats = d => setStats([{ ...DEF[0], text: d.length }, { ...DEF[1], text: d.filter(r => parseFloat(r.change) > 0).length }, { ...DEF[2], text: d.filter(r => parseFloat(r.change) < 0).length }]);

  const load = async () => {
    setIsLoading(true); setIsToolRunning(true);
    try {
      const res = await axios.post("/api/nse_bse_api", { companyType: exchange, isActivated: limit, pageIndex: page });
      const raw = res.data || [];
      setData(raw); updStats(raw);
      if (raw.length) openSuccessPop();
      else { openSnackBar(); handleSnackMessage("No data found!", "danger", "text-white"); }
    } catch (e) { openSnackBar(); handleSnackMessage("Failed to fetch data!", "danger", "text-white"); }
    finally { setIsLoading(false); setIsToolRunning(false); }
  };

  const columns = [
    { field:"no", headerName:"#", width:80, renderCell:({row}) => <span className="text-xs font-bold">{row.no}</span> },
    { field:"s", headerName:"Symbol", width:120, renderCell:({row}) => <span className="font-mono font-bold text-indigo-600 text-xs">{row.s}</span> },
    { field:"n", headerName:"Company Name", width:300 },
    { field:"marketCap", headerName:"Market Cap", width:180, renderCell:({row}) => <span className="text-xs">{row.marketCap ? `₹${Number(row.marketCap).toLocaleString("en-IN")}` : "N/A"}</span> },
    { field:"price", headerName:"Price", width:120, renderCell:({row}) => <span className="text-xs font-semibold">₹{row.price || "N/A"}</span> },
    { field:"change", headerName:"Change %", width:130, renderCell:({row}) => <span className={`text-xs font-bold ${parseFloat(row.change) > 0 ? "text-green-600" : parseFloat(row.change) < 0 ? "text-red-600" : "text-gray-500"}`}>{row.change ? `${parseFloat(row.change) > 0 ? "+" : ""}${row.change}%` : "N/A"}</span> },
    { field:"revenue", headerName:"Revenue", width:180, renderCell:({row}) => <span className="text-xs">{row.revenue ? `₹${Number(row.revenue).toLocaleString("en-IN")}` : "N/A"}</span> },
  ];

  return (
    <div>
      <PageHeader currentpage="NSE/BSE Company" activepage="Company Data" mainpage="NSE/BSE Company" />
      <div className="grid grid-cols-12 gap-x-5 mt-4">
        {stats.map(s => <StatsCard key={s.id} icon={s.icon} label={s.class} value={s.text} />)}
        <AdBanner />
        <div className="col-span-12"><div className="box">
          <ToolHeader heading="NSE/BSE Stock Market Companies" url={yt_links?.google || "dQw4w9WgXcQ"} title="NSE/BSE Company." historyRequired={false} />
          <div className="box-body">
            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-12 md:col-span-4">
                <label className="ti-form-select-label">Exchange</label>
                <div className="flex gap-2">
                  {["nse", "bse"].map(ex => (
                    <button key={ex} onClick={() => setExchange(ex)} className={`flex-1 py-2 px-4 rounded-lg border text-sm font-semibold uppercase transition-all ${exchange === ex ? "bg-indigo-500 text-white border-indigo-500" : "border-gray-200 text-gray-600 hover:border-indigo-300"}`}>{ex}</button>
                  ))}
                </div>
              </div>
              <div className="col-span-12 md:col-span-4">
                <label className="ti-form-select-label">Companies per page</label>
                <select value={limit} onChange={e => setLimit(Number(e.target.value))} className="py-2 px-3 ti-form-input w-full">
                  {[50, 100, 200, 500].map(n => <option key={n} value={n}>{n} companies</option>)}
                </select>
              </div>
              <div className="col-span-12 md:col-span-4">
                <label className="ti-form-select-label">Page</label>
                <div className="flex gap-2 items-center">
                  <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page <= 1} className="ti-btn ti-btn-light px-3 disabled:opacity-50"><i className="ri-arrow-left-s-line" /></button>
                  <span className="text-sm font-semibold px-3">Page {page}</span>
                  <button onClick={() => setPage(p => p + 1)} className="ti-btn ti-btn-light px-3"><i className="ri-arrow-right-s-line" /></button>
                </div>
              </div>
              <div className="col-span-12 flex gap-2">
                <button onClick={load} disabled={isLoading} className="ti-btn ti-btn-primary flex items-center gap-2">
                  {isLoading ? <><div className="ti-spinner w-4 h-4" role="status" /> Loading...</> : <><i className="ri-stock-line" /> Load Companies</>}
                </button>
                {data.length > 0 && !isLoading && <button onClick={() => downloadCSV(data, `${exchange.toUpperCase()}-companies`, HEADERS)} className="ti-btn ti-btn-outline !border-indigo-500 bg-indigo-500 text-white flex items-center gap-2"><i className="ri-download-2-fill" /> Download</button>}
              </div>
            </div>
          </div>
        </div></div>
      </div>
      {data.length > 0 && (
        <div className="grid grid-cols-12 mt-4"><div className="col-span-12"><div className="box orders-table">
          <div className="box-header"><h5 className="box-title">{exchange.toUpperCase()} Companies <b className="text-indigo-500">{data.length}</b></h5></div>
          <DataTable columns={columns} data={data} clearData={() => { setData([]); setStats(DEF); }} progressStatus={{ isScraping: isLoading }} />
        </div></div></div>
      )}
      <SuccessModal /><LimitErrorModal />
    </div>
  );
}

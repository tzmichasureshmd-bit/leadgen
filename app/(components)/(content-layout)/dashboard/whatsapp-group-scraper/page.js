"use client";
export const dynamic = "force-dynamic";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { SE } from "@/shared/context/AppContext";
import { PageHeader, ToolHeader, AdBanner } from "@/shared/components/ui/index";
import { SuccessModal, LimitErrorModal } from "@/shared/components/modals/index";
import StatsCard from "@/shared/components/ui/StatsCard";
import QueryBox from "@/shared/components/ui/QueryBox";
import DataTable from "@/shared/components/ui/DataTable";
import { downloadCSV } from "@/shared/lib/csvExport";
import { StateSelector, CitySelector } from "@/shared/components/layout/IndiaStateCityComp";
import axios from "@/shared/lib/axios";

const HEADERS = [
  { label:"Group Name", key:"title" }, { label:"WhatsApp Link", key:"url" },
  { label:"Searched Query", key:"query" },
];

const DEF = [
  { id:1, icon:"ri-group-2-line", title:"total", class:"Total Groups", text:0 },
];

export default function WhatsAppGroupScraper() {
  const { isActivated, openSuccessPop, openSnackBar, handleSnackMessage, waitForInternetConnection, save_locally, fetchWhoAm, openBrowser, setIsToolRunning, queryLimitAmount, selectedStateName, handleIndiaStateCity, yt_links, isHistory, fetch_json } = SE();
  const cancelRef = useRef(null);
  const stopRef = useRef(false);
  useEffect(() => { cancelRef.current = (() => { const c = new AbortController(); c.cancel = (m) => c.abort(m); c.token = c.signal; return c; })(); return () => cancelRef.current?.abort?.("unmount"); }, []);
  const [stats, setStats] = useState(DEF);
  const [data, setData] = useState([]);
  const [queries, setQueries] = useState([]);
  const [form, setForm] = useState({ keywords: "", city: "" });
  const [isScraping, setIsScraping] = useState(false);
  const [progress, setProgress] = useState({ index: 0, query: "" });
  const [historyOptions, setHistoryOptions] = useState([]);
  useEffect(() => { if (isHistory) fetch_json("wagroup_data").then(setHistoryOptions); }, [isHistory]);
  useEffect(() => { if (selectedStateName?.label) setForm(p => ({ ...p, city: "" })); }, [selectedStateName]);
  const addQuery = () => {
    const kw = form.keywords?.trim(), city = form.city?.trim();
    if (!kw || !city) { openSnackBar(); handleSnackMessage("Please type keyword and city.", "danger", "text-white"); return; }
    const limit = isActivated ? queryLimitAmount : 5;
    if (queries.length >= limit) { openSnackBar(); handleSnackMessage(`Max ${limit} queries.`, "danger", "text-white"); return; }
    setQueries(p => [...p, { keyword: kw, city }]);
    setForm({ keywords: "", city: "" }); handleIndiaStateCity("");
  };
  const stop = () => { stopRef.current = true; cancelRef.current?.abort("Stopped"); cancelRef.current = (() => { const c = new AbortController(); c.cancel = (m) => c.abort(m); c.token = c.signal; return c; })(); setIsScraping(false); setIsToolRunning(false); openSnackBar(); handleSnackMessage("Process stopped!", "danger", "text-white"); };
  const start = async () => {
    if (!queries.length) { openSnackBar(); handleSnackMessage("Please add queries.", "danger", "text-white"); return; }
    setIsScraping(true); setIsToolRunning(true); stopRef.current = false; cancelRef.current = (() => { const c = new AbortController(); c.cancel = (m) => c.abort(m); c.token = c.signal; return c; })(); setData([]); setStats(DEF);
    if (!await fetchWhoAm()) { setIsScraping(false); setIsToolRunning(false); return; }
    await openBrowser();
    let all = [];
    for (const [i, q] of queries.entries()) {
      if (stopRef.current) break;
      const label = `${q.keyword} ${q.city}`;
      setProgress({ index: i + 1, query: label });
      await waitForInternetConnection();
      try {
        const res = await axios.post("/api/whatsapp_group_scraper", { keyword: q.keyword, city: q.city }, { signal: cancelRef.current.signal });
        const raw = res.data || [];
        all = [...all, ...raw]; setData([...all]); setStats([{ ...DEF[0], text: all.length }]);
        await save_locally(raw, label, "wagroup_data");
      } catch (e) { if (!(e?.name === "AbortError" || e?.code === "ERR_CANCELED")) console.log(e); }
    }
    if (all.length) openSuccessPop(); else { openSnackBar(); handleSnackMessage("No WhatsApp groups found!", "danger", "text-white"); }
    setIsScraping(false); setIsToolRunning(false); setProgress({ index: 0, query: "" });
  };
  const columns = [
    { field:"title", headerName:"Group Name", width:280 },
    { field:"url", headerName:"WhatsApp Link", width:350, renderCell:({row}) => row.url !== "N/A" ? <Link href={row.url} target="_blank" className="text-green-500 hover:underline text-xs flex items-center gap-1"><i className="ri-whatsapp-line" /> Join Group</Link> : <span className="text-xs">N/A</span> },
    { field:"query", headerName:"Searched Query", width:280 },
  ];
  return (
    <div>
      <PageHeader currentpage="WhatsApp Group Scraper" activepage="Lead Generation" mainpage="WhatsApp Group Scraper" />
      <div className="grid grid-cols-12 gap-x-5 mt-4">
        {stats.map(s => <StatsCard key={s.id} icon={s.icon} label={s.class} value={s.text} />)}
        <AdBanner />
        <div className="col-span-12"><div className="box">
          <ToolHeader heading="Find WhatsApp Group Links" url={yt_links?.whatsapp || "dQw4w9WgXcQ"} title="WhatsApp Group Scraper." historyRequired />
          <div className="box-body grid grid-cols-12 sm:gap-5 items-end">
            <div className="col-span-12 xl:col-span-6 my-2 sm:my-0"><label className="ti-form-select-label">Group Topic / Keyword</label><input type="text" name="keywords" value={form.keywords} onChange={e => setForm(p => ({ ...p, keywords: e.target.value }))} className="py-2 px-3 ti-form-input" placeholder="Eg. Real Estate, Business, Education" /></div>
            <div className="col-span-12 xl:col-span-6 my-2 sm:my-0"><StateSelector /></div>
            <div className="col-span-12 xl:col-span-6 my-2 sm:my-0"><label className="ti-form-select-label">City Name</label>{selectedStateName?.value ? <CitySelector setFormData={setForm} /> : <input type="text" name="city" value={form.city} onChange={e => setForm(p => ({ ...p, city: e.target.value }))} className="py-2 px-3 ti-form-input" placeholder="Eg. Delhi, Mumbai, Kolkata" />}</div>
            <QueryBox queries={queries} onRemove={i => setQueries(p => p.filter((_, idx) => idx !== i))} onClearAll={() => setQueries([])} disabled={isScraping} />
            <div className="col-span-12 flex flex-wrap gap-2 items-center mt-2">
              <button type="button" onClick={addQuery} className={`ti-btn ti-btn-outline !border-indigo-500 text-indigo-500 ${form.city ? "bg-indigo-500 text-white" : "hover:text-white hover:bg-indigo-500"} hover:!border-indigo-500`}>Add</button>
              {isScraping && <button type="button" onClick={stop} className="ti-btn ti-btn-outline !border-indigo-500 bg-indigo-500 text-white flex items-center gap-2"><div className="ti-spinner w-4 h-4" role="status" /> Stop</button>}
              {!isScraping && <button type="button" onClick={start} className={`ti-btn ti-btn-outline !border-indigo-500 text-indigo-500 ${queries.length ? "text-white bg-indigo-500" : "hover:text-white hover:bg-indigo-500"} hover:!border-indigo-500`}>Start</button>}
              {isScraping && progress.index > 0 && <p className="py-1 px-2 bg-green-50 border border-green-500 rounded-sm text-green-500 text-sm flex items-center gap-1"><span className="relative flex h-3 w-3"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" /><span className="relative inline-flex rounded-full h-3 w-3 bg-green-500" /></span>Processing — <b>{progress.index} {progress.query}...</b></p>}
            </div>
          </div>
        </div></div>
      </div>
      <div className="grid grid-cols-12 mt-4"><div className="col-span-12"><div className="box orders-table">
        <div className="box-header"><div className="flex flex-wrap gap-2 justify-between items-center">
          <h5 className="box-title my-auto">{isScraping && !data.length ? <span className="flex items-center gap-2"><div className="ti-spinner w-5 h-5 text-primary" role="status" /> Processing...</span> : <span>Groups Found <b className="text-green-500">{data.length}</b></span>}</h5>
          {data.length > 0 && <button onClick={() => downloadCSV(data, "whatsapp-groups", HEADERS)} className="ti-btn bg-green-600 text-white hover:bg-green-700 flex items-center gap-1 text-sm"><i className="ri-download-2-fill" /> Download Groups</button>}
        </div></div>
        {data.length > 0 ? <DataTable columns={columns} data={data} clearData={() => { setData([]); setStats(DEF); }} progressStatus={{ isScraping }} /> : <div className="box-body"><p className="text-center text-gray-400 py-8">No groups found. Add queries and click Start.</p></div>}
      </div></div></div>
      <SuccessModal /><LimitErrorModal />
    </div>
  );
}

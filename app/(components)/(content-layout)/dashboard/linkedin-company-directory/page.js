"use client";
export const dynamic = "force-dynamic";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { SE } from "@/shared/context/AppContext";
import { PageHeader, ToolHeader, ActionButtons, AdBanner, WhatsAppFinderBtn } from "@/shared/components/ui/index";
import { SuccessModal, DownloadModal, FollowUpModal, AssignLeadsModal, HistoryModal, LimitErrorModal } from "@/shared/components/modals/index";
import StatsCard from "@/shared/components/ui/StatsCard";
import QueryBox from "@/shared/components/ui/QueryBox";
import DataTable from "@/shared/components/ui/DataTable";
import { GENERIC_HEADERS } from "@/shared/data/csvHeaders";
import axios from "@/shared/lib/axios";

const DEF = [
  { id:1, icon:"ri-clipboard-line", title:"records", class:"Total Records", text:0 },
  { id:2, icon:"ri-global-line", title:"website", class:"Total Website", text:0 },
  { id:3, icon:"ri-mail-line", title:"email", class:"Total Email", text:0 },
  { id:4, icon:"ri-phone-line", title:"phone", class:"Total Phone", text:0 },
];

export default function LinkedInCompanyDirectory() {
  const { isActivated, localUser, openSuccessPop, openSnackBar, handleSnackMessage, waitForInternetConnection, save_locally, saveData, fetchWhoAm, openBrowser, setIsToolRunning, queryLimitAmount, chunkArray, yt_links, isHistory, fetchLocalReminders, followUpRowData, assigning, fetch_json } = SE();
  const cancelRef = useRef(null);
  const stopRef = useRef(false);
  useEffect(() => { cancelRef.current = (() => { const c = new AbortController(); c.cancel = (m) => c.abort(m); c.token = c.signal; return c; })(); fetchLocalReminders("linkedin_scraper"); return () => cancelRef.current?.abort?.("unmount"); }, []);
  const [stats, setStats] = useState(DEF);
  const [data, setData] = useState([]);
  const [queries, setQueries] = useState([]);
  const [form, setForm] = useState({ keyword: "", country: "India" });
  const [isScraping, setIsScraping] = useState(false);
  const [isFindingWA, setIsFindingWA] = useState(false);
  const [waFound, setWaFound] = useState(0);
  const [progress, setProgress] = useState({ index: 0, query: "" });
  const [showDownload, setShowDownload] = useState(false);
  const [historyOptions, setHistoryOptions] = useState([]);
  useEffect(() => { if (isHistory) fetch_json("linkedin_data").then(setHistoryOptions); }, [isHistory]);
  const updStats = d => setStats([{ ...DEF[0], text: d.length }, { ...DEF[1], text: d.filter(r => r.website !== "N/A").length }, { ...DEF[2], text: d.filter(r => r.email !== "N/A").length }, { ...DEF[3], text: d.filter(r => r.phone !== "N/A").length }]);
  const addQuery = () => {
    const kw = form.keyword?.trim();
    if (!kw) { openSnackBar(); handleSnackMessage("Please type a keyword.", "danger", "text-white"); return; }
    const limit = isActivated ? queryLimitAmount : 5;
    if (queries.length >= limit) { openSnackBar(); handleSnackMessage(`Max ${limit} queries.`, "danger", "text-white"); return; }
    setQueries(p => [...p, { keyword: kw, country: form.country }]);
    setForm(p => ({ ...p, keyword: "" }));
  };
  const stop = () => { stopRef.current = true; cancelRef.current?.abort("Stopped"); cancelRef.current = (() => { const c = new AbortController(); c.cancel = (m) => c.abort(m); c.token = c.signal; return c; })(); setIsScraping(false); setIsFindingWA(false); setIsToolRunning(false); openSnackBar(); handleSnackMessage("Process stopped!", "danger", "text-white"); };
  const start = async () => {
    if (!queries.length) { openSnackBar(); handleSnackMessage("Please add queries.", "danger", "text-white"); return; }
    setIsScraping(true); setIsToolRunning(true); stopRef.current = false; cancelRef.current = (() => { const c = new AbortController(); c.cancel = (m) => c.abort(m); c.token = c.signal; return c; })(); setData([]); setStats(DEF); setWaFound(0);
    if (!await fetchWhoAm()) { setIsScraping(false); setIsToolRunning(false); return; }
    const browser = await openBrowser();
    if (!browser?.message) { openSnackBar(); handleSnackMessage("Failed to open browser!", "danger", "text-white"); setIsScraping(false); setIsToolRunning(false); return; }
    let all = [];
    for (const [i, q] of queries.entries()) {
      if (stopRef.current) break;
      const label = `${q.keyword} ${q.country}`;
      setProgress({ index: i + 1, query: label });
      await waitForInternetConnection();
      try {
        const res = await axios.post("/api/google_off_scraper", { query: `${q.keyword} company linkedin ${q.country}`, type: "linkedin_company", country: q.country }, { signal: cancelRef.current.signal });
        const raw = Array.isArray(res.data) ? res.data : [];
        const rows = raw.map(r => ({ title: r.profile_name || r.company || "N/A", website: r.website || "N/A", email: r.emails?.[0] || "N/A", phone: r.phones?.[0] || "N/A", address: r.address || r.locationElement || "N/A", category: r.category || "N/A", followers: r.followers || "N/A", description: r.description || "N/A", whatsapp: "N/A", keyword: q.keyword, city: q.country }));
        all = [...all, ...rows]; setData([...all]); updStats(all);
        await save_locally(rows, label, "linkedin_data");
        if (!isActivated && all.length >= 20) { stop(); break; }
      } catch (e) { if (!(e?.name === "AbortError" || e?.code === "ERR_CANCELED")) console.log(e); }
    }
    if (all.length) { openSuccessPop(); saveData(all, "linkedin_data"); } else { openSnackBar(); handleSnackMessage("No data found!", "danger", "text-white"); }
    setIsScraping(false); setIsToolRunning(false); setProgress({ index: 0, query: "" });
  };
  const checkWhatsapp = async () => {
    const noWA = data.filter(r => r.phone !== "N/A" && r.whatsapp === "N/A");
    if (!noWA.length) { openSnackBar(); handleSnackMessage("No phone numbers!", "danger", "text-white"); return; }
    setIsFindingWA(true); cancelRef.current = (() => { const c = new AbortController(); c.cancel = (m) => c.abort(m); c.token = c.signal; return c; })();
    const chunks = chunkArray([...new Set(noWA.map(r => r.phone))], 500);
    let found = 0;
    for (const chunk of chunks) {
      if (stopRef.current) break;
      try { const res = await axios.post("/api/check_whatsapp_api", { numbers: chunk, countryCode: localUser?.countryCode }, { signal: cancelRef.current.signal }); const wa = res.data.whatsapp_numbers || []; found += wa.length; setWaFound(found); setData(p => p.map(r => wa.includes(r.phone) ? { ...r, whatsapp: r.phone } : r)); } catch (_) {}
    }
    setIsFindingWA(false); openSnackBar(); handleSnackMessage(found ? `${found} WhatsApp users found!` : "No WhatsApp users found.", found ? "white" : "danger", found ? "text-success" : "text-white");
  };
  const columns = [
    { field:"actions", headerName:"Actions", width:180, renderCell:p => <ActionButtons phone={p.row.phone} email={p.row.email} followUp dataRow={p.row} /> },
    { field:"website", headerName:"LinkedIn/Website", width:200, renderCell:({row}) => row.website !== "N/A" ? <Link href={row.website} target="_blank" className="text-blue-500 hover:underline text-xs">Visit</Link> : <span className="text-xs">N/A</span> },
    { field:"title", headerName:"Company Name", width:280 },
    { field:"phone", headerName:"Phone", width:180, renderCell:({row}) => <span className={`text-xs ${row.whatsapp !== "N/A" ? "font-bold text-green-500" : ""}`}>{row.phone !== "N/A" ? `+${localUser?.countryCode} ${row.phone}` : "N/A"}</span> },
    { field:"email", headerName:"Email", width:220 },
    { field:"category", headerName:"Industry", width:200 },
    { field:"followers", headerName:"Followers", width:150 },
    { field:"address", headerName:"Location", width:250 },
    { field:"description", headerName:"About", width:300 },
    { field:"keyword", headerName:"Keyword", width:180 },
  ];
  return (
    <div>
      <PageHeader currentpage="LinkedIn Company Directory" activepage="Lead Generation" mainpage="LinkedIn Company Directory" />
      <div className="grid grid-cols-12 gap-x-5 mt-4">
        {stats.map(s => <StatsCard key={s.id} icon={s.icon} label={s.class} value={s.text} />)}
        <AdBanner />
        <div className="col-span-12"><div className="box">
          <ToolHeader heading="Initial steps" url={yt_links?.google || "dQw4w9WgXcQ"} title="LinkedIn Company Directory." historyRequired />
          <div className="box-body grid grid-cols-12 sm:gap-5 items-end">
            <div className="col-span-12 xl:col-span-6 my-2 sm:my-0">
              <label className="ti-form-select-label">Industry / Keyword</label>
              <input type="text" value={form.keyword} onChange={e => setForm(p => ({ ...p, keyword: e.target.value }))} className="py-2 px-3 ti-form-input" placeholder="Eg. IT Companies, Pharma, Manufacturing" />
            </div>
            <div className="col-span-12 xl:col-span-6 my-2 sm:my-0">
              <label className="ti-form-select-label">Country</label>
              <input type="text" value={form.country} onChange={e => setForm(p => ({ ...p, country: e.target.value }))} className="py-2 px-3 ti-form-input" placeholder="Eg. India, USA, UK" />
            </div>
            <QueryBox queries={queries} onRemove={i => setQueries(p => p.filter((_, idx) => idx !== i))} onClearAll={() => setQueries([])} disabled={isScraping} />
            <div className="col-span-12 flex flex-wrap gap-2 items-center mt-2">
              <button type="button" onClick={addQuery} className={`ti-btn ti-btn-outline !border-indigo-500 text-indigo-500 ${form.keyword ? "bg-indigo-500 text-white" : "hover:text-white hover:bg-indigo-500"} hover:!border-indigo-500`}>Add</button>
              {isScraping && <button type="button" onClick={stop} className="ti-btn ti-btn-outline !border-indigo-500 bg-indigo-500 text-white flex items-center gap-2"><div className="ti-spinner w-4 h-4" role="status" /> Stop</button>}
              {!isScraping && <button type="button" onClick={start} className={`ti-btn ti-btn-outline !border-indigo-500 text-indigo-500 ${queries.length ? "text-white bg-indigo-500" : "hover:text-white hover:bg-indigo-500"} hover:!border-indigo-500`}>Start</button>}
              {isScraping && progress.index > 0 && <p className="py-1 px-2 bg-green-50 border border-green-500 rounded-sm text-green-500 text-sm flex items-center gap-1"><span className="relative flex h-3 w-3"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" /><span className="relative inline-flex rounded-full h-3 w-3 bg-green-500" /></span>Processing — <b>{progress.index} {progress.query}...</b></p>}
            </div>
          </div>
        </div></div>
      </div>
      <div className="grid grid-cols-12 mt-4"><div className="col-span-12"><div className="box orders-table">
        <div className="box-header"><div className="flex flex-wrap gap-2 justify-between items-center">
          <h5 className="box-title my-auto">{isScraping && !data.length ? <span className="flex items-center gap-2"><div className="ti-spinner w-5 h-5 text-primary" role="status" /> Processing...</span> : <span>Records <b className="text-indigo-500">{data.length}</b></span>}</h5>
          {data.length > 0 && <div className="flex items-center flex-wrap gap-2"><WhatsAppFinderBtn isScraping={isScraping} totalFound={waFound} isFinding={isFindingWA} stopScraping={stop} checkWhatsapp={checkWhatsapp} /><button onClick={() => setShowDownload(true)} className="ti-btn ti-btn-outline !border-indigo-500 bg-indigo-500 text-white hover:bg-indigo-600 flex items-center gap-1 text-sm"><i className="ri-download-2-fill" /> Download</button></div>}
        </div></div>
        {data.length > 0 ? <DataTable columns={columns} data={data} clearData={() => { setData([]); setStats(DEF); }} progressStatus={{ isScraping }} /> : <div className="box-body"><p className="text-center text-gray-400 py-8">No data to display. Add queries and click Start.</p></div>}
      </div></div></div>
      <SuccessModal /><LimitErrorModal />
      <DownloadModal csvHeaders={GENERIC_HEADERS} data={data} fileName="linkedin-company-directory" isModal={showDownload} closeModel={() => setShowDownload(false)} />
      <HistoryModal folderName="linkedin_data" toolName="LinkedIn Company Directory" value="" options={historyOptions} handleChange={() => {}} updateToolTempData={() => {}} />
      {followUpRowData?.title && <FollowUpModal folderName="linkedin_scraper" />}
      {assigning && <AssignLeadsModal data={data} fileName="linkedin-company-directory" />}
    </div>
  );
}

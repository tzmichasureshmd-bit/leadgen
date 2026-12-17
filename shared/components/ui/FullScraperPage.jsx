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
import { StateSelector, CitySelector } from "@/shared/components/layout/IndiaStateCityComp";
import { GENERIC_HEADERS } from "@/shared/data/csvHeaders";
import axios from "@/shared/lib/axios";

const DEF = [
  { id:1, icon:"ri-clipboard-line", title:"records", class:"Total Records", text:0 },
  { id:2, icon:"ri-global-line", title:"website", class:"Total Website", text:0 },
  { id:3, icon:"ri-mail-line", title:"email", class:"Total Email", text:0 },
  { id:4, icon:"ri-phone-line", title:"phone", class:"Total Phone", text:0 },
];

export default function FullScraperPage({
  title, img, apiEndpoint, detailApi, folder, csvHeaders = GENERIC_HEADERS,
  fileName, ytLink = "dQw4w9WgXcQ", extraColumns = [], showUrlMode = false,
  keywordPlaceholder = "Eg. Schools, Manufacturer, Architecture",
  transformRow,
}) {
  const { isActivated, localUser, openSuccessPop, openSnackBar, handleSnackMessage, waitForInternetConnection, save_locally, saveData, fetchWhoAm, openBrowser, setIsToolRunning, queryLimitAmount, chunkArray, extractNumbersFromText, selectedStateName, handleIndiaStateCity, yt_links, isHistory, fetchLocalReminders, followUpRowData, assigning, fetch_json } = SE();
  const cancelRef = useRef(null);
  const stopRef = useRef(false);
  useEffect(() => { cancelRef.current = (() => { const c = new AbortController(); c.cancel = (m) => c.abort(m); c.token = c.signal; return c; })(); fetchLocalReminders(folder); return () => cancelRef.current?.abort?.("unmount"); }, []);
  const [stats, setStats] = useState(DEF);
  const [data, setData] = useState([]);
  const [queries, setQueries] = useState([]);
  const [form, setForm] = useState({ keywords: "", city: "" });
  const [urlMode, setUrlMode] = useState(false);
  const [urlText, setUrlText] = useState("");
  const [isScraping, setIsScraping] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);
  const [isFindingWA, setIsFindingWA] = useState(false);
  const [waFound, setWaFound] = useState(0);
  const [progress, setProgress] = useState({ index: 0, query: "" });
  const [showDownload, setShowDownload] = useState(false);
  const [historyOptions, setHistoryOptions] = useState([]);
  useEffect(() => { if (isHistory) fetch_json(folder).then(setHistoryOptions); }, [isHistory]);
  useEffect(() => { if (selectedStateName?.label) setForm(p => ({ ...p, city: "" })); }, [selectedStateName]);
  const updStats = d => setStats([{ ...DEF[0], text: d.length }, { ...DEF[1], text: d.filter(r => r.website !== "N/A").length }, { ...DEF[2], text: d.filter(r => r.email !== "N/A").length }, { ...DEF[3], text: d.filter(r => r.phone !== "N/A").length }]);
  const defaultTransform = (r, q) => ({
    title: r.title || "N/A", company: r.company || r.name || "N/A",
    phone: extractNumbersFromText([r.phone])[0] || "N/A",
    email: r.email || "N/A", website: r.website || r.company_site || "N/A",
    address: r.address || "N/A", whatsapp: "N/A",
    keyword: typeof q === "object" ? q.keyword : q,
    city: typeof q === "object" ? q.city : "N/A",
  });
  const addQuery = () => {
    const kw = form.keywords?.trim(), city = form.city?.trim();
    if (!kw || !city) { openSnackBar(); handleSnackMessage("Please type keyword and city.", "danger", "text-white"); return; }
    const limit = isActivated ? queryLimitAmount : 5;
    if (queries.length >= limit) { openSnackBar(); handleSnackMessage(`Max ${limit} queries.`, "danger", "text-white"); return; }
    const cities = city.includes(",") ? city.split(",").map(c => c.trim()) : [city];
    const kws = kw.includes(",") ? kw.split(",").map(k => k.trim()) : [kw];
    setQueries(p => [...p, ...kws.flatMap(k => cities.map(c => ({ keyword: k, city: c }))).slice(0, limit - p.length)]);
    setForm({ keywords: "", city: "" }); handleIndiaStateCity("");
  };
  const stop = () => { stopRef.current = true; cancelRef.current?.abort("Stopped"); cancelRef.current = (() => { const c = new AbortController(); c.cancel = (m) => c.abort(m); c.token = c.signal; return c; })(); setIsScraping(false); setIsExtracting(false); setIsFindingWA(false); setIsToolRunning(false); openSnackBar(); handleSnackMessage("Process stopped!", "danger", "text-white"); };
  const start = async () => {
    const hasInput = urlMode ? urlText.trim() : queries.length > 0;
    if (!hasInput) { openSnackBar(); handleSnackMessage("Please add queries.", "danger", "text-white"); return; }
    setIsScraping(true); setIsToolRunning(true); stopRef.current = false; cancelRef.current = (() => { const c = new AbortController(); c.cancel = (m) => c.abort(m); c.token = c.signal; return c; })(); setData([]); setStats(DEF); setWaFound(0);
    if (!await fetchWhoAm()) { setIsScraping(false); setIsToolRunning(false); return; }
    const browser = await openBrowser();
    if (!browser?.message) { openSnackBar(); handleSnackMessage("Failed to open browser!", "danger", "text-white"); setIsScraping(false); setIsToolRunning(false); return; }
    let all = [];
    const items = urlMode ? urlText.split(",").map(u => u.trim()).filter(Boolean) : queries;
    for (const [i, q] of items.entries()) {
      if (stopRef.current) break;
      const label = urlMode ? q : `${q.keyword} in ${q.city}`;
      setProgress({ index: i + 1, query: label });
      await waitForInternetConnection();
      try {
        const payload = urlMode ? { url: q, validate: !!isActivated } : { keyword: q.keyword, city: q.city, validate: !!isActivated };
        const res = await axios.post(apiEndpoint, payload, { signal: cancelRef.current.signal });
        const raw = res.data || [];
        const rows = raw.map(r => (transformRow || defaultTransform)(r, q));
        all = [...all, ...rows]; setData([...all]); updStats(all);
        await save_locally(rows, label, folder);
        if (rows.filter(r => r.phone !== "N/A").length) saveData(rows, folder);
        if (!isActivated && all.length >= 20) { stop(); break; }
      } catch (e) { if (!(e?.name === "AbortError" || e?.code === "ERR_CANCELED")) console.log(e); }
    }
    if (all.length) openSuccessPop(); else { openSnackBar(); handleSnackMessage("No data found!", "danger", "text-white"); }
    setIsScraping(false); setIsToolRunning(false); setProgress({ index: 0, query: "" });
  };
  const deepExtract = async () => {
    if (!detailApi) return;
    const noData = data.filter(r => r.phone === "N/A" || r.email === "N/A");
    if (!noData.length) return;
    setIsExtracting(true); cancelRef.current = (() => { const c = new AbortController(); c.cancel = (m) => c.abort(m); c.token = c.signal; return c; })();
    for (const row of noData) {
      if (stopRef.current) break;
      try {
        const res = await axios.post(detailApi, { url: row.website || row.productUrl }, { signal: cancelRef.current.signal });
        if (res.data) setData(p => p.map(r => (r.website === row.website || r.productUrl === row.productUrl) ? { ...r, phone: extractNumbersFromText([res.data.phone])[0] || r.phone, email: res.data.email || r.email, gst: res.data.gst || r.gst } : r));
      } catch (_) {}
    }
    setIsExtracting(false); openSuccessPop();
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
  const baseColumns = [
    { field:"actions", headerName:"Actions", width:220, renderCell:p => <ActionButtons phone={p.row.phone} email={p.row.email} followUp dataRow={p.row} /> },
    { field:"website", headerName:"Website", width:150, renderCell:({row}) => row.website !== "N/A" ? <Link href={row.website} target="_blank" className="text-blue-500 hover:underline text-xs">Visit</Link> : <span className="text-xs">N/A</span> },
    { field:"company", headerName:"Company", width:280 },
    { field:"phone", headerName:"Phone", width:200, renderCell:({row}) => <span className={`text-xs ${row.whatsapp !== "N/A" ? "font-bold text-green-500" : ""}`}>{row.phone !== "N/A" ? `+${localUser?.countryCode} ${row.phone}` : "N/A"}{row.whatsapp !== "N/A" && <i className="ri-whatsapp-line ml-1" />}</span> },
    { field:"email", headerName:"Email", width:220 },
    { field:"title", headerName:"Title", width:280 },
    ...extraColumns,
    { field:"address", headerName:"Address", width:280 },
    { field:"keyword", headerName:"Keyword", width:180, renderCell:({row}) => <span className="capitalize text-xs">{row.keyword}</span> },
    { field:"city", headerName:"City", width:150, renderCell:({row}) => <span className="capitalize text-xs">{row.city}</span> },
  ];
  return (
    <div>
      <PageHeader currentpage={title} activepage="Lead Generation" mainpage={title} img={img} />
      <div className="grid grid-cols-12 gap-x-5 mt-4">
        {stats.map(s => <StatsCard key={s.id} icon={s.icon} label={s.class} value={s.text} />)}
        <AdBanner />
        <div className="col-span-12"><div className="box">
          <ToolHeader heading="Initial steps" url={ytLink} title={`${title}.`} historyRequired />
          <div className="box-body grid grid-cols-12 sm:gap-5 items-end">
            <div className="col-span-12 xl:col-span-6 my-2 sm:my-0"><label className="ti-form-select-label">Keyword Category</label><input type="text" name="keywords" value={form.keywords} onChange={e => setForm(p => ({ ...p, keywords: e.target.value }))} className="capitalize py-2 px-3 ti-form-input" placeholder={keywordPlaceholder} disabled={urlMode} /></div>
            <div className="col-span-12 xl:col-span-6 my-2 sm:my-0"><StateSelector /></div>
            <div className="col-span-12 xl:col-span-6 my-2 sm:my-0"><label className="ti-form-select-label">City Name</label>{selectedStateName?.value ? <CitySelector setFormData={setForm} /> : <input type="text" name="city" value={form.city} onChange={e => setForm(p => ({ ...p, city: e.target.value }))} className="capitalize py-2 px-3 ti-form-input" placeholder="Eg. Delhi, Mumbai, Kolkata" disabled={urlMode} />}</div>
            {showUrlMode && (
              <div className="col-span-12 my-2">
                <div className="flex justify-between items-center mb-1">
                  <span className="ti-form-select-label mb-0">Total {urlMode ? "URLs" : "Queries"} <b>{urlMode ? urlText.split(",").filter(Boolean).length : queries.length}</b></span>
                  <button onClick={() => setUrlMode(p => !p)} className="text-blue-500 hover:underline text-sm">{urlMode ? "Switch to Keywords" : "Switch to URLs"}</button>
                </div>
                {urlMode && <textarea className="w-full text-sm border rounded-sm p-2 h-20 resize-y" value={urlText} onChange={e => setUrlText(e.target.value)} placeholder="Paste URLs separated by commas..." />}
              </div>
            )}
            {!urlMode && <QueryBox queries={queries} onRemove={i => setQueries(p => p.filter((_, idx) => idx !== i))} onClearAll={() => setQueries([])} disabled={isScraping} />}
            <div className="col-span-12 flex flex-wrap gap-2 items-center mt-2">
              {!urlMode && <button type="button" onClick={addQuery} className={`ti-btn ti-btn-outline !border-indigo-500 text-indigo-500 ${form.city ? "bg-indigo-500 text-white" : "hover:text-white hover:bg-indigo-500"} hover:!border-indigo-500`}>Add</button>}
              {(isScraping || isExtracting) && <button type="button" onClick={stop} className="ti-btn ti-btn-outline !border-indigo-500 bg-indigo-500 text-white flex items-center gap-2"><div className="ti-spinner w-4 h-4" role="status" /> Stop</button>}
              {!isScraping && !isExtracting && <button type="button" onClick={start} className={`ti-btn ti-btn-outline !border-indigo-500 text-indigo-500 ${(queries.length || urlMode) ? "text-white bg-indigo-500" : "hover:text-white hover:bg-indigo-500"} hover:!border-indigo-500`}>Start</button>}
              {detailApi && data.length > 0 && !isScraping && !isExtracting && <button type="button" onClick={deepExtract} className="ti-btn ti-btn-outline !border-indigo-500 text-white bg-indigo-500 animate-pulse hover:bg-indigo-600 hover:!border-indigo-500">Deep Extractor</button>}
              {isScraping && progress.index > 0 && <p className="py-1 px-2 bg-green-50 border border-green-500 rounded-sm text-green-500 text-sm flex items-center gap-1"><span className="relative flex h-3 w-3"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" /><span className="relative inline-flex rounded-full h-3 w-3 bg-green-500" /></span>Processing — <b>{progress.index} {progress.query}...</b></p>}
            </div>
          </div>
        </div></div>
      </div>
      <div className="grid grid-cols-12 mt-4"><div className="col-span-12"><div className="box orders-table">
        <div className="box-header"><div className="flex flex-wrap gap-2 justify-between items-center">
          <h5 className="box-title my-auto">{(isScraping || isExtracting) && !data.length ? <span className="flex items-center gap-2"><div className="ti-spinner w-5 h-5 text-primary" role="status" /> Processing...</span> : <span>Records <b className="text-indigo-500">{data.length}</b></span>}</h5>
          {data.length > 0 && <div className="flex items-center flex-wrap gap-2"><WhatsAppFinderBtn isScraping={isScraping || isExtracting} totalFound={waFound} isFinding={isFindingWA} stopScraping={stop} checkWhatsapp={checkWhatsapp} /><button onClick={() => setShowDownload(true)} className="ti-btn ti-btn-outline !border-indigo-500 bg-indigo-500 text-white hover:bg-indigo-600 flex items-center gap-1 text-sm"><i className="ri-download-2-fill" /> Download</button></div>}
        </div></div>
        {data.length > 0 ? <DataTable columns={baseColumns} data={data} clearData={() => { setData([]); setStats(DEF); }} progressStatus={{ isScraping, isExtracting }} /> : <div className="box-body"><p className="text-center text-gray-400 py-8">No data to display. Add queries and click Start.</p></div>}
      </div></div></div>
      <SuccessModal /><LimitErrorModal />
      <DownloadModal csvHeaders={csvHeaders} data={data} fileName={fileName} isModal={showDownload} closeModel={() => setShowDownload(false)} />
      <HistoryModal folderName={folder} toolName={title} value="" options={historyOptions} handleChange={() => {}} updateToolTempData={() => {}} />
      {followUpRowData?.title && <FollowUpModal folderName={folder} />}
      {assigning && <AssignLeadsModal data={data} fileName={fileName} />}
    </div>
  );
}

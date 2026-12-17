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

export default function GenericScraperPage({
  title, activepage="Lead Generation", img, apiEndpoint, folder,
  csvHeaders=GENERIC_HEADERS, fileName, ytLink="dQw4w9WgXcQ",
  extraColumns=[], keywordLabel="Keyword Category", cityLabel="City Name",
  transformData, showUrlMode=false,
}) {
  const {
    isActivated, localUser, openSuccessPop, openSnackBar, handleSnackMessage,
    waitForInternetConnection, save_locally, saveData, fetchWhoAm, openBrowser,
    setIsToolRunning, queryLimitAmount, chunkArray, selectedStateName,
    handleIndiaStateCity, followUpRowData, assigning, isHistory, fetch_json,
  } = SE();

  const cancelRef = useRef(null);
  const stopRef = useRef(false);

  useEffect(() => {
    cancelRef.current = new AbortController();
    return () => cancelRef.current?.abort?.("unmount");
  }, []);

  const [stats, setStats] = useState(DEF);
  const [data, setData] = useState([]);
  const [queries, setQueries] = useState([]);
  const [form, setForm] = useState({ keywords: "", city: "" });
  const [isScraping, setIsScraping] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);
  const [isFindingWA, setIsFindingWA] = useState(false);
  const [waFound, setWaFound] = useState(0);
  const [progress, setProgress] = useState({ index: 0, query: "" });
  const [showDownload, setShowDownload] = useState(false);
  const [historyOptions, setHistoryOptions] = useState([]);
  const [urlMode, setUrlMode] = useState(false);
  const [urlText, setUrlText] = useState("");

  useEffect(() => { if (isHistory) fetch_json(folder).then(setHistoryOptions); }, [isHistory]);
  useEffect(() => { if (selectedStateName?.label) setForm(p => ({ ...p, city: "" })); }, [selectedStateName]);

  const updStats = d => setStats([
    { ...DEF[0], text: d.length },
    { ...DEF[1], text: d.filter(r => r.website !== "N/A").length },
    { ...DEF[2], text: d.filter(r => r.email !== "N/A").length },
    { ...DEF[3], text: d.filter(r => r.phone !== "N/A").length },
  ]);

  const addQuery = () => {
    const kw = form.keywords?.trim(), city = form.city?.trim();
    if (!kw || !city) { openSnackBar(); handleSnackMessage("Please type keyword and city.", "danger", "text-white"); return; }
    const limit = isActivated ? queryLimitAmount : 5;
    if (queries.length >= limit) { openSnackBar(); handleSnackMessage(`Max ${limit} queries.`, "danger", "text-white"); return; }
    const cities = city.includes(",") ? city.split(",").map(c => c.trim()) : [city];
    const kws = kw.includes(",") ? kw.split(",").map(k => k.trim()) : [kw];
    const newQ = kws.flatMap(k => cities.map(c => ({ keyword: k, city: c })));
    setQueries(p => [...p, ...newQ.slice(0, limit - p.length)]);
    setForm({ keywords: "", city: "" }); handleIndiaStateCity("");
  };

  const stop = () => {
    stopRef.current = true;
    cancelRef.current?.abort("Stopped");
    cancelRef.current = new AbortController();
    setIsScraping(false); setIsExtracting(false); setIsFindingWA(false); setIsToolRunning(false);
    openSnackBar(); handleSnackMessage("Process stopped!", "danger", "text-white");
  };

  const start = async () => {
    const hasInput = urlMode ? urlText.trim() : queries.length > 0;
    if (!hasInput) { openSnackBar(); handleSnackMessage("Please add queries.", "danger", "text-white"); return; }
    setIsScraping(true); setIsToolRunning(true); stopRef.current = false;
    cancelRef.current = new AbortController();
    setData([]); setStats(DEF); setWaFound(0);
    if (!await fetchWhoAm()) { setIsScraping(false); setIsToolRunning(false); return; }
    await openBrowser();
    let all = [];
    const items = urlMode ? urlText.split(",").map(u => ({ url: u.trim() })) : queries;
    for (const [i, q] of items.entries()) {
      if (stopRef.current) break;
      const label = q.url || `${q.keyword} in ${q.city}`;
      setProgress({ index: i + 1, query: label });
      await waitForInternetConnection();
      try {
        const res = await axios.post(apiEndpoint, { ...q, isActivated, country: localUser?.country }, { signal: cancelRef.current.signal });
        const raw = res.data?.data || res.data || [];
        const rows = transformData ? transformData(raw, q) : raw;
        all = [...all, ...rows];
        setData([...all]); updStats(all);
        await save_locally(rows, label, folder);
        if (rows.filter(r => r.phone !== "N/A").length) saveData(rows, folder);
        if (!isActivated && all.length >= 20) { stop(); break; }
      } catch (e) { if (e?.name !== "AbortError" && e?.message !== "Stopped") console.log(e); }
    }
    if (all.length) openSuccessPop();
    else { openSnackBar(); handleSnackMessage("No data found!", "danger", "text-white"); }
    setIsScraping(false); setIsToolRunning(false); setProgress({ index: 0, query: "" });
  };

  const checkWhatsapp = async () => {
    const noWA = data.filter(r => r.phone !== "N/A" && r.whatsapp === "N/A");
    if (!noWA.length) { openSnackBar(); handleSnackMessage("No phone numbers!", "danger", "text-white"); return; }
    setIsFindingWA(true); cancelRef.current = new AbortController();
    const phones = [...new Set(noWA.map(r => r.phone))];
    const chunks = chunkArray(phones, 500);
    let found = 0;
    for (const chunk of chunks) {
      if (stopRef.current) break;
      try {
        const res = await axios.post("/api/check_whatsapp_api", { numbers: chunk, countryCode: localUser?.countryCode }, { signal: cancelRef.current.signal });
        const wa = res.data.whatsapp_numbers || [];
        found += wa.length; setWaFound(found);
        setData(p => p.map(r => wa.includes(r.phone) ? { ...r, whatsapp: r.phone } : r));
      } catch (_) {}
    }
    setIsFindingWA(false);
    openSnackBar(); handleSnackMessage(found ? `${found} WhatsApp users found!` : "No WhatsApp users found.", found ? "white" : "danger", found ? "text-success" : "text-white");
  };

  const cols = [
    { field:"actions", headerName:"Actions", width:220, renderCell:p => <ActionButtons phone={p.row.phone} email={p.row.email} followUp dataRow={p.row} /> },
    { field:"website", headerName:"Website", width:150, renderCell:({row}) => row.website !== "N/A" ? <Link href={row.website} target="_blank" className="text-blue-500 hover:underline text-xs">Visit</Link> : <span>N/A</span> },
    { field:"phone", headerName:"Phone", width:200, renderCell:({row}) => row.whatsapp !== "N/A" ? <span className="font-bold text-green-500 text-xs">+{localUser?.countryCode} {row.phone} <i className="ri-whatsapp-line" /></span> : <span className="text-xs">{row.phone !== "N/A" ? `+${localUser?.countryCode} ${row.phone}` : "N/A"}</span> },
    { field:"email", headerName:"Email", width:220 },
    ...extraColumns,
    { field:"address", headerName:"Address", width:280 },
    { field:"keyword", headerName:"Keyword", width:200, renderCell:({row}) => <span className="capitalize text-xs">{row.keyword}</span> },
    { field:"city", headerName:"City", width:150, renderCell:({row}) => <span className="capitalize text-xs">{row.city}</span> },
  ];

  return (
    <div>
      <PageHeader currentpage={title} activepage={activepage} mainpage={title} img={img} />
      <div className="grid grid-cols-12 gap-x-5 mt-4">
        {stats.map(s => <StatsCard key={s.id} icon={s.icon} label={s.class} value={s.text} />)}
        <AdBanner />
        <div className="col-span-12">
          <div className="box">
            <ToolHeader heading="Initial steps" url={ytLink} title={`${title}.`} historyRequired />
            <div className="box-body grid grid-cols-12 sm:gap-5 items-end">
              <div className="col-span-12 xl:col-span-6 my-2 sm:my-0">
                <label className="ti-form-select-label">{keywordLabel}</label>
                <input type="text" name="keywords" value={form.keywords} onChange={e => setForm(p => ({ ...p, keywords: e.target.value }))}
                  className="capitalize py-2 px-3 ti-form-input" placeholder="Eg. Schools, Manufacturer, Architecture" disabled={urlMode} />
              </div>
              <div className="col-span-12 xl:col-span-6 my-2 sm:my-0"><StateSelector /></div>
              <div className="col-span-12 xl:col-span-6 my-2 sm:my-0">
                <label className="ti-form-select-label">{cityLabel}</label>
                <div className="flex items-center gap-2 flex-1">
                  {selectedStateName?.value
                    ? <CitySelector setFormData={setForm} />
                    : <input type="text" name="city" value={form.city} onChange={e => setForm(p => ({ ...p, city: e.target.value }))}
                        className="capitalize py-2 px-3 ti-form-input w-full" placeholder="Eg. Delhi, Mumbai, Kolkata" disabled={urlMode} />
                  }
                </div>
              </div>
              {showUrlMode && (
                <div className="col-span-12 my-2">
                  <div className="flex justify-between items-center mb-1">
                    <span className="ti-form-select-label mb-0">Total {urlMode ? "URLs" : "Queries"} <b>{urlMode ? urlText.split(",").filter(Boolean).length : queries.length}</b></span>
                    <button onClick={() => setUrlMode(p => !p)} className="text-blue-500 hover:underline text-sm">
                      {urlMode ? "Switch to Keywords" : "Switch to URLs"}
                    </button>
                  </div>
                  {urlMode && <textarea className="w-full text-sm border rounded-sm p-2 h-20 resize-y" value={urlText} onChange={e => setUrlText(e.target.value)} placeholder="Paste URLs separated by commas..." />}
                </div>
              )}
              {!urlMode && <QueryBox queries={queries} onRemove={i => setQueries(p => p.filter((_, idx) => idx !== i))} onClearAll={() => setQueries([])} disabled={isScraping} />}
              <div className="col-span-12 flex flex-wrap gap-2 items-center mt-2">
                {!urlMode && (
                  <button type="button" onClick={addQuery}
                    className={`ti-btn ti-btn-outline !border-indigo-500 text-indigo-500 ${form.city ? "bg-indigo-500 text-white" : "hover:text-white hover:bg-indigo-500"} hover:!border-indigo-500`}>
                    Add
                  </button>
                )}
                {(isScraping || isExtracting) && (
                  <button type="button" onClick={stop} className="ti-btn ti-btn-outline !border-indigo-500 bg-indigo-500 text-white flex items-center gap-2">
                    <div className="ti-spinner w-4 h-4" role="status" /> Stop
                  </button>
                )}
                {!isScraping && !isExtracting && (
                  <button type="button" onClick={start}
                    className={`ti-btn ti-btn-outline !border-indigo-500 text-indigo-500 ${(queries.length || urlMode) ? "text-white bg-indigo-500" : "hover:text-white hover:bg-indigo-500"} hover:!border-indigo-500`}>
                    Start
                  </button>
                )}
                {isScraping && progress.index > 0 && (
                  <p className="py-1 px-2 bg-green-50 border border-green-500 rounded-sm text-green-500 text-sm flex items-center gap-1">
                    <span className="relative flex h-3 w-3"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" /><span className="relative inline-flex rounded-full h-3 w-3 bg-green-500" /></span>
                    Processing — <b>{progress.index} {progress.query}...</b>
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-12 mt-4">
        <div className="col-span-12">
          <div className="box orders-table">
            <div className="box-header">
              <div className="flex flex-wrap gap-2 justify-between items-center">
                <h5 className="box-title my-auto">
                  {isScraping && !data.length
                    ? <span className="flex items-center gap-2"><div className="ti-spinner w-5 h-5 text-primary" role="status" /> Processing...</span>
                    : <span>Records <b className="text-indigo-500">{data.length}</b></span>
                  }
                </h5>
                {data.length > 0 && (
                  <div className="flex items-center flex-wrap gap-2">
                    <WhatsAppFinderBtn isScraping={isScraping} totalFound={waFound} isFinding={isFindingWA} stopScraping={stop} checkWhatsapp={checkWhatsapp} />
                    <button onClick={() => setShowDownload(true)} className="ti-btn ti-btn-outline !border-indigo-500 bg-indigo-500 text-white hover:bg-indigo-600 flex items-center gap-1">
                      <i className="ri-download-2-fill" /> Download
                    </button>
                  </div>
                )}
              </div>
            </div>
            {data.length > 0
              ? <DataTable columns={cols} data={data} clearData={() => { setData([]); setStats(DEF); }} progressStatus={{ isScraping, isExtracting }} />
              : <div className="box-body"><p className="text-center text-gray-400 py-8">No data to display. Add queries and click Start.</p></div>
            }
          </div>
        </div>
      </div>
      <SuccessModal />
      <LimitErrorModal />
      <DownloadModal csvHeaders={csvHeaders} data={data} fileName={fileName} isModal={showDownload} closeModel={() => setShowDownload(false)} />
      <HistoryModal folderName={folder} toolName={title} value="" options={historyOptions} handleChange={() => {}} updateToolTempData={() => {}} />
      {followUpRowData?.title && <FollowUpModal folderName={folder} />}
      {assigning && <AssignLeadsModal data={data} fileName={fileName} />}
    </div>
  );
}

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
import { MAP_HEADERS } from "@/shared/data/csvHeaders";
import axios from "@/shared/lib/axios";

const DEF = [
  { id:1, icon:"ri-clipboard-line", title:"records", class:"Total Records", text:0 },
  { id:2, icon:"ri-global-line", title:"website", class:"Total Website", text:0 },
  { id:3, icon:"ri-mail-line", title:"email", class:"Total Email", text:0 },
  { id:4, icon:"ri-phone-line", title:"phone", class:"Total Phone", text:0 },
];

export default function GoogleMapScraper() {
  const {
    isActivated, localUser, openSuccessPop, openSnackBar, handleSnackMessage,
    waitForInternetConnection, save_locally, saveData, fetchWhoAm, openBrowser,
    setIsToolRunning, queryLimitAmount, chunkArray, extractNumbersFromText,
    selectedStateName, handleIndiaStateCity, yt_links, isHistory, fetchLocalReminders,
    followUpRowData, assigning, fetch_json,
  } = SE();

  const cancelRef = useRef(null);
  const stopRef = useRef(false);

  useEffect(() => {
    cancelRef.current = (() => { const c = new AbortController(); c.cancel = (m) => c.abort(m); c.token = c.signal; return c; })();
    fetchLocalReminders("google_map_scraper");
    return () => cancelRef.current?.abort?.("unmount");
  }, []);

  const [stats, setStats] = useState(DEF);
  const [data, setData] = useState([]);
  const [queries, setQueries] = useState([]);
  const [form, setForm] = useState({ custom: "", city: "" });
  const [isScraping, setIsScraping] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);
  const [isFindingWA, setIsFindingWA] = useState(false);
  const [waFound, setWaFound] = useState(0);
  const [progress, setProgress] = useState({ index: 0, query: "" });
  const [deepExtract, setDeepExtract] = useState(false);
  const [longPerf, setLongPerf] = useState(false);
  const [showDownload, setShowDownload] = useState(false);
  const [historyOptions, setHistoryOptions] = useState([]);
  const [dupMsg, setDupMsg] = useState("");

  useEffect(() => { if (isHistory) fetch_json("map_data").then(setHistoryOptions); }, [isHistory]);
  useEffect(() => { if (selectedStateName?.label) setForm(p => ({ ...p, city: "" })); }, [selectedStateName]);

  const updStats = d => setStats([
    { ...DEF[0], text: d.length },
    { ...DEF[1], text: d.filter(r => r.website !== "N/A").length },
    { ...DEF[2], text: d.filter(r => r.email !== "N/A").length },
    { ...DEF[3], text: d.filter(r => r.phone !== "N/A").length },
  ]);

  const transformRow = r => {
    const phones = extractNumbersFromText(r.phones || []);
    const emails = r.emails || [];
    const social = r.socialMediaLinks || [];
    return Array.from({ length: Math.max(emails.length, phones.length, 1) }, (_, i) => ({
      ...r, phone: phones[i] || "N/A", email: emails[i] || "N/A",
      address: (r.address || "").replace(/[^\w\s.,]/g, "") || "N/A",
      social_links: social,
      social_links_download: social.map(s => s.url).filter(Boolean).join(", ") || "N/A",
      latitude: String(r.latitude || "N/A"), longitude: String(r.longitude || "N/A"),
    })).slice(0, 100);
  };

  const dedup = arr => {
    const seen = new Set();
    return arr.filter(r => {
      if (r.email !== "N/A") {
        const key = JSON.stringify({ title: r.title, website: r.website, email: r.email, phone: r.phone });
        if (seen.has(key)) return false; seen.add(key); return true;
      }
      if (!r.map || r.map === "N/A") return true;
      if (seen.has(r.map)) return false; seen.add(r.map); return true;
    });
  };

  const addQuery = () => {
    const kw = form.custom?.trim(), city = form.city?.trim();
    if (!kw || !city) { openSnackBar(); handleSnackMessage("Please type keyword and city.", "danger", "text-white"); return; }
    const limit = isActivated ? queryLimitAmount : 5;
    if (queries.length >= limit) { openSnackBar(); handleSnackMessage(`Max ${limit} queries.`, "danger", "text-white"); return; }
    const cities = city.includes(",") ? city.split(",").map(c => c.trim()) : [city];
    const kws = kw.includes(",") ? kw.split(",").map(k => k.trim()) : [kw];
    const newQ = kws.flatMap(k => cities.map(c => ({ keyword: { value: k, label: k }, city: c, targeted_city: c })));
    setQueries(p => [...p, ...newQ.slice(0, limit - p.length)]);
    setForm({ custom: "", city: "" }); handleIndiaStateCity("");
  };

  const stop = () => {
    stopRef.current = true;
    cancelRef.current?.abort("Stopped");
    cancelRef.current = (() => { const c = new AbortController(); c.cancel = (m) => c.abort(m); c.token = c.signal; return c; })();
    setIsScraping(false); setIsExtracting(false); setIsFindingWA(false); setIsToolRunning(false);
    openSnackBar(); handleSnackMessage("Process stopped!", "danger", "text-white");
  };

  const start = async () => {
    if (!queries.length) { openSnackBar(); handleSnackMessage("Please add queries first.", "danger", "text-white"); return; }
    setIsScraping(true); setIsToolRunning(true); stopRef.current = false;
    cancelRef.current = (() => { const c = new AbortController(); c.cancel = (m) => c.abort(m); c.token = c.signal; return c; })();
    setData([]); setStats(DEF); setWaFound(0);
    if (!await fetchWhoAm()) { setIsScraping(false); setIsToolRunning(false); return; }
    const browser = await openBrowser("https://www.google.com/maps");
    if (!browser?.message) { openSnackBar(); handleSnackMessage("Failed to open browser!", "danger", "text-white"); setIsScraping(false); setIsToolRunning(false); return; }
    let all = [];
    for (const [i, q] of queries.entries()) {
      if (stopRef.current) break;
      const queryStr = `${q.keyword?.value || q.keyword} in ${q.city}`;
      setProgress({ index: i + 1, query: queryStr });
      await waitForInternetConnection();
      try {
        const res = await axios.post("/api/google_map_scraper", {
          query: queryStr, stopLoop: stopRef.current, long_time: longPerf,
          deepExtractor: deepExtract, pincode: isNaN(q.city) ? "N/A" : q.city,
          city: isNaN(q.targeted_city) ? q.targeted_city : "N/A",
          country: localUser?.country, isActivated, queryLen: queries.length,
        }, { signal: cancelRef.current.signal });
        const raw = res.data?.data || [];
        if (raw.length) {
          const rows = raw.flatMap(r => transformRow(r));
          const unique = dedup(rows);
          all = [...all, ...unique];
          setData([...all]); updStats(all);
          await save_locally(unique, queryStr, "map_data");
          if (unique.filter(r => r.phone !== "N/A").length) saveData(unique, "map_data");
          if (!isActivated && all.length >= 20) { stop(); break; }
        }
      } catch (e) { if (!(e?.name === "AbortError" || e?.code === "ERR_CANCELED")) console.log(e); }
    }
    if (all.length) openSuccessPop();
    else { openSnackBar(); handleSnackMessage("No data found!", "danger", "text-white"); }
    setIsScraping(false); setIsToolRunning(false); setProgress({ index: 0, query: "" });
  };

  const removeDuplicates = () => {
    const before = data.length;
    const clean = dedup(data);
    setData(clean); updStats(clean);
    setDupMsg(before !== clean.length ? `${before - clean.length} duplicates removed.` : "No duplicates found.");
    setTimeout(() => setDupMsg(""), 5000);
  };

  const checkWhatsapp = async () => {
    const noWA = data.filter(r => r.phone !== "N/A" && r.whatsapp === "N/A");
    if (!noWA.length) { openSnackBar(); handleSnackMessage("No phone numbers!", "danger", "text-white"); return; }
    setIsFindingWA(true); cancelRef.current = (() => { const c = new AbortController(); c.cancel = (m) => c.abort(m); c.token = c.signal; return c; })();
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

  const columns = [
    { field:"actions", headerName:"Actions", width:220, renderCell:p => <ActionButtons phone={p.row.phone} email={p.row.email} followUp dataRow={p.row} /> },
    { field:"website", headerName:"Website", width:150, renderCell:({row}) => row.website !== "N/A" ? <Link href={row.website} target="_blank" className="text-blue-500 hover:underline text-xs">Visit</Link> : <span className="text-xs">N/A</span> },
    { field:"phone", headerName:"Phone", width:200, renderCell:({row}) => row.whatsapp !== "N/A" ? <span className="font-bold text-green-500 text-xs">+{localUser?.countryCode} {row.phone} <i className="ri-whatsapp-line" /></span> : <span className="text-xs">{row.phone !== "N/A" ? `+${localUser?.countryCode} ${row.phone}` : "N/A"}</span> },
    { field:"email", headerName:"Email", width:220 },
    { field:"title", headerName:"Title", width:300 },
    { field:"category", headerName:"Category", width:180 },
    { field:"ratings", headerName:"Ratings", width:100 },
    { field:"reviews", headerName:"Reviews", width:100 },
    { field:"address", headerName:"Address", width:280 },
    { field:"city", headerName:"City", width:150 },
    { field:"pin", headerName:"Pin/Zip", width:120 },
    { field:"latitude", headerName:"Latitude", width:130 },
    { field:"longitude", headerName:"Longitude", width:130 },
    { field:"map", headerName:"Map Link", width:280, renderCell:({row}) => row.map !== "N/A" ? <Link href={row.cid ? `https://www.google.com/maps?cid=${row.cid}` : row.map} target="_blank" className="text-blue-500 hover:underline text-xs truncate">{row.map}</Link> : <span className="text-xs">N/A</span> },
    { field:"query", headerName:"Searched Keyword", width:280 },
  ];

  return (
    <div>
      <PageHeader currentpage="Google Map Scraper" activepage="Lead Generation" mainpage="Google Map Scraper" img="/assets/iconfonts/dashboard-icon/gmapIcon.png" />
      <div className="grid grid-cols-12 gap-x-5 mt-4">
        {stats.map(s => <StatsCard key={s.id} icon={s.icon} label={s.class} value={s.text} />)}
        <AdBanner />
        <div className="col-span-12">
          <div className="box">
            <ToolHeader heading="Initial steps" url={yt_links?.map} title="Google Map Scraper." historyRequired />
            <div className="box-body grid grid-cols-12 sm:gap-3 items-end">
              <div className="col-span-12 xl:col-span-6 my-2 sm:my-0">
                <label className="ti-form-select-label">Business Category</label>
                <input type="text" value={form.custom} onChange={e => setForm(p => ({ ...p, custom: e.target.value }))}
                  className="capitalize py-2 px-3 ti-form-input" placeholder="Eg. Schools, Manufacturer, Architecture" />
              </div>
              <div className="col-span-12 xl:col-span-6 my-2 sm:my-0"><StateSelector /></div>
              <div className="col-span-12 xl:col-span-6 my-2 sm:my-0">
                <label className="ti-form-select-label">City Name | Postal Code</label>
                {selectedStateName?.value
                  ? <CitySelector setFormData={setForm} />
                  : <input type="text" name="city" value={form.city} onChange={e => setForm(p => ({ ...p, city: e.target.value }))}
                      className="capitalize py-2 px-3 ti-form-input" placeholder="Eg. Delhi, Mumbai, 452010" />
                }
              </div>
              <div className="col-span-12 flex items-center gap-3 flex-wrap my-2">
                <button type="button" onClick={() => setDeepExtract(p => !p)} disabled={isScraping}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg border text-sm font-medium transition-all ${deepExtract ? "border-blue-600 bg-blue-600 text-white" : "border-blue-200 bg-blue-50 text-blue-600 hover:bg-blue-100"}`}>
                  <i className="ri-sparkling-line" /> Extract Additional Info
                  <i className={deepExtract ? "ri-toggle-fill" : "ri-toggle-line"} />
                </button>
                <button type="button" onClick={() => setLongPerf(p => !p)} disabled={isScraping}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg border text-sm font-medium transition-all ${longPerf ? "bg-red-600 text-white border-red-600" : "bg-gray-100 text-gray-600 border-gray-300 hover:bg-gray-200"}`}>
                  <i className={longPerf ? "ri-toggle-fill" : "ri-toggle-line"} />
                  {longPerf ? "Long Performance ON" : "Long Performance OFF"}
                </button>
              </div>
              <QueryBox queries={queries} onRemove={i => setQueries(p => p.filter((_, idx) => idx !== i))} onClearAll={() => setQueries([])} disabled={isScraping} />
              <div className="col-span-12 flex flex-wrap gap-2 items-center mt-2">
                <button type="button" onClick={addQuery}
                  className={`ti-btn ti-btn-outline !border-indigo-500 text-indigo-500 ${form.city ? "bg-indigo-500 text-white" : "hover:text-white hover:bg-indigo-500"} hover:!border-indigo-500`}>
                  Add
                </button>
                {(isScraping || isExtracting) && (
                  <button type="button" onClick={stop} className="ti-btn ti-btn-outline !border-indigo-500 bg-indigo-500 text-white flex items-center gap-2">
                    <div className="ti-spinner w-4 h-4" role="status" /> Stop...
                  </button>
                )}
                {queries.length > 0 && !isScraping && !isExtracting && (
                  <button type="button" onClick={start} className="ti-btn ti-btn-outline !border-indigo-500 text-white bg-indigo-500 hover:bg-indigo-600 hover:!border-indigo-500">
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
                    {dupMsg && <span className="text-sm text-green-600 font-semibold">{dupMsg}</span>}
                    <button onClick={removeDuplicates} className="ti-btn ti-btn-outline !border-indigo-500 bg-indigo-500 text-white hover:bg-indigo-600 flex items-center gap-1 text-sm">
                      <i className="ri-magic-line" /> Remove Duplicates
                    </button>
                    <WhatsAppFinderBtn isScraping={isScraping} totalFound={waFound} isFinding={isFindingWA} stopScraping={stop} checkWhatsapp={checkWhatsapp} />
                    <button onClick={() => setShowDownload(true)} className="ti-btn ti-btn-outline !border-indigo-500 bg-indigo-500 text-white hover:bg-indigo-600 flex items-center gap-1 text-sm">
                      <i className="ri-download-2-fill" /> Download
                    </button>
                  </div>
                )}
              </div>
            </div>
            {data.length > 0
              ? <DataTable columns={columns} data={data} clearData={() => { setData([]); setStats(DEF); }} progressStatus={{ isScraping, isExtracting }} />
              : <div className="box-body"><p className="text-center text-gray-400 py-8">No data to display. Add queries and click Start.</p></div>
            }
          </div>
        </div>
      </div>
      <SuccessModal />
      <LimitErrorModal />
      <DownloadModal csvHeaders={MAP_HEADERS} data={data} fileName="google-map-scraper" isModal={showDownload} closeModel={() => setShowDownload(false)} />
      <HistoryModal folderName="map_data" toolName="Google Map" value="" options={historyOptions} handleChange={() => {}} updateToolTempData={() => {}} />
      {followUpRowData?.title && <FollowUpModal folderName="google_map_scraper" />}
      {assigning && <AssignLeadsModal data={data} fileName="google-map-scraper" />}
    </div>
  );
}

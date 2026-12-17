"use client";
export const dynamic = "force-dynamic";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { SE } from "@/shared/context/AppContext";
import { PageHeader, ToolHeader, ActionButtons, AdBanner, WhatsAppFinderBtn } from "@/shared/components/ui/index";
import { SuccessModal, DownloadModal, FollowUpModal, AssignLeadsModal, HistoryModal, LimitErrorModal } from "@/shared/components/modals/index";
import StatsCard from "@/shared/components/ui/StatsCard";
import DataTable from "@/shared/components/ui/DataTable";
import { GENERIC_HEADERS } from "@/shared/data/csvHeaders";
import axios from "@/shared/lib/axios";

const DEF = [
  { id:1, icon:"ri-clipboard-line", title:"records", class:"Total Records", text:0 },
  { id:2, icon:"ri-global-line", title:"website", class:"Total Website", text:0 },
  { id:3, icon:"ri-mail-line", title:"email", class:"Total Email", text:0 },
  { id:4, icon:"ri-phone-line", title:"phone", class:"Total Phone", text:0 },
];

export default function SulekhaScraper() {
  const { isActivated, localUser, openSuccessPop, openSnackBar, handleSnackMessage, waitForInternetConnection, save_locally, saveData, fetchWhoAm, openBrowser, setIsToolRunning, queryLimitAmount, chunkArray, extractNumbersFromText, yt_links, isHistory, fetchLocalReminders, followUpRowData, assigning, fetch_json } = SE();
  const cancelRef = useRef(null);
  const stopRef = useRef(false);
  useEffect(() => { cancelRef.current = (() => { const c = new AbortController(); c.cancel = (m) => c.abort(m); c.token = c.signal; return c; })(); fetchLocalReminders("sulekha_scraper"); return () => cancelRef.current?.abort?.("unmount"); }, []);
  const [stats, setStats] = useState(DEF);
  const [data, setData] = useState([]);
  const [urlText, setUrlText] = useState("");
  const [isScraping, setIsScraping] = useState(false);
  const [isFindingWA, setIsFindingWA] = useState(false);
  const [waFound, setWaFound] = useState(0);
  const [showDownload, setShowDownload] = useState(false);
  const [historyOptions, setHistoryOptions] = useState([]);
  useEffect(() => { if (isHistory) fetch_json("sulekha_data").then(setHistoryOptions); }, [isHistory]);
  const updStats = d => setStats([{ ...DEF[0], text: d.length }, { ...DEF[1], text: d.filter(r => r.website !== "N/A").length }, { ...DEF[2], text: d.filter(r => r.email !== "N/A").length }, { ...DEF[3], text: d.filter(r => r.phone !== "N/A").length }]);
  const stop = () => { stopRef.current = true; cancelRef.current?.abort("Stopped"); cancelRef.current = (() => { const c = new AbortController(); c.cancel = (m) => c.abort(m); c.token = c.signal; return c; })(); setIsScraping(false); setIsFindingWA(false); setIsToolRunning(false); openSnackBar(); handleSnackMessage("Process stopped!", "danger", "text-white"); };
  const start = async () => {
    const urls = urlText.split(",").map(u => u.trim()).filter(Boolean);
    if (!urls.length) { openSnackBar(); handleSnackMessage("Please enter Sulekha URLs.", "danger", "text-white"); return; }
    setIsScraping(true); setIsToolRunning(true); stopRef.current = false; cancelRef.current = (() => { const c = new AbortController(); c.cancel = (m) => c.abort(m); c.token = c.signal; return c; })(); setData([]); setStats(DEF); setWaFound(0);
    if (!await fetchWhoAm()) { setIsScraping(false); setIsToolRunning(false); return; }
    const browser = await openBrowser();
    if (!browser?.message) { openSnackBar(); handleSnackMessage("Failed to open browser!", "danger", "text-white"); setIsScraping(false); setIsToolRunning(false); return; }
    let all = [];
    for (const url of urls) {
      if (stopRef.current) break;
      await waitForInternetConnection();
      try {
        const res = await axios.post("/api/sulekha_scraper", { url, validate: !!isActivated }, { signal: cancelRef.current.signal });
        const raw = res.data || [];
        const rows = raw.map(r => ({ title: r.title || "N/A", phone: extractNumbersFromText([r.phone])[0] || "N/A", email: "N/A", website: r.url || "N/A", address: r.address || "N/A", description: r.description || "N/A", category: r.category || "N/A", whatsapp: "N/A", keyword: url, city: "N/A" }));
        all = [...all, ...rows]; setData([...all]); updStats(all);
        await save_locally(rows, url, "sulekha_data");
        if (!isActivated && all.length >= 20) { stop(); break; }
      } catch (e) { if (!(e?.name === "AbortError" || e?.code === "ERR_CANCELED")) console.log(e); }
    }
    if (all.length) { openSuccessPop(); saveData(all, "sulekha_data"); } else { openSnackBar(); handleSnackMessage("No data found!", "danger", "text-white"); }
    setIsScraping(false); setIsToolRunning(false);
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
    { field:"actions", headerName:"Actions", width:220, renderCell:p => <ActionButtons phone={p.row.phone} email={p.row.email} followUp dataRow={p.row} /> },
    { field:"website", headerName:"Profile URL", width:180, renderCell:({row}) => row.website !== "N/A" ? <Link href={row.website} target="_blank" className="text-blue-500 hover:underline text-xs">Visit</Link> : <span className="text-xs">N/A</span> },
    { field:"title", headerName:"Business Name", width:280 },
    { field:"phone", headerName:"Phone", width:200, renderCell:({row}) => <span className={`text-xs ${row.whatsapp !== "N/A" ? "font-bold text-green-500" : ""}`}>{row.phone !== "N/A" ? `+${localUser?.countryCode} ${row.phone}` : "N/A"}{row.whatsapp !== "N/A" && <i className="ri-whatsapp-line ml-1" />}</span> },
    { field:"address", headerName:"Address", width:280 },
    { field:"description", headerName:"Description", width:300 },
    { field:"category", headerName:"Category", width:180 },
  ];
  return (
    <div>
      <PageHeader currentpage="Sulekha Scraper" activepage="Lead Generation" mainpage="Sulekha Scraper" />
      <div className="grid grid-cols-12 gap-x-5 mt-4">
        {stats.map(s => <StatsCard key={s.id} icon={s.icon} label={s.class} value={s.text} />)}
        <AdBanner />
        <div className="col-span-12"><div className="box">
          <ToolHeader heading="Initial steps" url={yt_links?.google || "dQw4w9WgXcQ"} title="Sulekha Scraper." historyRequired />
          <div className="box-body">
            <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-700">
              <i className="ri-information-line mr-1" /> Go to <Link href="https://www.sulekha.com" target="_blank" className="underline font-semibold">sulekha.com</Link>, search for your category and city, then paste the result page URL below.
            </div>
            <label className="ti-form-select-label">Sulekha Result Page URLs <span className="text-xs text-gray-400">(comma separated)</span></label>
            <textarea value={urlText} onChange={e => setUrlText(e.target.value)} rows={4} disabled={isScraping}
              className="w-full border border-gray-200 rounded-lg p-3 text-sm focus:border-indigo-500 resize-y"
              placeholder="Eg. https://www.sulekha.com/plumbers/delhi, https://www.sulekha.com/electricians/mumbai" />
            <p className="text-xs text-gray-400 mt-1">Total: <b>{urlText.split(",").filter(Boolean).length}</b> URLs</p>
            <div className="flex gap-2 mt-3">
              {isScraping ? <button onClick={stop} className="ti-btn ti-btn-outline !border-red-500 bg-red-500 text-white flex items-center gap-2"><div className="ti-spinner w-4 h-4" role="status" /> Stop</button>
                : <button onClick={start} className={`ti-btn ti-btn-outline !border-indigo-500 text-indigo-500 ${urlText.trim() ? "text-white bg-indigo-500" : "hover:text-white hover:bg-indigo-500"} hover:!border-indigo-500`}>Start Scraping</button>}
            </div>
          </div>
        </div></div>
      </div>
      <div className="grid grid-cols-12 mt-4"><div className="col-span-12"><div className="box orders-table">
        <div className="box-header"><div className="flex flex-wrap gap-2 justify-between items-center">
          <h5 className="box-title my-auto">{isScraping && !data.length ? <span className="flex items-center gap-2"><div className="ti-spinner w-5 h-5 text-primary" role="status" /> Processing...</span> : <span>Records <b className="text-indigo-500">{data.length}</b></span>}</h5>
          {data.length > 0 && <div className="flex items-center flex-wrap gap-2"><WhatsAppFinderBtn isScraping={isScraping} totalFound={waFound} isFinding={isFindingWA} stopScraping={stop} checkWhatsapp={checkWhatsapp} /><button onClick={() => setShowDownload(true)} className="ti-btn ti-btn-outline !border-indigo-500 bg-indigo-500 text-white hover:bg-indigo-600 flex items-center gap-1 text-sm"><i className="ri-download-2-fill" /> Download</button></div>}
        </div></div>
        {data.length > 0 ? <DataTable columns={columns} data={data} clearData={() => { setData([]); setStats(DEF); }} progressStatus={{ isScraping }} /> : <div className="box-body"><p className="text-center text-gray-400 py-8">No data to display. Enter Sulekha URLs and click Start.</p></div>}
      </div></div></div>
      <SuccessModal /><LimitErrorModal />
      <DownloadModal csvHeaders={GENERIC_HEADERS} data={data} fileName="sulekha-scraper" isModal={showDownload} closeModel={() => setShowDownload(false)} />
      <HistoryModal folderName="sulekha_data" toolName="Sulekha Scraper" value="" options={historyOptions} handleChange={() => {}} updateToolTempData={() => {}} />
      {followUpRowData?.title && <FollowUpModal folderName="sulekha_scraper" />}
      {assigning && <AssignLeadsModal data={data} fileName="sulekha-scraper" />}
    </div>
  );
}

"use client";
import { createContext, useContext, useState, useCallback, useEffect } from "react";
import axios from "axios";
import Cookies from "js-cookie";

const Ctx = createContext(null);

export function AppProvider({ children }) {
  const [loginStatement, setLoginStatement] = useState({ token: null, local_user: null, user_verify: false, userData: null });
  const [snackOpen, setSnackOpen] = useState(false);
  const [snackMessage, setSnackMessage] = useState({ message: "", bg: "white", txt: "text-success" });
  const [successPop, setSuccessPop] = useState(false);
  const [isAdOpen, setIsAdOpen] = useState(true);
  const [theme, setThemeState] = useState("dark");
  const [contactNum, setContactNum] = useState(null);
  const [smsNum, setSmsNum] = useState(null);
  const [whatsAppNum, setWhatsAppNum] = useState(null);
  const [sendEmail, setSendEmail] = useState(null);
  const [limitErr, setLimitErr] = useState(false);
  const [followUpRowData, setFollowUpRowData] = useState(null);
  const [assigning, setAssigning] = useState(false);
  const [isHistory, setIsHistory] = useState(false);
  const [isLoginBox, setIsLoginBox] = useState(false);
  const [isToolRunning, setIsToolRunning] = useState(false);
  const [openingBrowser, setOpeningBrowser] = useState(false);
  const [isActivated, setIsActivated] = useState(false);
  const [singleModuleUser, setSingleModuleUser] = useState(false);
  const [activationCode, setActivationCode] = useState(null);
  const [selectedStateName, setSelectedStateName] = useState({ label: "Select State", value: "" });
  const [selectedCity, setSelectedCity] = useState(null);
  const [cityList, setCityList] = useState([]);
  const [indiaStatesList, setIndiaStatesList] = useState([]);
  const [selectedCountryState, setSelectedCountryState] = useState({ state: "", countryISO: "" });
  const [isAiCity, setIsAiCity] = useState({ len: 0, cities: [] });
  const [brightDataKey, setBrightDataKey] = useState("");
  const [whatsappFinderApi, setWhatsappFinderApi] = useState("");
  const [versionPop, setVersionPop] = useState(false);
  const [versionDismissed, setVersionDismissed] = useState(false);
  const [versionData, setVersionData] = useState(null);

  // ── Theme init — read from localStorage, sync with DOM ──
  useEffect(() => {
    try {
      const saved = localStorage.getItem("tz-theme") || "dark";
      setThemeState(saved);
      document.documentElement.setAttribute("data-theme", saved);
    } catch (_) {
      document.documentElement.setAttribute("data-theme", "dark");
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState(prev => {
      const next = prev === "dark" ? "light" : "dark";
      try { localStorage.setItem("tz-theme", next); } catch (_) {}
      document.documentElement.setAttribute("data-theme", next);
      return next;
    });
  }, []);

  const isDark = theme === "dark";
  // Legacy darkMode alias
  const darkMode = isDark;
  const setDarkMode = useCallback((val) => {
    const next = val ? "dark" : "light";
    setThemeState(next);
    try { localStorage.setItem("tz-theme", next); } catch (_) {}
    document.documentElement.setAttribute("data-theme", next);
  }, []);

  const resellerContactInfo = { phone: "917067946921", email: "admin@tzmichasolutions.com" };
  const yt_links = { map: "dQw4w9WgXcQ", google: "dQw4w9WgXcQ", email: "dQw4w9WgXcQ", justdial: "dQw4w9WgXcQ", indiamart: "dQw4w9WgXcQ" };

  const user = loginStatement?.userData || null;
  const localUser = loginStatement?.local_user || { name: "", email: "", token: "", country: "India", countryCode: "91", countryISO: "IN" };

  const updateLoginStatement = useCallback((data) => {
    setLoginStatement(data);
    if (data.userData) {
      setIsActivated(!!data.userData.purchase_code);
      setSingleModuleUser(!!data.userData.single_module);
      setActivationCode(data.userData.purchase_code || null);
    }
  }, []);

  const handleSignOut = useCallback(() => {
    Cookies.remove("authToken");
    localStorage.removeItem("totalRecords");
    setLoginStatement({ token: null, local_user: null, user_verify: false, userData: null });
  }, []);

  const openSnackBar = useCallback(() => setSnackOpen(true), []);
  const closeSnackBar = useCallback(() => setSnackOpen(false), []);
  const handleSnackMessage = useCallback((message, bg = "white", txt = "text-success") => {
    setSnackMessage({ message, bg, txt });
    setSnackOpen(true);
  }, []);

  const openSuccessPop = useCallback(() => setSuccessPop(true), []);
  const closeSuccessPop = useCallback(() => setSuccessPop(false), []);

  const validatePhoneNumber = useCallback((phone, _c, _d, type) => {
    if (type === "phone") setContactNum(phone);
    else if (type === "whatsapp") setWhatsAppNum(phone);
    else if (type === "sms") setSmsNum(phone);
  }, []);

  const validateSendEmail = useCallback((email) => setSendEmail(email), []);
  const openFollowUpBox = useCallback((row) => setFollowUpRowData(row), []);
  const openAssigningPop = useCallback(() => setAssigning(true), []);
  const handleHistoryBox = useCallback((val) => setIsHistory(val), []);
  const openLoginBox = useCallback(() => setIsLoginBox(true), []);

  const openBrowser = useCallback(async (url = "") => {
    setOpeningBrowser(true);
    try {
      const res = await axios.post("/api/open_browser", { url });
      return res.data;
    } catch (e) { return null; } finally { setOpeningBrowser(false); }
  }, []);

  const handleIndiaState = useCallback((val) => setSelectedStateName(val), []);
  const handleIndiaStateCity = useCallback((val) => setSelectedCity(val), []);
  const updateStateCityList = useCallback((list) => setCityList(list), []);
  const updateStateList = useCallback((list) => setIndiaStatesList(list), []);
  const handleCountryState = useCallback((key, val) => setSelectedCountryState(p => ({ ...p, [key]: val })), []);

  const saveData = useCallback(async (data, folder) => {
    try { await axios.post("/api/saved", { data, folder }); } catch (_) {}
  }, []);

  const save_locally = useCallback(async (data, query, folder) => {
    try { await axios.post("/api/common_searches_date", { data, query, folder }); } catch (_) {}
  }, []);

  const fetch_json = useCallback(async (folder) => {
    try { const r = await axios.post("/api/common_searches_json", { folder }); return r.data || []; } catch (_) { return []; }
  }, []);

  const fetchLimitNum = useCallback(async () => {
    try { const r = await axios.post("/api/update_usage", {}); return r.data?.remaining; } catch (_) { return null; }
  }, []);

  const fetchWhoAm = useCallback(async () => {
    try { await axios.get("/api/auth/me"); return true; } catch (_) { return false; }
  }, []);

  const waitForInternetConnection = useCallback(() => new Promise(resolve => {
    if (navigator.onLine) { resolve(true); return; }
    const h = () => { window.removeEventListener("online", h); resolve(true); };
    window.addEventListener("online", h);
  }), []);

  const chunkArray = useCallback((arr, size) => {
    const chunks = [];
    for (let i = 0; i < arr.length; i += size) chunks.push(arr.slice(i, i + size));
    return chunks;
  }, []);

  const extractNumbersFromText = useCallback((arr = []) => {
    const results = [];
    arr.forEach(str => {
      if (!str || str === "N/A") return;
      const m = String(str).match(/\d{7,15}/g);
      if (m) results.push(...m.filter(n => n.length >= 7 && n.length <= 15));
    });
    return [...new Set(results)];
  }, []);

  const fetchLocalReminders = useCallback(async (tool) => {
    try { await axios.post("/api/logs", { tool }); } catch (_) {}
  }, []);

  const dashboardRecordsUpdate = useCallback(() => {}, []);
  const queryLimitAmount = isActivated ? 1000 : 5;

  const value = {
    loginStatement, updateLoginStatement, handleSignOut, user, localUser,
    isActivated, singleModuleUser, activationCode,
    versionData, setVersionData, versionPop, setVersionPop, versionDismissed, setVersionDismissed,
    snackOpen, snackMessage, openSnackBar, closeSnackBar, handleSnackMessage,
    openSnack: snackOpen,
    successPop, openSuccessPop, closeSuccessPop,
    isAdOpen, setIsAdOpen,
    theme, toggleTheme, isDark,
    darkMode, setDarkMode,
    contactNum, setContactNum, smsNum, setSmsNum,
    whatsAppNum, setWhatsAppNum, sendEmail, setSendEmail,
    limitErr, setLimitErr, followUpRowData, setFollowUpRowData, openFollowUpBox,
    assigning, setAssigning, openAssigningPop,
    isHistory, handleHistoryBox, isLoginBox, setIsLoginBox, openLoginBox,
    isToolRunning, setIsToolRunning, openingBrowser, openBrowser,
    selectedStateName, setSelectedStateName, handleIndiaState,
    selectedCity, setSelectedCity, handleIndiaStateCity,
    cityList, updateStateCityList,
    indiaStatesList, updateStateList,
    selectedCountryState, handleCountryState,
    isAiCity, setIsAiCity,
    saveData, save_locally, fetch_json,
    fetchWhoAm, fetchLimitNum, queryLimitAmount,
    waitForInternetConnection, chunkArray, extractNumbersFromText,
    fetchLocalReminders, dashboardRecordsUpdate,
    resellerContactInfo, brightDataKey, setBrightDataKey,
    whatsappFinderApi, setWhatsappFinderApi, yt_links,
    P: dashboardRecordsUpdate,
    validatePhoneNumber, validateSendEmail,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const SE = () => {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("SE must be used within AppProvider");
  return ctx;
};

export default Ctx;

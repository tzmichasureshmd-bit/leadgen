"use client";
import { useEffect, useRef, useState } from "react";
import loadDynamic from "next/dynamic";
import { SE } from "@/shared/context/AppContext";
import axios from "@/shared/lib/axios";

const ReactSelect = loadDynamic(() => import("react-select"), { ssr: false });

const INDIA_STATES = [
  {label:"Select State",value:""},{label:"Andhra Pradesh",value:"AP"},{label:"Arunachal Pradesh",value:"AR"},
  {label:"Assam",value:"AS"},{label:"Bihar",value:"BR"},{label:"Chandigarh",value:"CH"},
  {label:"Chhattisgarh",value:"CT"},{label:"Delhi",value:"DL"},{label:"Goa",value:"GA"},
  {label:"Gujarat",value:"GJ"},{label:"Haryana",value:"HR"},{label:"Himachal Pradesh",value:"HP"},
  {label:"Jammu and Kashmir",value:"JK"},{label:"Jharkhand",value:"JH"},{label:"Karnataka",value:"KA"},
  {label:"Kerala",value:"KL"},{label:"Ladakh",value:"LA"},{label:"Madhya Pradesh",value:"MP"},
  {label:"Maharashtra",value:"MH"},{label:"Manipur",value:"MN"},{label:"Meghalaya",value:"ML"},
  {label:"Mizoram",value:"MZ"},{label:"Nagaland",value:"NL"},{label:"Odisha",value:"OR"},
  {label:"Puducherry",value:"PY"},{label:"Punjab",value:"PB"},{label:"Rajasthan",value:"RJ"},
  {label:"Sikkim",value:"SK"},{label:"Tamil Nadu",value:"TN"},{label:"Telangana",value:"TG"},
  {label:"Tripura",value:"TR"},{label:"Uttarakhand",value:"UK"},{label:"Uttar Pradesh",value:"UP"},
  {label:"West Bengal",value:"WB"},
];

export function StateSelector({ isRequired = true }) {
  const { localUser, selectedStateName, handleIndiaState, updateStateList, indiaStatesList, selectedCountryState, handleCountryState } = SE();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!indiaStatesList.length && localUser?.country?.toLowerCase() === "india") {
      updateStateList(INDIA_STATES);
      handleCountryState("countryISO", localUser.countryISO);
    }
  }, [localUser]);

  const loadStates = async () => {
    if (loading || selectedCountryState.countryISO === localUser?.countryISO) return;
    setLoading(true);
    try {
      const res = await axios.post("/api/city_finder", { countryISO: localUser?.countryISO === "UAE" ? "AE" : localUser?.countryISO });
      const list = [{ label: "Select State", value: "" }, ...res.data.map(s => ({ label: s.name, value: s.iso2 }))];
      updateStateList(list);
      handleCountryState("countryISO", localUser?.countryISO);
    } catch (_) {} finally { setLoading(false); }
  };

  if (localUser?.country?.toLowerCase() === "indiastralia") return null;

  return (
    <>
      <label className="ti-form-select-label" style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <span>Load State {isRequired && <small>(Optional)</small>}</span>
        {selectedCountryState.countryISO
          ? <span style={{ fontWeight:700, fontSize:11, color:"var(--eg-text-3)" }}>{indiaStatesList.length} states</span>
          : <button onClick={loadStates} disabled={loading} style={{ color:"var(--eg-primary)", background:"none", border:"none", cursor:"pointer", opacity: loading ? .5 : 1 }}>
              <i className={`ri-loop-right-fill`} style={{ fontSize:16, display:"inline-block", animation: loading ? "eg-spin .7s linear infinite" : "none" }} />
            </button>
        }
      </label>
      <ReactSelect value={selectedStateName} classNamePrefix="react-select ti-form-input" className="capitalize"
        options={indiaStatesList} placeholder="Select State (Optional)" onChange={handleIndiaState} />
    </>
  );
}

export function CitySelector({ setFormData }) {
  const { localUser, selectedStateName, cityList, updateStateCityList, selectedCity, handleIndiaStateCity, selectedCountryState, handleCountryState } = SE();

  useEffect(() => {
    if (!selectedStateName?.value || selectedStateName.value === selectedCountryState.state) return;
    (async () => {
      try {
        const res = await axios.post("/api/city_finder", { countryISO: localUser?.countryISO, stateISO: selectedStateName.value });
        if (res.data?.length) {
          const list = [{ label: "Select All", value: "all" }, { label: "Clear", value: "" }, ...res.data.map(c => ({ label: c.name, value: c.name.toLowerCase() }))];
          updateStateCityList(list);
          handleCountryState("state", selectedStateName.value);
        }
      } catch (_) {}
    })();
  }, [selectedStateName]);

  return (
    <ReactSelect value={selectedCity} classNamePrefix="react-select ti-form-input" className="capitalize"
      options={cityList} placeholder="Select District/City"
      onChange={opt => {
        if (!opt) return;
        if (opt.label === "Clear") { handleIndiaStateCity(""); setFormData(p => ({ ...p, city: "" })); return; }
        handleIndiaStateCity(opt);
        if (opt.value !== "all") setFormData(p => ({ ...p, city: opt.value }));
        else { const all = cityList.filter(c => c.value && c.value !== "all").map(c => c.value).join(", "); setFormData(p => ({ ...p, city: all })); }
      }} />
  );
}

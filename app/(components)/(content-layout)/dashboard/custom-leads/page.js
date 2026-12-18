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
  { label:"Name", key:"name" }, { label:"Phone", key:"phone" }, { label:"Email", key:"email" },
  { label:"Company", key:"company" }, { label:"City", key:"city" }, { label:"Notes", key:"notes" },
  { label:"Status", key:"status" }, { label:"Created", key:"created" },
];

export default function CustomLeads() {
  const { openSuccessPop, openSnackBar, handleSnackMessage } = SE();
  const [leads, setLeads] = useState([]);
  const [form, setForm] = useState({ name: "", phone: "", email: "", company: "", city: "", notes: "", status: "New" });
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try { const res = await axios.post("/api/save_client_leads", { action: "get" }); setLeads(res.data || []); }
      catch (_) {} finally { setLoading(false); }
    })();
  }, []);

  const addLead = async e => {
    e.preventDefault();
    if (!form.name || !form.phone) { openSnackBar(); handleSnackMessage("Name and Phone are required.", "danger", "text-white"); return; }
    setSaving(true);
    try {
      const newLead = { ...form, id: Date.now(), created: new Date().toLocaleDateString() };
      await axios.post("/api/save_client_leads", { action: "add", lead: newLead });
      setLeads(p => [newLead, ...p]);
      setForm({ name: "", phone: "", email: "", company: "", city: "", notes: "", status: "New" });
      openSuccessPop();
    } catch (_) { openSnackBar(); handleSnackMessage("Failed to save lead.", "danger", "text-white"); } finally { setSaving(false); }
  };

  const deleteLead = async id => {
    if (!window.confirm("Delete this lead?")) return;
    try { await axios.post("/api/save_client_leads", { action: "delete", id }); setLeads(p => p.filter(l => l.id !== id)); }
    catch (_) {}
  };

  const STATUS_STYLES = {
    New:       { background: "#4387D820", color: "#60A5FA" },
    Contacted: { background: "#E5A33A20", color: "#E5A33A" },
    Converted: { background: "var(--eg-accent-dim)", color: "var(--eg-success)" },
    Lost:      { background: "#DC5B5B20", color: "#F87171" },
  };

  const columns = [
    { field:"name", headerName:"Name", width:180 },
    { field:"phone", headerName:"Phone", width:180 },
    { field:"email", headerName:"Email", width:220 },
    { field:"company", headerName:"Company", width:200 },
    { field:"city", headerName:"City", width:150 },
    { field:"status", headerName:"Status", width:150, renderCell:({row}) => {
      const s = STATUS_STYLES[row.status] || { background: "var(--eg-elevated)", color: "var(--eg-text-3)" };
      return <span style={{ padding: "2px 10px", borderRadius: "999px", fontSize: 11, fontWeight: 600, ...s }}>{row.status}</span>;
    }},
    { field:"notes", headerName:"Notes", width:250 },
    { field:"created", headerName:"Created", width:150 },
    { field:"actions", headerName:"Actions", width:120, renderCell:({row}) => (
      <button onClick={() => deleteLead(row.id)} style={{ color: "var(--eg-error)", background: "none", border: "none", cursor: "pointer", fontSize: 12, display: "flex", alignItems: "center", gap: 4 }}><i className="ri-delete-bin-line" /> Delete</button>
    )},
  ];

  return (
    <div>
      <PageHeader currentpage="Custom Leads" activepage="CRM" mainpage="Custom Leads" />
      <div className="grid grid-cols-12 gap-x-5 mt-4">
        <AdBanner />
        <div className="col-span-12"><div className="box">
          <div className="box-header flex justify-between items-center">
            <h5 className="box-title">Add New Lead</h5>
            {leads.length > 0 && <button onClick={() => downloadCSV(leads, "custom-leads", HEADERS)} className="ti-btn ti-btn-primary" style={{ fontSize: 13, display: "flex", alignItems: "center", gap: 4 }}><i className="ri-download-2-fill" /> Export All</button>}
          </div>
          <div className="box-body">
            <form onSubmit={addLead} className="grid grid-cols-12 gap-4">
              {[["Name *","name","text"],["Phone *","phone","tel"],["Email","email","email"],["Company","company","text"],["City","city","text"]].map(([label, name, type]) => (
                <div key={name} className="col-span-12 md:col-span-6 xl:col-span-4">
                  <label className="ti-form-select-label">{label}</label>
                  <input type={type} value={form[name]} onChange={e => setForm(p => ({ ...p, [name]: e.target.value }))} className="py-2 px-3 ti-form-input w-full" placeholder={`Enter ${label.replace(" *", "").toLowerCase()}`} />
                </div>
              ))}
              <div className="col-span-12 md:col-span-6 xl:col-span-4">
                <label className="ti-form-select-label">Status</label>
                <select value={form.status} onChange={e => setForm(p => ({ ...p, status: e.target.value }))} className="py-2 px-3 ti-form-input w-full">
                  {["New","Contacted","Converted","Lost"].map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="col-span-12">
                <label className="ti-form-select-label">Notes</label>
                <textarea value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} rows={2} className="py-2 px-3 ti-form-input w-full resize-none" placeholder="Add notes about this lead..." />
              </div>
              <div className="col-span-12">
                <button type="submit" disabled={saving} className="ti-btn ti-btn-primary flex items-center gap-2">
                  {saving ? <><div className="ti-spinner w-4 h-4" role="status" /> Saving...</> : <><i className="ri-user-add-line" /> Add Lead</>}
                </button>
              </div>
            </form>
          </div>
        </div></div>
      </div>
      <div className="grid grid-cols-12 mt-4"><div className="col-span-12"><div className="box orders-table">
        <div className="box-header"><h5 className="box-title">All Leads <b style={{ color: "var(--eg-primary)" }}>{leads.length}</b></h5></div>
        {loading ? <div className="box-body text-center py-8"><div className="ti-spinner w-8 h-8 text-primary mx-auto" role="status" /></div>
          : leads.length > 0 ? <DataTable columns={columns} data={leads} clearData={() => setLeads([])} progressStatus={{}} />
          : <div className="box-body"><p style={{ textAlign: "center", color: "var(--eg-text-3)", padding: "32px 0" }}>No leads yet. Add your first lead above.</p></div>}
      </div></div></div>
      <SuccessModal /><LimitErrorModal />
    </div>
  );
}

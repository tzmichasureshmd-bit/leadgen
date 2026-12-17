"use client";
import { useState } from "react";
import Link from "next/link";
import { SE } from "@/shared/context/AppContext";
import { downloadCSV } from "@/shared/lib/csvExport";
import axios from "@/shared/lib/axios";

export function SuccessModal({ message = "Scraping completed! Review and download records." }) {
  const { successPop, closeSuccessPop } = SE();
  if (!successPop) return null;
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40">
      <div className="bg-white dark:bg-bodybg rounded-xl shadow-2xl p-8 max-w-sm w-full mx-4 text-center">
        <i className="ri-checkbox-circle-fill text-6xl text-green-500 mb-4 block" />
        <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-2">Success!</h3>
        <p className="text-gray-500 text-sm mb-6">{message}</p>
        <button onClick={closeSuccessPop} className="ti-btn ti-btn-success w-full">Close</button>
      </div>
    </div>
  );
}

export function DownloadModal({ csvHeaders, data = [], fileName, isModal, closeModel }) {
  if (!isModal) return null;
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40">
      <div className="bg-white dark:bg-bodybg rounded-xl shadow-2xl p-8 max-w-sm w-full mx-4 text-center">
        <i className="ri-download-cloud-2-line text-5xl text-indigo-500 mb-4 block" />
        <h3 className="text-xl font-bold mb-2">Download Records</h3>
        <p className="text-gray-500 text-sm mb-6">Total <b>{data.length}</b> records ready.</p>
        <div className="flex gap-3">
          <button onClick={() => { downloadCSV(data, fileName, csvHeaders); closeModel(); }} className="ti-btn ti-btn-primary flex-1">
            <i className="ri-download-2-fill" /> Download CSV
          </button>
          <button onClick={closeModel} className="ti-btn ti-btn-light flex-1">Cancel</button>
        </div>
      </div>
    </div>
  );
}

export function PhoneModal({ number, code }) {
  const { setContactNum } = SE();
  if (!number) return null;
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40">
      <div className="bg-white dark:bg-bodybg rounded-xl shadow-2xl p-8 max-w-sm w-full mx-4 text-center">
        <i className="ri-phone-fill text-5xl text-blue-500 mb-4 block" />
        <h3 className="text-xl font-bold mb-2">Call Now</h3>
        <p className="text-2xl font-mono font-bold text-gray-800 mb-6">+{code} {number}</p>
        <div className="flex gap-3">
          <Link href={`tel:+${code}${number}`} className="ti-btn ti-btn-primary flex-1"><i className="ri-phone-line" /> Call</Link>
          <button onClick={() => setContactNum(null)} className="ti-btn ti-btn-light flex-1">Close</button>
        </div>
      </div>
    </div>
  );
}

export function WhatsAppModal({ number, code }) {
  const { setWhatsAppNum } = SE();
  const [msg, setMsg] = useState("");
  if (!number) return null;
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40">
      <div className="bg-white dark:bg-bodybg rounded-xl shadow-2xl p-8 max-w-sm w-full mx-4">
        <div className="text-center mb-4">
          <i className="ri-whatsapp-fill text-5xl text-green-500 mb-2 block" />
          <h3 className="text-xl font-bold">WhatsApp</h3>
          <p className="text-xl font-mono font-bold text-gray-800">+{code} {number}</p>
        </div>
        <textarea className="w-full border rounded-sm p-2 text-sm mb-4 resize-none" rows={3} placeholder="Type a message (optional)" value={msg} onChange={e => setMsg(e.target.value)} />
        <div className="flex gap-3">
          <Link href={`https://wa.me/${code}${number}${msg ? `?text=${encodeURIComponent(msg)}` : ""}`} target="_blank" className="ti-btn ti-btn-success flex-1">
            <i className="ri-whatsapp-line" /> Open WhatsApp
          </Link>
          <button onClick={() => setWhatsAppNum(null)} className="ti-btn ti-btn-light flex-1">Close</button>
        </div>
      </div>
    </div>
  );
}

export function SMSModal({ number, code }) {
  const { setSmsNum } = SE();
  if (!number) return null;
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40">
      <div className="bg-white dark:bg-bodybg rounded-xl shadow-2xl p-8 max-w-sm w-full mx-4 text-center">
        <i className="ri-message-2-fill text-5xl text-gray-500 mb-4 block" />
        <h3 className="text-xl font-bold mb-2">Send SMS</h3>
        <p className="text-2xl font-mono font-bold text-gray-800 mb-6">+{code} {number}</p>
        <div className="flex gap-3">
          <Link href={`sms:+${code}${number}`} className="ti-btn ti-btn-secondary flex-1"><i className="ri-message-2-line" /> Send SMS</Link>
          <button onClick={() => setSmsNum(null)} className="ti-btn ti-btn-light flex-1">Close</button>
        </div>
      </div>
    </div>
  );
}

export function EmailModal({ email }) {
  const { setSendEmail } = SE();
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  if (!email) return null;
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40">
      <div className="bg-white dark:bg-bodybg rounded-xl shadow-2xl p-8 max-w-md w-full mx-4">
        <div className="text-center mb-4">
          <i className="ri-mail-fill text-5xl text-red-500 mb-2 block" />
          <h3 className="text-xl font-bold">Send Email</h3>
          <p className="text-sm text-gray-500">{email}</p>
        </div>
        <input className="w-full border rounded-sm p-2 text-sm mb-3" placeholder="Subject" value={subject} onChange={e => setSubject(e.target.value)} />
        <textarea className="w-full border rounded-sm p-2 text-sm mb-4 resize-none" rows={4} placeholder="Message body" value={body} onChange={e => setBody(e.target.value)} />
        <div className="flex gap-3">
          <Link href={`mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`} className="ti-btn ti-btn-danger flex-1">
            <i className="ri-mail-send-line" /> Send Email
          </Link>
          <button onClick={() => setSendEmail(null)} className="ti-btn ti-btn-light flex-1">Close</button>
        </div>
      </div>
    </div>
  );
}

export function FollowUpModal({ folderName }) {
  const { followUpRowData, setFollowUpRowData } = SE();
  const [note, setNote] = useState("");
  const [date, setDate] = useState("");
  const [saving, setSaving] = useState(false);
  if (!followUpRowData?.title && !followUpRowData?.name) return null;
  const handleSave = async () => {
    setSaving(true);
    try { await axios.post("/api/logs", { tool: folderName, data: followUpRowData, note, followUpDate: date }); setFollowUpRowData(null); }
    catch (_) {} finally { setSaving(false); }
  };
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40">
      <div className="bg-white dark:bg-bodybg rounded-xl shadow-2xl p-8 max-w-md w-full mx-4">
        <h3 className="text-xl font-bold mb-1">Follow-up Note</h3>
        <p className="text-sm text-gray-500 mb-4">{followUpRowData?.title || followUpRowData?.name}</p>
        <textarea className="w-full border rounded-sm p-2 text-sm mb-3 resize-none" rows={3} placeholder="Add a note..." value={note} onChange={e => setNote(e.target.value)} />
        <input type="date" className="w-full border rounded-sm p-2 text-sm mb-4" value={date} onChange={e => setDate(e.target.value)} />
        <div className="flex gap-3">
          <button onClick={handleSave} disabled={saving} className="ti-btn ti-btn-primary flex-1">{saving ? "Saving..." : "Save Note"}</button>
          <button onClick={() => setFollowUpRowData(null)} className="ti-btn ti-btn-light flex-1">Cancel</button>
        </div>
      </div>
    </div>
  );
}

export function AssignLeadsModal({ data = [], fileName }) {
  const { assigning, setAssigning } = SE();
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  if (!assigning) return null;
  const handleAssign = async () => {
    if (!email) return;
    setSending(true);
    try { await axios.post("/api/assign_leads", { email, data, fileName }); setAssigning(false); }
    catch (_) {} finally { setSending(false); }
  };
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40">
      <div className="bg-white dark:bg-bodybg rounded-xl shadow-2xl p-8 max-w-sm w-full mx-4">
        <h3 className="text-xl font-bold mb-4">Assign Leads</h3>
        <input type="email" className="w-full border rounded-sm p-2 text-sm mb-4" placeholder="Team member email" value={email} onChange={e => setEmail(e.target.value)} />
        <div className="flex gap-3">
          <button onClick={handleAssign} disabled={sending} className="ti-btn ti-btn-primary flex-1">{sending ? "Sending..." : "Assign"}</button>
          <button onClick={() => setAssigning(false)} className="ti-btn ti-btn-light flex-1">Cancel</button>
        </div>
      </div>
    </div>
  );
}

export function HistoryModal({ folderName, toolName, options = [], handleChange, updateToolTempData }) {
  const { isHistory, handleHistoryBox } = SE();
  if (!isHistory) return null;
  return (
    <div className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center bg-black/40">
      <div className="bg-white dark:bg-bodybg rounded-t-2xl sm:rounded-xl shadow-2xl p-6 w-full sm:max-w-lg mx-0 sm:mx-4 max-h-[80vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold">{toolName} — History</h3>
          <button onClick={() => handleHistoryBox(false)}><i className="ri-close-line text-xl" /></button>
        </div>
        {options.length > 0 ? (
          <ul className="flex flex-col gap-2">
            {options.map((opt, i) => (
              <li key={i} className="flex justify-between items-center p-3 border rounded-sm hover:bg-gray-50 cursor-pointer"
                onClick={() => { handleChange(opt); handleHistoryBox(false); updateToolTempData?.([opt]); }}>
                <span className="text-sm capitalize">{opt}</span>
                <i className="ri-download-2-line text-indigo-500" />
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-center text-gray-400 py-8">No history found.</p>
        )}
      </div>
    </div>
  );
}

export function LimitErrorModal() {
  const { limitErr, setLimitErr } = SE();
  if (!limitErr) return null;
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40">
      <div className="bg-white dark:bg-bodybg rounded-xl shadow-2xl p-8 max-w-sm w-full mx-4 text-center">
        <i className="ri-error-warning-fill text-6xl text-red-500 mb-4 block" />
        <h3 className="text-xl font-bold mb-2">Limit Reached</h3>
        <p className="text-gray-500 text-sm mb-6">You have reached your plan limit. Please upgrade to continue.</p>
        <button onClick={() => setLimitErr(false)} className="ti-btn ti-btn-danger w-full">Close</button>
      </div>
    </div>
  );
}

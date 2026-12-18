"use client";
import { useState } from "react";
import Link from "next/link";
import { SE } from "@/shared/context/AppContext";
import { downloadCSV } from "@/shared/lib/csvExport";
import axios from "@/shared/lib/axios";

/* ── shared modal wrapper ── */
function ModalWrap({ children, onClose }) {
  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center"
      style={{ background: "rgba(0,0,0,.6)", backdropFilter: "blur(4px)" }}
      onClick={e => { if (e.target === e.currentTarget) onClose?.(); }}
    >
      <div style={{
        background: "var(--eg-card-bg)",
        border: "1px solid var(--eg-border)",
        borderRadius: "var(--r-lg)",
        boxShadow: "var(--eg-sh-lg)",
        padding: "32px",
        maxWidth: "420px",
        width: "100%",
        margin: "0 16px",
        color: "var(--eg-text-1)",
      }}>
        {children}
      </div>
    </div>
  );
}

export function SuccessModal({ message = "Scraping completed! Review and download records." }) {
  const { successPop, closeSuccessPop } = SE();
  if (!successPop) return null;
  return (
    <ModalWrap onClose={closeSuccessPop}>
      <div style={{ textAlign: "center" }}>
        <i className="ri-checkbox-circle-fill" style={{ fontSize: 56, color: "var(--eg-success)", display: "block", marginBottom: 16 }} />
        <h3 style={{ fontSize: 18, fontWeight: 700, color: "var(--eg-text-1)", marginBottom: 8 }}>Success!</h3>
        <p style={{ fontSize: 13, color: "var(--eg-text-3)", marginBottom: 24 }}>{message}</p>
        <button onClick={closeSuccessPop} className="ti-btn ti-btn-success" style={{ width: "100%" }}>Close</button>
      </div>
    </ModalWrap>
  );
}

export function DownloadModal({ csvHeaders, data = [], fileName, isModal, closeModel }) {
  if (!isModal) return null;
  return (
    <ModalWrap onClose={closeModel}>
      <div style={{ textAlign: "center" }}>
        <i className="ri-download-cloud-2-line" style={{ fontSize: 48, color: "var(--eg-primary)", display: "block", marginBottom: 16 }} />
        <h3 style={{ fontSize: 18, fontWeight: 700, color: "var(--eg-text-1)", marginBottom: 8 }}>Download Records</h3>
        <p style={{ fontSize: 13, color: "var(--eg-text-3)", marginBottom: 24 }}>Total <b style={{ color: "var(--eg-text-1)" }}>{data.length}</b> records ready.</p>
        <div style={{ display: "flex", gap: 12 }}>
          <button onClick={() => { downloadCSV(data, fileName, csvHeaders); closeModel(); }} className="ti-btn ti-btn-primary" style={{ flex: 1 }}>
            <i className="ri-download-2-fill" /> Download CSV
          </button>
          <button onClick={closeModel} className="ti-btn ti-btn-light" style={{ flex: 1 }}>Cancel</button>
        </div>
      </div>
    </ModalWrap>
  );
}

export function PhoneModal({ number, code }) {
  const { setContactNum } = SE();
  if (!number) return null;
  return (
    <ModalWrap onClose={() => setContactNum(null)}>
      <div style={{ textAlign: "center" }}>
        <i className="ri-phone-fill" style={{ fontSize: 48, color: "var(--eg-info)", display: "block", marginBottom: 16 }} />
        <h3 style={{ fontSize: 18, fontWeight: 700, color: "var(--eg-text-1)", marginBottom: 8 }}>Call Now</h3>
        <p style={{ fontSize: 22, fontFamily: "monospace", fontWeight: 700, color: "var(--eg-text-1)", marginBottom: 24 }}>+{code} {number}</p>
        <div style={{ display: "flex", gap: 12 }}>
          <Link href={`tel:+${code}${number}`} className="ti-btn ti-btn-primary" style={{ flex: 1 }}>
            <i className="ri-phone-line" /> Call
          </Link>
          <button onClick={() => setContactNum(null)} className="ti-btn ti-btn-light" style={{ flex: 1 }}>Close</button>
        </div>
      </div>
    </ModalWrap>
  );
}

export function WhatsAppModal({ number, code }) {
  const { setWhatsAppNum } = SE();
  const [msg, setMsg] = useState("");
  if (!number) return null;
  return (
    <ModalWrap onClose={() => setWhatsAppNum(null)}>
      <div style={{ textAlign: "center", marginBottom: 16 }}>
        <i className="ri-whatsapp-fill" style={{ fontSize: 48, color: "var(--eg-success)", display: "block", marginBottom: 8 }} />
        <h3 style={{ fontSize: 18, fontWeight: 700, color: "var(--eg-text-1)" }}>WhatsApp</h3>
        <p style={{ fontSize: 20, fontFamily: "monospace", fontWeight: 700, color: "var(--eg-text-1)" }}>+{code} {number}</p>
      </div>
      <textarea
        className="ti-form-input"
        rows={3}
        placeholder="Type a message (optional)"
        value={msg}
        onChange={e => setMsg(e.target.value)}
        style={{ marginBottom: 16, resize: "none" }}
      />
      <div style={{ display: "flex", gap: 12 }}>
        <Link
          href={`https://wa.me/${code}${number}${msg ? `?text=${encodeURIComponent(msg)}` : ""}`}
          target="_blank"
          className="ti-btn ti-btn-success"
          style={{ flex: 1 }}
        >
          <i className="ri-whatsapp-line" /> Open WhatsApp
        </Link>
        <button onClick={() => setWhatsAppNum(null)} className="ti-btn ti-btn-light" style={{ flex: 1 }}>Close</button>
      </div>
    </ModalWrap>
  );
}

export function SMSModal({ number, code }) {
  const { setSmsNum } = SE();
  if (!number) return null;
  return (
    <ModalWrap onClose={() => setSmsNum(null)}>
      <div style={{ textAlign: "center" }}>
        <i className="ri-message-2-fill" style={{ fontSize: 48, color: "var(--eg-text-3)", display: "block", marginBottom: 16 }} />
        <h3 style={{ fontSize: 18, fontWeight: 700, color: "var(--eg-text-1)", marginBottom: 8 }}>Send SMS</h3>
        <p style={{ fontSize: 22, fontFamily: "monospace", fontWeight: 700, color: "var(--eg-text-1)", marginBottom: 24 }}>+{code} {number}</p>
        <div style={{ display: "flex", gap: 12 }}>
          <Link href={`sms:+${code}${number}`} className="ti-btn ti-btn-secondary" style={{ flex: 1 }}>
            <i className="ri-message-2-line" /> Send SMS
          </Link>
          <button onClick={() => setSmsNum(null)} className="ti-btn ti-btn-light" style={{ flex: 1 }}>Close</button>
        </div>
      </div>
    </ModalWrap>
  );
}

export function EmailModal({ email }) {
  const { setSendEmail } = SE();
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  if (!email) return null;
  return (
    <ModalWrap onClose={() => setSendEmail(null)}>
      <div style={{ textAlign: "center", marginBottom: 16 }}>
        <i className="ri-mail-fill" style={{ fontSize: 48, color: "var(--eg-error)", display: "block", marginBottom: 8 }} />
        <h3 style={{ fontSize: 18, fontWeight: 700, color: "var(--eg-text-1)" }}>Send Email</h3>
        <p style={{ fontSize: 13, color: "var(--eg-text-3)" }}>{email}</p>
      </div>
      <input className="ti-form-input" placeholder="Subject" value={subject} onChange={e => setSubject(e.target.value)} style={{ marginBottom: 10 }} />
      <textarea className="ti-form-input" rows={4} placeholder="Message body" value={body} onChange={e => setBody(e.target.value)} style={{ marginBottom: 16, resize: "none" }} />
      <div style={{ display: "flex", gap: 12 }}>
        <Link
          href={`mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`}
          className="ti-btn ti-btn-danger"
          style={{ flex: 1 }}
        >
          <i className="ri-mail-send-line" /> Send Email
        </Link>
        <button onClick={() => setSendEmail(null)} className="ti-btn ti-btn-light" style={{ flex: 1 }}>Close</button>
      </div>
    </ModalWrap>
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
    <ModalWrap onClose={() => setFollowUpRowData(null)}>
      <h3 style={{ fontSize: 17, fontWeight: 700, color: "var(--eg-text-1)", marginBottom: 4 }}>Follow-up Note</h3>
      <p style={{ fontSize: 13, color: "var(--eg-text-3)", marginBottom: 16 }}>{followUpRowData?.title || followUpRowData?.name}</p>
      <textarea className="ti-form-input" rows={3} placeholder="Add a note..." value={note} onChange={e => setNote(e.target.value)} style={{ marginBottom: 10, resize: "none" }} />
      <input type="date" className="ti-form-input" value={date} onChange={e => setDate(e.target.value)} style={{ marginBottom: 16 }} />
      <div style={{ display: "flex", gap: 12 }}>
        <button onClick={handleSave} disabled={saving} className="ti-btn ti-btn-primary" style={{ flex: 1 }}>{saving ? "Saving..." : "Save Note"}</button>
        <button onClick={() => setFollowUpRowData(null)} className="ti-btn ti-btn-light" style={{ flex: 1 }}>Cancel</button>
      </div>
    </ModalWrap>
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
    <ModalWrap onClose={() => setAssigning(false)}>
      <h3 style={{ fontSize: 17, fontWeight: 700, color: "var(--eg-text-1)", marginBottom: 16 }}>Assign Leads</h3>
      <input type="email" className="ti-form-input" placeholder="Team member email" value={email} onChange={e => setEmail(e.target.value)} style={{ marginBottom: 16 }} />
      <div style={{ display: "flex", gap: 12 }}>
        <button onClick={handleAssign} disabled={sending} className="ti-btn ti-btn-primary" style={{ flex: 1 }}>{sending ? "Sending..." : "Assign"}</button>
        <button onClick={() => setAssigning(false)} className="ti-btn ti-btn-light" style={{ flex: 1 }}>Cancel</button>
      </div>
    </ModalWrap>
  );
}

export function HistoryModal({ folderName, toolName, options = [], handleChange, updateToolTempData }) {
  const { isHistory, handleHistoryBox } = SE();
  if (!isHistory) return null;
  return (
    <div
      className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center"
      style={{ background: "rgba(0,0,0,.6)", backdropFilter: "blur(4px)" }}
    >
      <div style={{
        background: "var(--eg-card-bg)",
        border: "1px solid var(--eg-border)",
        borderRadius: "var(--r-lg)",
        boxShadow: "var(--eg-sh-lg)",
        padding: "24px",
        width: "100%",
        maxWidth: "520px",
        margin: "0 16px",
        maxHeight: "80vh",
        overflowY: "auto",
        color: "var(--eg-text-1)",
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, color: "var(--eg-text-1)" }}>{toolName} — History</h3>
          <button onClick={() => handleHistoryBox(false)} style={{ background: "none", border: "none", color: "var(--eg-text-3)", fontSize: 20, cursor: "pointer" }}>
            <i className="ri-close-line" />
          </button>
        </div>
        {options.length > 0 ? (
          <ul style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {options.map((opt, i) => (
              <li
                key={i}
                style={{
                  display: "flex", justifyContent: "space-between", alignItems: "center",
                  padding: "10px 14px",
                  border: "1px solid var(--eg-border)",
                  borderRadius: "var(--r-sm)",
                  cursor: "pointer",
                  background: "var(--eg-elevated)",
                  transition: "background .15s",
                }}
                onClick={() => { handleChange(opt); handleHistoryBox(false); updateToolTempData?.([opt]); }}
                onMouseEnter={e => e.currentTarget.style.background = "var(--eg-card-hover)"}
                onMouseLeave={e => e.currentTarget.style.background = "var(--eg-elevated)"}
              >
                <span style={{ fontSize: 13, color: "var(--eg-text-2)", textTransform: "capitalize" }}>{opt}</span>
                <i className="ri-download-2-line" style={{ color: "var(--eg-primary)" }} />
              </li>
            ))}
          </ul>
        ) : (
          <p style={{ textAlign: "center", color: "var(--eg-text-3)", padding: "32px 0", fontSize: 13 }}>No history found.</p>
        )}
      </div>
    </div>
  );
}

export function LimitErrorModal() {
  const { limitErr, setLimitErr } = SE();
  if (!limitErr) return null;
  return (
    <ModalWrap onClose={() => setLimitErr(false)}>
      <div style={{ textAlign: "center" }}>
        <i className="ri-error-warning-fill" style={{ fontSize: 56, color: "var(--eg-error)", display: "block", marginBottom: 16 }} />
        <h3 style={{ fontSize: 18, fontWeight: 700, color: "var(--eg-text-1)", marginBottom: 8 }}>Limit Reached</h3>
        <p style={{ fontSize: 13, color: "var(--eg-text-3)", marginBottom: 24 }}>You have reached your plan limit. Please upgrade to continue.</p>
        <button onClick={() => setLimitErr(false)} className="ti-btn ti-btn-danger" style={{ width: "100%" }}>Close</button>
      </div>
    </ModalWrap>
  );
}

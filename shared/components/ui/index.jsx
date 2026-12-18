"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { SE } from "@/shared/context/AppContext";

export function PageHeader({ currentpage, activepage, mainpage, img }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 8, marginBottom: 4 }}>
      <div>
        <h3 style={{ fontSize: 20, fontWeight: 700, color: "var(--eg-text-1)", display: "flex", alignItems: "center", gap: 10 }}>
          {img && <img src={img} style={{ width: 28, height: 28 }} alt="" />}
          {currentpage}
        </h3>
      </div>
      <ol style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, flexWrap: "wrap" }}>
        <li>
          <Link href="#!" scroll={false} style={{ color: "var(--eg-primary)", fontWeight: 600 }}>
            {activepage}
          </Link>
        </li>
        <li style={{ color: "var(--eg-border)" }}>
          <i className="ti ti-chevrons-right" style={{ fontSize: 12 }} />
        </li>
        <li style={{ color: "var(--eg-text-3)", fontSize: 13 }} aria-current="page">{mainpage}</li>
      </ol>
    </div>
  );
}

export function ToolHeader({ heading, url, title, innerText = "How to use?", historyRequired = true, demoVideo = true }) {
  const { handleHistoryBox, openBrowser, openingBrowser } = SE();
  const [browserReady, setBrowserReady] = useState(false);

  useEffect(() => {
    fetch("/api/open_browser").then(r => r.json()).then(d => { if (d.open) setBrowserReady(true); }).catch(() => {});
  }, []);

  const handleOpenBrowser = async () => {
    const res = await openBrowser();
    if (res?.message) setBrowserReady(true);
  };

  return (
    <div className="box-header" style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
      <h5 className="box-title" style={{ textTransform: "capitalize" }}>{heading}</h5>
      <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
        {/* Browser launcher */}
        <button
          onClick={handleOpenBrowser}
          disabled={openingBrowser || browserReady}
          style={{
            display: "flex", alignItems: "center", gap: 6,
            fontSize: 12, padding: "5px 12px",
            borderRadius: "var(--r-sm)",
            border: `1px solid ${browserReady ? "var(--eg-success)" : openingBrowser ? "var(--eg-warning)" : "var(--eg-primary)"}`,
            background: browserReady ? "var(--eg-accent-dim)" : openingBrowser ? "transparent" : "var(--eg-primary)",
            color: browserReady ? "var(--eg-success)" : openingBrowser ? "var(--eg-warning)" : "#fff",
            fontWeight: 600, cursor: browserReady ? "default" : "pointer",
            transition: "all .15s",
          }}
        >
          <i className={browserReady ? "ri-checkbox-circle-fill" : openingBrowser ? "ri-loader-4-line" : "ri-chrome-line"} />
          {browserReady ? "Browser Ready" : openingBrowser ? "Opening..." : "Open Browser"}
        </button>

        {demoVideo && (
          <Link href={`https://www.youtube.com/watch?v=${url}`} target="_blank"
            style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 13, color: "var(--eg-text-2)" }}>
            <i className="ri-youtube-fill" style={{ color: "#EF4444", fontSize: 16 }} />
            <span>{innerText}</span>
          </Link>
        )}
        {demoVideo && historyRequired && <span style={{ color: "var(--eg-border)" }}>|</span>}
        {historyRequired && (
          <button onClick={() => handleHistoryBox(true)}
            style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 13, color: "var(--eg-primary)", background: "none", border: "none", cursor: "pointer" }}>
            <i className="ri-history-fill" style={{ color: "var(--eg-text-3)", fontSize: 15 }} /> History
          </button>
        )}
      </div>
    </div>
  );
}

export function ActionButtons({ phone, email, followUp = false, dataRow = {} }) {
  const { validatePhoneNumber, validateSendEmail, openFollowUpBox } = SE();
  const noPhone = !phone || phone === "N/A";
  const noEmail = !email || email === "N/A";

  const btnStyle = (disabled, color) => ({
    width: 30, height: 30,
    borderRadius: "50%",
    border: "none",
    background: disabled ? "var(--eg-elevated)" : "var(--eg-accent-dim)",
    color: disabled ? "var(--eg-border)" : color,
    display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: 14, cursor: disabled ? "not-allowed" : "pointer",
    transition: "all .15s",
    opacity: disabled ? 0.5 : 1,
  });

  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
      <button disabled={noPhone} onClick={() => validatePhoneNumber(phone, false, {}, "phone")} title={noPhone ? "No phone" : "Call"} style={btnStyle(noPhone, "var(--eg-info)")}>
        <i className="ri-phone-line" />
      </button>
      <button disabled={noPhone} onClick={() => validatePhoneNumber(phone, false, {}, "whatsapp")} title={noPhone ? "No phone" : "WhatsApp"} style={btnStyle(noPhone, "var(--eg-success)")}>
        <i className="ri-whatsapp-line" />
      </button>
      <button disabled={noPhone} onClick={() => validatePhoneNumber(phone, false, {}, "sms")} title={noPhone ? "No phone" : "SMS"} style={btnStyle(noPhone, "var(--eg-text-2)")}>
        <i className="ri-message-2-line" />
      </button>
      <button disabled={noEmail} onClick={() => validateSendEmail(email)} title={noEmail ? "No email" : "Email"} style={btnStyle(noEmail, "var(--eg-error)")}>
        <i className="ri-mail-line" />
      </button>
      {followUp && (
        <button disabled={noPhone} onClick={() => openFollowUpBox(dataRow)} title="Add note" style={btnStyle(noPhone, "var(--eg-warning)")}>
          <i className="ri-sticky-note-add-line" />
        </button>
      )}
    </div>
  );
}

export function SnackBar({ content, isOpen }) {
  const { closeSnackBar } = SE();
  const isSuccess = content?.txt === "text-success";
  return (
    <div
      role="alert"
      style={{
        position: "fixed",
        top: 16,
        left: "50%",
        transform: `translateX(-50%) translateY(${isOpen ? "0" : "-16px"})`,
        zIndex: 9999,
        opacity: isOpen ? 1 : 0,
        pointerEvents: isOpen ? "auto" : "none",
        transition: "opacity .2s, transform .2s",
        background: "var(--eg-elevated)",
        border: `1px solid ${isSuccess ? "var(--eg-success)" : "var(--eg-error)"}`,
        borderLeft: `3px solid ${isSuccess ? "var(--eg-success)" : "var(--eg-error)"}`,
        borderRadius: "var(--r-md)",
        boxShadow: "var(--eg-sh-lg)",
        padding: "10px 16px",
        display: "flex",
        alignItems: "center",
        gap: 10,
        fontSize: 13,
        fontWeight: 500,
        color: "var(--eg-text-1)",
        minWidth: 280,
        maxWidth: 480,
        whiteSpace: "nowrap",
      }}
    >
      <i className={isSuccess ? "ri-checkbox-circle-fill" : "ri-error-warning-fill"}
        style={{ color: isSuccess ? "var(--eg-success)" : "var(--eg-error)", fontSize: 16 }} />
      <span style={{ flex: 1, textTransform: "capitalize" }}>{content?.message}</span>
      <button onClick={closeSnackBar} style={{ background: "none", border: "none", color: "var(--eg-text-3)", cursor: "pointer", fontSize: 16, lineHeight: 1 }}>
        <i className="ri-close-line" />
      </button>
    </div>
  );
}

export function AdBanner() {
  const { isAdOpen, setIsAdOpen } = SE();
  if (!isAdOpen) return null;
  return (
    <div className="col-span-12 mb-5" style={{ position: "relative" }}>
      <Link href="https://tzmichasolutions.com" target="_blank">
        <img src="/uploads/light.png" alt="Banner"
          style={{ width: "100%", minHeight: 96, maxHeight: 208, borderRadius: "var(--r-md)", border: "1px solid var(--eg-border)", objectFit: "cover" }} />
      </Link>
      <button
        style={{
          position: "absolute", right: 6, top: 6,
          background: "var(--eg-card-bg)", border: "1px solid var(--eg-border)",
          color: "var(--eg-primary)", borderRadius: "var(--r-sm)",
          width: 26, height: 26, display: "flex", alignItems: "center", justifyContent: "center",
          cursor: "pointer", fontSize: 14,
        }}
        onClick={() => setIsAdOpen(false)}
      >
        <i className="ri-close-line" />
      </button>
    </div>
  );
}

export function WhatsAppFinderBtn({ isScraping, totalFound = 0, isFinding, stopScraping, checkWhatsapp }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
      {(totalFound > 0 || isFinding) && (
        <span style={{
          fontWeight: 700, padding: "2px 10px",
          borderRadius: "var(--r-pill)",
          border: "1px solid var(--eg-success)",
          color: "var(--eg-success)",
          fontSize: 13,
          animation: isFinding ? "eg-pulse 1.5s infinite" : "none",
        }}>{totalFound}</span>
      )}
      {isFinding ? (
        <button onClick={stopScraping} className="ti-btn ti-btn-success" style={{ fontSize: 12, padding: "5px 12px" }}>
          <div className="ti-spinner" style={{ width: 14, height: 14 }} /> Stop Finding...
        </button>
      ) : (
        <button onClick={checkWhatsapp} disabled={isScraping} className="ti-btn ti-btn-success" style={{ fontSize: 12, padding: "5px 12px" }}>
          <i className="ri-whatsapp-line" /> WhatsApp Finder
        </button>
      )}
    </div>
  );
}

export function UpgradeBanner({ type = "upgrade" }) {
  const { user, resellerContactInfo } = SE();
  const isExpiring = type === "expiring";
  return (
    <div className="col-span-12">
      <div style={{
        background: isExpiring
          ? "linear-gradient(135deg, #DC5B5B, #E5A33A)"
          : "linear-gradient(135deg, var(--eg-primary), var(--eg-accent))",
        borderRadius: "var(--r-lg)",
        padding: "20px 24px",
        border: "none",
      }}>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 12, alignItems: "center" }}>
          <div>
            <h2 style={{ fontSize: 17, fontWeight: 700, color: "#fff", display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
              <i className="ri-alert-line" />
              {isExpiring ? "Expiring Soon!" : "Upgrade to Pro"}
            </h2>
            <p style={{ fontSize: 13, color: "rgba(255,255,255,.8)" }}>
              {isExpiring
                ? `Your plan expires on ${user?.valid_till?.split("T")[0]}. Contact us to renew.`
                : "Reach out to your reseller to get your valid plan and enjoy full access!"}
            </p>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <Link href={`tel:${resellerContactInfo.phone}`} target="_blank"
              style={{ display: "flex", alignItems: "center", gap: 6, padding: "7px 14px", borderRadius: "var(--r-sm)", background: "rgba(255,255,255,.2)", color: "#fff", fontSize: 13, fontWeight: 600, border: "1px solid rgba(255,255,255,.3)" }}>
              <i className="ri-phone-line" /> Contact Now
            </Link>
            <Link href={`mailto:${resellerContactInfo.email}`} target="_blank"
              style={{ display: "flex", alignItems: "center", gap: 6, padding: "7px 14px", borderRadius: "var(--r-sm)", background: "rgba(255,255,255,.2)", color: "#fff", fontSize: 13, fontWeight: 600, border: "1px solid rgba(255,255,255,.3)" }}>
              <i className="ri-mail-line" /> Email Now
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

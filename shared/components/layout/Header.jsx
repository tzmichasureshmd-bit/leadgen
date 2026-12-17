"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useRef, useEffect } from "react";
import { SE } from "@/shared/context/AppContext";

function getPageName(pathname) {
  if (!pathname) return "Home";
  const parts = pathname.replace(/^\/dashboard\/?/, "").split("/").filter(Boolean);
  if (!parts.length) return "Home";
  return parts[parts.length - 1]
    .split("-").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
}

export default function Header({ collapsed, setCollapsed }) {
  const { localUser, handleSignOut } = SE();
  const pathname = usePathname();
  const page = getPageName(pathname);
  const [dropOpen, setDropOpen] = useState(false);
  const dropRef = useRef(null);

  useEffect(() => {
    const h = (e) => { if (dropRef.current && !dropRef.current.contains(e.target)) setDropOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const initials = (localUser?.name || "U").split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();

  return (
    <header className="eg-header">
      <div className="eg-header-inner">
        {/* Left */}
        <div className="eg-header-left">
          <button className="eg-toggle" onClick={() => setCollapsed(v => !v)} title="Toggle sidebar">
            <i className={collapsed ? "ri-menu-unfold-line" : "ri-menu-fold-line"} />
          </button>
          <div className="eg-breadcrumb">
            <span>Dashboard</span>
            <i className="ri-arrow-right-s-line eg-breadcrumb-sep" />
            <span className="eg-breadcrumb-cur">{page}</span>
          </div>
        </div>

        {/* Right */}
        <div className="eg-header-right">
          <button className="eg-hbtn" title="Notifications">
            <i className="ri-notification-3-line" />
            <span className="eg-notif-dot" />
          </button>

          <div className="eg-dropdown" ref={dropRef}>
            <button
              onClick={() => setDropOpen(v => !v)}
              style={{ display: "flex", alignItems: "center", gap: 8, padding: "4px 6px", borderRadius: 8, border: "none", background: "transparent", cursor: "pointer" }}
            >
              <div className="eg-avatar">{initials}</div>
              <div className="hidden md:block" style={{ textAlign: "left" }}>
                <p style={{ fontSize: 12, fontWeight: 600, color: "#F0F5F1", lineHeight: 1.2 }}>{localUser?.name || "User"}</p>
                <p style={{ fontSize: 11, color: "#72877A", maxWidth: 110, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{localUser?.email}</p>
              </div>
              <i className="ri-arrow-down-s-line" style={{ color: "#72877A", fontSize: 14 }} />
            </button>

            <div className={`eg-dropdown-menu${dropOpen ? "" : " hidden"}`} style={{ minWidth: 200 }}>
              <div style={{ padding: "8px 12px 8px", borderBottom: "1px solid #34443A", marginBottom: 4 }}>
                <p style={{ fontSize: 12, fontWeight: 600, color: "#F0F5F1" }}>{localUser?.name}</p>
                <p style={{ fontSize: 11, color: "#72877A" }}>{localUser?.email}</p>
              </div>
              <Link href="/dashboard/profile" className="eg-dropdown-item" onClick={() => setDropOpen(false)}>
                <i className="ri-user-line" /> Profile
              </Link>
              <div style={{ borderTop: "1px solid #34443A", marginTop: 4, paddingTop: 4 }}>
                <button onClick={() => { setDropOpen(false); handleSignOut(); }} className="eg-dropdown-item danger">
                  <i className="ri-logout-box-line" /> Sign Out
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

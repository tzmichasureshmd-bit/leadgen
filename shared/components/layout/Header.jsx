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

export default function Header({ collapsed, setCollapsed, mobileOpen, setMobileOpen }) {
  const { localUser, handleSignOut, toggleTheme, isDark, openingBrowser } = SE();
  const pathname = usePathname();
  const page = getPageName(pathname);
  const [dropOpen, setDropOpen] = useState(false);
  const dropRef = useRef(null);

  useEffect(() => {
    const h = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) setDropOpen(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const initials = (localUser?.name || "U")
    .split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();

  const handleToggle = () => {
    if (window.innerWidth <= 1024) {
      setMobileOpen?.(v => !v);
    } else {
      setCollapsed(v => !v);
    }
  };

  return (
    <header className="eg-header">

      {/* Left */}
      <div className="eg-header-left">
        <button
          className="eg-toggle"
          onClick={handleToggle}
          title="Toggle sidebar"
        >
          <i className={collapsed ? "ri-menu-unfold-line" : "ri-menu-fold-line"} />
        </button>

        <nav className="eg-breadcrumb">
          <span>Dashboard</span>
          <i className="ri-arrow-right-s-line eg-breadcrumb-sep" />
          <span className="eg-breadcrumb-cur">{page}</span>
        </nav>
      </div>

      {/* Right */}
      <div className="eg-header-right">

        {/* Browser status indicator */}
        {openingBrowser && (
          <span style={{ fontSize: 11, color: "var(--eg-warning)", display: "flex", alignItems: "center", gap: 4 }}>
            <i className="ri-chrome-line" /> Opening...
          </span>
        )}

        {/* Theme toggle */}
        <button
          className="eg-hbtn"
          onClick={toggleTheme}
          title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
        >
          <i className={isDark ? "ri-sun-line" : "ri-moon-line"} />
        </button>

        {/* Notifications */}
        <button className="eg-hbtn" title="Notifications">
          <i className="ri-notification-3-line" />
          <span className="eg-notif-dot" />
        </button>

        {/* User dropdown */}
        <div className="eg-dropdown" ref={dropRef}>
          <button className="eg-user-btn" onClick={() => setDropOpen(v => !v)}>
            <div className="eg-avatar">{initials}</div>
            <div className="eg-user-info">
              <p className="eg-user-name">{localUser?.name || "User"}</p>
              <p className="eg-user-email">{localUser?.email}</p>
            </div>
            <i className="ri-arrow-down-s-line eg-user-arrow" />
          </button>

          <div className={`eg-dropdown-menu${dropOpen ? "" : " hidden"}`}>
            <div className="eg-dropdown-header">
              <p className="eg-user-name">{localUser?.name}</p>
              <p className="eg-user-email">{localUser?.email}</p>
            </div>
            <Link
              href="/dashboard/profile"
              className="eg-dropdown-item"
              onClick={() => setDropOpen(false)}
            >
              <i className="ri-user-line" /> Profile
            </Link>
            <div className="eg-dropdown-divider" />
            <button
              onClick={toggleTheme}
              className="eg-dropdown-item"
            >
              <i className={isDark ? "ri-sun-line" : "ri-moon-line"} />
              {isDark ? "Light Mode" : "Dark Mode"}
            </button>
            <div className="eg-dropdown-divider" />
            <button
              onClick={() => { setDropOpen(false); handleSignOut(); }}
              className="eg-dropdown-item danger"
            >
              <i className="ri-logout-box-line" /> Sign Out
            </button>
          </div>
        </div>

      </div>
    </header>
  );
}

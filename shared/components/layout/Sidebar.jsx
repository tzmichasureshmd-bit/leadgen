"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useCallback } from "react";
import { SE } from "@/shared/context/AppContext";
import { menuItems } from "@/shared/data/menuItems";

export default function Sidebar({ collapsed, setCollapsed, mobileOpen, setMobileOpen }) {
  const pathname = usePathname();
  const { handleSignOut } = SE();

  // Auto-close on mobile when route changes
  useEffect(() => {
    if (mobileOpen) setMobileOpen?.(false);
  }, [pathname]);

  // Close on Escape
  useEffect(() => {
    const h = (e) => { if (e.key === "Escape" && mobileOpen) setMobileOpen?.(false); };
    document.addEventListener("keydown", h);
    return () => document.removeEventListener("keydown", h);
  }, [mobileOpen]);

  const handleNavClick = useCallback(() => {
    // Auto-close on mobile after nav click
    if (window.innerWidth <= 1024) setMobileOpen?.(false);
  }, [setMobileOpen]);

  return (
    <>
      {/* Mobile overlay — click to close */}
      {mobileOpen && (
        <div
          className="eg-sidebar-overlay"
          onClick={() => setMobileOpen?.(false)}
        />
      )}

      <aside className={`eg-sidebar${collapsed ? " collapsed" : ""}${mobileOpen ? " mobile-open" : ""}`}>

        {/* ── Logo ── */}
        <div className="eg-sidebar-logo">
          <div className="eg-logo-mark">
            <i className="ri-radar-line" />
          </div>
          <span className="eg-logo-name">Tzmicha</span>
        </div>

        {/* ── Navigation ── */}
        <nav className="eg-sidebar-nav">
          {menuItems.map(({ group, items }) => (
            <div key={group} className="eg-nav-section">
              <div className="eg-nav-group-label">{group}</div>
              {items.map(item => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    title={collapsed ? item.title : undefined}
                    className={`eg-nav-item${active ? " active" : ""}`}
                    onClick={handleNavClick}
                  >
                    <i className={`${item.icon} eg-nav-icon`} />
                    <span className="eg-nav-text">{item.title}</span>
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        {/* ── Footer ── */}
        <div className="eg-sidebar-footer">
          <Link
            href="/dashboard/profile"
            title={collapsed ? "Profile" : undefined}
            className="eg-nav-item"
            onClick={handleNavClick}
          >
            <i className="ri-user-settings-line eg-nav-icon" />
            <span className="eg-nav-text">Profile</span>
          </Link>
          <button
            onClick={() => { handleNavClick(); handleSignOut(); }}
            title={collapsed ? "Sign Out" : undefined}
            className="eg-nav-item eg-nav-signout"
          >
            <i className="ri-logout-box-line eg-nav-icon" />
            <span className="eg-nav-text">Sign Out</span>
          </button>
        </div>

      </aside>
    </>
  );
}

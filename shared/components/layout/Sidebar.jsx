"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useCallback, useRef } from "react";
import { SE } from "@/shared/context/AppContext";
import { menuItems } from "@/shared/data/menuItems";

export default function Sidebar({ collapsed, setCollapsed, mobileOpen, setMobileOpen }) {
  const pathname = usePathname();
  const { handleSignOut } = SE();
  const sidebarRef = useRef(null);
  const didAnimate = useRef(false);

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

  // GSAP entrance — runs once on mount
  useEffect(() => {
    if (didAnimate.current) return;
    didAnimate.current = true;
    const el = sidebarRef.current;
    if (!el) return;

    // Check reduced motion preference
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    import("gsap").then(({ gsap }) => {
      // Sidebar slide-in
      gsap.fromTo(el,
        { x: -20, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.45, ease: "power2.out" }
      );
      // Nav items stagger
      const items = el.querySelectorAll(".eg-nav-item");
      gsap.fromTo(items,
        { x: -12, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.3, stagger: 0.018, ease: "power1.out", delay: 0.15 }
      );
    }).catch(() => {});

    return () => {};
  }, []);

  const handleNavClick = useCallback(() => {
    if (window.innerWidth <= 1024) setMobileOpen?.(false);
  }, [setMobileOpen]);

  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="eg-sidebar-overlay"
          onClick={() => setMobileOpen?.(false)}
        />
      )}

      <aside
        ref={sidebarRef}
        className={`eg-sidebar${collapsed ? " collapsed" : ""}${mobileOpen ? " mobile-open" : ""}`}
      >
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

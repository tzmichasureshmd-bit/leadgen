"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { menuItems } from "@/shared/data/menuItems";
import { SE } from "@/shared/context/AppContext";

export default function Sidebar({ collapsed, setCollapsed }) {
  const pathname = usePathname();
  const { handleSignOut } = SE();

  return (
    <aside className={`eg-sidebar${collapsed ? " collapsed" : ""}`}>
      {/* Logo */}
      <div className="eg-sidebar-logo">
        <div className="eg-logo-icon">
          <i className="ri-radar-line" />
        </div>
        <span className="eg-logo-text">Tzmicha</span>
      </div>

      {/* Nav */}
      <div className="eg-sidebar-scroll">
        {menuItems.map(({ group, items }) => (
          <div key={group} className="eg-nav-group">
            <div className="eg-nav-label">{group}</div>
            {items.map(item => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={collapsed ? item.title : undefined}
                  className={`eg-nav-item${active ? " active" : ""}`}
                >
                  <i className={`${item.icon} eg-nav-icon`} />
                  <span className="eg-nav-text">{item.title}</span>
                </Link>
              );
            })}
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="eg-sidebar-footer">
        <Link
          href="/dashboard/profile"
          title={collapsed ? "Profile" : undefined}
          className="eg-nav-item"
        >
          <i className="ri-user-settings-line eg-nav-icon" />
          <span className="eg-nav-text">Profile</span>
        </Link>
        <button
          onClick={handleSignOut}
          title={collapsed ? "Sign Out" : undefined}
          className="eg-nav-item"
          style={{ color: "#EF6461" }}
        >
          <i className="ri-logout-box-line eg-nav-icon" />
          <span className="eg-nav-text">Sign Out</span>
        </button>
      </div>
    </aside>
  );
}

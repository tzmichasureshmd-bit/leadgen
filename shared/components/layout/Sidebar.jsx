"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { menuItems } from "@/shared/data/menuItems";

export default function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="app-sidebar sticky top-0 h-screen overflow-y-auto" id="sidebar">
      <div className="main-sidebar-header">
        <Link href="/dashboard/home" className="header-logo flex items-center gap-2 p-4">
          <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center">
            <i className="ri-radar-line text-white text-sm" />
          </div>
          <span className="font-bold text-primary text-lg">Tzmicha</span>
        </Link>
      </div>
      <div className="main-sidebar" id="sidebar-scroll">
        <nav className="main-menu-container nav nav-pills flex-column sub-open">
          <ul className="main-menu">
            {menuItems.map(({ group, items }) => (
              <li key={group} className="slide__category">
                <span className="category-name">{group}</span>
                {items.map(item => {
                  const active = pathname === item.href;
                  return (
                    <ul key={item.href}>
                      <li className={`slide ${active ? "active" : ""}`}>
                        <Link href={item.href} scroll={false} className={`side-menu__item ${active ? "active" : ""}`}>
                          <i className={`${item.icon} side-menu__icon`} />
                          <span className="side-menu__label">{item.title}</span>
                        </Link>
                      </li>
                    </ul>
                  );
                })}
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </aside>
  );
}

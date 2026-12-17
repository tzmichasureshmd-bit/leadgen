"use client";
import Link from "next/link";
import { SE } from "@/shared/context/AppContext";

export default function Header() {
  const { localUser, handleSignOut, darkMode, setDarkMode } = SE();
  return (
    <header className="app-header sticky top-0 z-[48]">
      <div className="main-header-container container-fluid">
        <div className="header-content-left">
          <div className="header-element md:px-[0.325rem]">
            <button className="sidemenu-toggle animated-arrow hor-toggle horizontal-navtoggle inline-flex items-center" type="button">
              <span />
            </button>
          </div>
        </div>
        <div className="header-content-right">
          <div className="header-element">
            <button type="button" onClick={() => { setDarkMode(!darkMode); document.documentElement.classList.toggle("dark"); }}
              className="flex items-center justify-center w-8 h-8 rounded-full hover:bg-gray-100 dark:hover:bg-white/10">
              <i className={`${darkMode ? "ri-sun-line" : "ri-moon-line"} text-lg`} />
            </button>
          </div>
          <div className="header-element">
            <div className="hs-dropdown ti-dropdown">
              <button type="button" className="hs-dropdown-toggle ti-dropdown-toggle flex items-center gap-2 px-2">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                  <i className="ri-user-line text-white text-sm" />
                </div>
                <div className="hidden md:block text-left">
                  <p className="text-sm font-semibold text-gray-800 dark:text-white leading-none">{localUser?.name || "User"}</p>
                  <p className="text-xs text-gray-400 truncate max-w-[120px]">{localUser?.email}</p>
                </div>
                <i className="ri-arrow-down-s-line text-gray-400" />
              </button>
              <ul className="hs-dropdown-menu ti-dropdown-menu hidden min-w-[160px]">
                <li>
                  <Link href="/dashboard/profile" className="ti-dropdown-item flex items-center gap-2">
                    <i className="ri-user-line" /> Profile
                  </Link>
                </li>
                <li className="border-t border-gray-100 dark:border-white/10 mt-1 pt-1">
                  <button onClick={handleSignOut} className="ti-dropdown-item flex items-center gap-2 w-full text-left text-red-500 hover:text-red-600">
                    <i className="ri-logout-box-line" /> Sign Out
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

"use client";
export const dynamic = "force-dynamic";
import Link from "next/link";
export default function PageRestricted() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="text-center max-w-md">
        <div className="w-24 h-24 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <i className="ri-lock-line text-red-500 text-5xl" />
        </div>
        <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-3">Access Restricted</h2>
        <p className="text-gray-500 mb-8">You do not have permission to access this page. Please upgrade your plan or contact support.</p>
        <div className="flex gap-3 justify-center">
          <Link href="/dashboard/home" className="ti-btn ti-btn-primary flex items-center gap-2"><i className="ri-home-line" /> Dashboard</Link>
          <a href="mailto:admin@tzmichasolutions.com" className="ti-btn ti-btn-light flex items-center gap-2"><i className="ri-mail-line" /> Support</a>
        </div>
      </div>
    </div>
  );
}

"use client";
export const dynamic = "force-dynamic";
import Link from "next/link";
export default function ComingSoon() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="text-center max-w-md">
        <div className="w-24 h-24 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <i className="ri-rocket-line text-indigo-500 text-5xl" />
        </div>
        <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-3">Coming Soon</h2>
        <p className="text-gray-500 mb-8">This feature is under development. Stay tuned for updates!</p>
        <Link href="/dashboard/home" className="ti-btn ti-btn-primary flex items-center gap-2 mx-auto w-fit">
          <i className="ri-home-line" /> Back to Dashboard
        </Link>
      </div>
    </div>
  );
}

"use client";
export const dynamic = "force-dynamic";
import Link from "next/link";
export default function ComingSoon() {
  return (
    <div style={{ minHeight:"60vh", display:"flex", alignItems:"center", justifyContent:"center" }}>
      <div style={{ textAlign:"center", maxWidth:400 }}>
        <div className="coming-soon-icon">
          <i className="ri-rocket-line" />
        </div>
        <h2 style={{ fontSize:28, fontWeight:700, color:"var(--eg-text-1)", marginBottom:8 }}>Coming Soon</h2>
        <p style={{ color:"var(--eg-text-3)", marginBottom:28, fontSize:14 }}>This feature is under development. Stay tuned for updates!</p>
        <Link href="/dashboard/home" className="ti-btn ti-btn-primary" style={{ display:"inline-flex", alignItems:"center", gap:6 }}>
          <i className="ri-home-line" /> Back to Dashboard
        </Link>
      </div>
    </div>
  );
}

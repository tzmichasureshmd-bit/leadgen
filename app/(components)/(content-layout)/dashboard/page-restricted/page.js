"use client";
export const dynamic = "force-dynamic";
import Link from "next/link";
export default function PageRestricted() {
  return (
    <div style={{ minHeight:"60vh", display:"flex", alignItems:"center", justifyContent:"center" }}>
      <div style={{ textAlign:"center", maxWidth:400 }}>
        <div style={{ width:80, height:80, background:"#DC5B5B18", borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", margin:"0 auto 20px" }}>
          <i className="ri-lock-line" style={{ color:"var(--eg-error)", fontSize:36 }} />
        </div>
        <h2 style={{ fontSize:28, fontWeight:700, color:"var(--eg-text-1)", marginBottom:8 }}>Access Restricted</h2>
        <p style={{ color:"var(--eg-text-3)", marginBottom:28, fontSize:14, lineHeight:1.6 }}>You do not have permission to access this page. Please upgrade your plan or contact support.</p>
        <div style={{ display:"flex", gap:10, justifyContent:"center" }}>
          <Link href="/dashboard/home" className="ti-btn ti-btn-primary" style={{ display:"inline-flex", alignItems:"center", gap:6 }}><i className="ri-home-line" /> Dashboard</Link>
          <a href="mailto:admin@tzmichasolutions.com" className="ti-btn ti-btn-light" style={{ display:"inline-flex", alignItems:"center", gap:6 }}><i className="ri-mail-line" /> Support</a>
        </div>
      </div>
    </div>
  );
}

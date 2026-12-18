import Link from "next/link";
export default function NotFound() {
  return (
    <html><body>
      <div style={{ minHeight:"100vh", display:"flex", alignItems:"center", justifyContent:"center", background:"var(--eg-bg)" }}>
        <div style={{ textAlign:"center", padding:32 }}>
          <h1 style={{ fontSize:96, fontWeight:900, color:"var(--eg-primary)", marginBottom:12, lineHeight:1 }}>404</h1>
          <h2 style={{ fontSize:24, fontWeight:700, color:"var(--eg-text-1)", marginBottom:8 }}>Page Not Found</h2>
          <p style={{ color:"var(--eg-text-3)", marginBottom:28 }}>The page you are looking for does not exist.</p>
          <Link href="/" style={{ display:"inline-flex", alignItems:"center", gap:6, padding:"10px 24px", background:"var(--eg-primary)", color:"#fff", borderRadius:"var(--r-xl)", fontWeight:600, fontSize:14, textDecoration:"none" }}>
            <i className="ri-home-line" /> Go Home
          </Link>
        </div>
      </div>
    </body></html>
  );
}

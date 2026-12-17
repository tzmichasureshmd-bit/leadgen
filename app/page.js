"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import axios from "@/shared/lib/axios";
import { SE } from "@/shared/context/AppContext";

const TOOLS = [
  ["ri-map-2-line", "Google Maps Scraper"],
  ["ri-store-2-line", "JustDial Scraper"],
  ["ri-building-line", "IndiaMart Scraper"],
  ["ri-mail-line", "Email Scraper"],
  ["ri-whatsapp-line", "WhatsApp Verifier"],
  ["ri-search-line", "Search Engine Scraper"],
  ["ri-phone-line", "Phone Verifier"],
  ["ri-government-line", "GST Lookup"],
];

export default function LoginPage() {
  const router = useRouter();
  const { updateLoginStatement, handleSignOut } = SE();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [errMsg, setErrMsg] = useState("");
  const [alreadyIn, setAlreadyIn] = useState(false);

  useEffect(() => { if (Cookies.get("authToken")) setAlreadyIn(true); }, []);

  const onChange = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const onSubmit = async e => {
    e.preventDefault();
    setErrMsg("");
    if (form.password.length < 6) { setErrMsg("Password must be at least 6 characters."); return; }
    setLoading(true);
    handleSignOut();
    try {
      const res = await axios.post("/api/auth/login", { email: form.email, password: form.password });
      const { success, error, user, access_token } = res.data;
      if (!success) { setErrMsg(error || "Login failed."); return; }
      try { await axios.get("/api/auth/restricted/getcureentversion_details"); } catch (_) {}
      const local_user = { name: user.name, email: user.email, token: access_token, country: user.country || "India", countryCode: user.countryCode || "91", countryISO: user.countryISO || "IN" };
      localStorage.setItem("emailTimeout", 0);
      updateLoginStatement({ token: access_token, local_user, user_verify: true, userData: user });
      router.push("/dashboard/home");
    } catch (err) {
      setErrMsg(err?.response?.data?.error || "Invalid email or password.");
    } finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", background: "#171E1B" }}>
      {/* Left panel */}
      <div style={{
        flex: "0 0 48%", background: "#26332D",
        borderRight: "1px solid #34443A",
        display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        padding: 48, position: "relative", overflow: "hidden"
      }} className="login-panel-left">
        <div style={{ position: "absolute", top: -80, right: -80, width: 280, height: 280, background: "#39BD8308", borderRadius: "50%" }} />
        <div style={{ position: "absolute", bottom: -100, left: -60, width: 220, height: 220, background: "#16865C08", borderRadius: "50%" }} />
        <div style={{ position: "relative", zIndex: 1, width: "100%", maxWidth: 380 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 32 }}>
            <div style={{ width: 48, height: 48, background: "linear-gradient(135deg,#16865C,#39BD83)", borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <i className="ri-radar-line" style={{ color: "#fff", fontSize: 24 }} />
            </div>
            <div>
              <h1 style={{ fontSize: 20, fontWeight: 700, color: "#F0F5F1" }}>Tzmicha LeadGen</h1>
              <p style={{ fontSize: 12, color: "#72877A" }}>v2.0 — Enterprise Platform</p>
            </div>
          </div>

          <h2 style={{ fontSize: 26, fontWeight: 700, color: "#F0F5F1", marginBottom: 8 }}>
            Generate Leads at Scale
          </h2>
          <p style={{ fontSize: 14, color: "#72877A", marginBottom: 28, lineHeight: 1.6 }}>
            Access 46+ scraping tools, verifiers, and CRM features to power your B2B sales pipeline.
          </p>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            {TOOLS.map(([icon, label]) => (
              <div key={label} style={{
                display: "flex", alignItems: "center", gap: 8,
                background: "#202A24", border: "1px solid #34443A",
                borderRadius: 8, padding: "9px 12px"
              }}>
                <i className={icon} style={{ color: "#39BD83", fontSize: 15, flexShrink: 0 }} />
                <span style={{ fontSize: 12, color: "#C4E9D4", fontWeight: 500 }}>{label}</span>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 24, padding: "12px 16px", background: "#202A24", border: "1px solid #34443A", borderRadius: 8, display: "flex", alignItems: "center", gap: 10 }}>
            <i className="ri-shield-check-line" style={{ color: "#39BD83", fontSize: 18 }} />
            <p style={{ fontSize: 12, color: "#72877A" }}>
              <span style={{ color: "#C4E9D4", fontWeight: 600 }}>46+ Tools</span> · 90+ API Endpoints · Real-time Scraping
            </p>
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
        <div style={{ width: "100%", maxWidth: 400 }}>
          {alreadyIn ? (
            <div style={{ textAlign: "center" }}>
              <div style={{ width: 64, height: 64, background: "#16865C22", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
                <i className="ri-checkbox-circle-fill" style={{ color: "#39BD83", fontSize: 32 }} />
              </div>
              <h2 style={{ fontSize: 20, fontWeight: 700, color: "#F0F5F1", marginBottom: 8 }}>Already Logged In</h2>
              <p style={{ fontSize: 13, color: "#72877A", marginBottom: 20 }}>You are already signed in.</p>
              <Link href="/dashboard/home" className="eg-btn eg-btn-primary eg-btn-lg" style={{ width: "100%", justifyContent: "center" }}>
                <i className="ri-dashboard-line" /> Go to Dashboard
              </Link>
            </div>
          ) : (
            <>
              <div style={{ marginBottom: 28 }}>
                <h2 style={{ fontSize: 24, fontWeight: 700, color: "#F0F5F1", marginBottom: 4 }}>Welcome back</h2>
                <p style={{ fontSize: 13, color: "#72877A" }}>Sign in to your account to continue</p>
              </div>

              {errMsg && (
                <div style={{ marginBottom: 16, padding: "10px 14px", background: "#EF646122", border: "1px solid #EF646144", borderRadius: 8, fontSize: 13, color: "#F87171", display: "flex", alignItems: "center", gap: 8 }}>
                  <i className="ri-error-warning-line" /> {errMsg}
                </div>
              )}

              <form onSubmit={onSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <div>
                  <label className="eg-label">Email Address</label>
                  <div style={{ position: "relative" }}>
                    <i className="ri-mail-line" style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#72877A", fontSize: 15 }} />
                    <input type="email" name="email" value={form.email} onChange={onChange} required
                      placeholder="admin@tzmicha.com" className="eg-input" style={{ paddingLeft: 36 }} />
                  </div>
                </div>
                <div>
                  <label className="eg-label">Password</label>
                  <div style={{ position: "relative" }}>
                    <i className="ri-lock-line" style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#72877A", fontSize: 15 }} />
                    <input type={showPass ? "text" : "password"} name="password" value={form.password} onChange={onChange} required
                      placeholder="Enter your password" className="eg-input" style={{ paddingLeft: 36, paddingRight: 40 }} />
                    <button type="button" onClick={() => setShowPass(!showPass)}
                      style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#72877A", fontSize: 16 }}>
                      <i className={showPass ? "ri-eye-line" : "ri-eye-off-line"} />
                    </button>
                  </div>
                </div>
                <button type="submit" disabled={loading} className="eg-btn eg-btn-primary eg-btn-lg"
                  style={{ width: "100%", justifyContent: "center", marginTop: 4 }}>
                  {loading
                    ? <><span className="eg-spinner" style={{ width: 16, height: 16 }} /><span>Signing in...</span></>
                    : <><i className="ri-login-box-line" /><span>Sign In</span></>
                  }
                </button>
              </form>

              <p style={{ marginTop: 20, textAlign: "center", fontSize: 12, color: "#72877A" }}>
                Need help?{" "}
                <a href="mailto:admin@tzmichasolutions.com" style={{ color: "#39BD83" }}>admin@tzmichasolutions.com</a>
              </p>
            </>
          )}
        </div>
      </div>

      <style>{`
        @media(max-width:1023px){ .login-panel-left{ display:none!important; } }
      `}</style>
    </div>
  );
}

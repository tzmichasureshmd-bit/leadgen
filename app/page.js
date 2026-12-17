"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import axios from "@/shared/lib/axios";
import { SE } from "@/shared/context/AppContext";

function LoginForm() {
  const router = useRouter();
  const { updateLoginStatement, handleSignOut } = SE();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [errMsg, setErrMsg] = useState("");
  const [alreadyIn, setAlreadyIn] = useState(false);

  useEffect(() => {
    if (Cookies.get("authToken")) setAlreadyIn(true);
  }, []);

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

  if (alreadyIn) {
    return (
      <div className="flex flex-col items-center justify-center gap-6 p-10 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl shadow-lg max-w-md w-full mx-auto">
        <div className="relative">
          <i className="ri-checkbox-circle-fill text-8xl text-indigo-400" />
          <div className="absolute inset-0 bg-indigo-200 opacity-30 rounded-full animate-ping" />
        </div>
        <h2 className="text-3xl font-bold text-gray-700">Already Logged In</h2>
        <p className="text-gray-500 text-center">You are already signed in to your account.</p>
        <Link href="/dashboard/home" className="w-full py-3 px-5 inline-flex justify-center items-center gap-2 rounded-xl font-semibold bg-gradient-to-r from-indigo-500 to-purple-600 text-white hover:from-indigo-600 hover:to-purple-700 transition-all text-base shadow-md">
          <i className="ri-dashboard-line" /> Go to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="bg-white dark:bg-bodybg rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.1)] p-8">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <i className="ri-radar-line text-white text-2xl" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Tzmicha IT Solutions</h1>
          <p className="text-sm text-gray-500 mt-1">Lead Generation Tool v2.0 — Sign In</p>
        </div>

        {errMsg && (
          <div className="mb-5 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600 flex items-center gap-2">
            <i className="ri-error-warning-line text-lg" /> {errMsg}
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-white mb-1.5">Email Address</label>
            <div className="relative">
              <i className="ri-mail-line absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input type="email" name="email" value={form.email} onChange={onChange} required placeholder="admin@tzmicha.com"
                className="pl-9 pr-4 py-2.5 block w-full border border-gray-200 rounded-xl text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:bg-bgdark dark:border-white/10 dark:text-white/70 transition-all" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-white mb-1.5">Password</label>
            <div className="relative">
              <i className="ri-lock-line absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input type={showPass ? "text" : "password"} name="password" value={form.password} onChange={onChange} required placeholder="Enter your password"
                className="pl-9 pr-10 py-2.5 block w-full border border-gray-200 rounded-xl text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:bg-bodybg dark:border-white/10 dark:text-white/70 transition-all" />
              <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                <i className={showPass ? "ri-eye-line" : "ri-eye-off-line"} />
              </button>
            </div>
          </div>
          <button type="submit" disabled={loading}
            className={`w-full py-3 px-4 inline-flex justify-center items-center gap-2 rounded-xl font-semibold bg-gradient-to-r from-indigo-500 to-purple-600 text-white hover:from-indigo-600 hover:to-purple-700 focus:outline-none transition-all text-sm shadow-md mt-2 ${loading ? "opacity-70 cursor-not-allowed" : ""}`}>
            {loading ? (
              <><div className="ti-spinner w-4 h-4" role="status" /><span>Signing in...</span></>
            ) : (
              <><i className="ri-login-box-line" /><span>Sign In</span></>
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-gray-400">
          Need help? <a href="mailto:admin@tzmichasolutions.com" className="text-indigo-500 hover:underline">admin@tzmichasolutions.com</a>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <html>
      <body>
        <div className="min-h-screen grid grid-cols-12">
          <div className="hidden lg:flex lg:col-span-6 bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 relative overflow-hidden">
            <div className="absolute inset-0 flex flex-col items-center justify-center p-12 text-white z-10">
              <div className="mb-10 text-center">
                <div className="w-20 h-20 bg-white/20 rounded-3xl flex items-center justify-center mb-6 mx-auto backdrop-blur-sm border border-white/30">
                  <i className="ri-radar-line text-white text-4xl" />
                </div>
                <h2 className="text-4xl font-bold mb-3">Tzmicha LeadGen</h2>
                <p className="text-white/80 text-lg">Advanced Lead Generation Platform v2.0</p>
              </div>
              <div className="grid grid-cols-2 gap-3 w-full max-w-sm">
                {[
                  ["ri-map-2-line","Google Maps"],["ri-store-2-line","JustDial"],
                  ["ri-building-line","IndiaMart"],["ri-mail-line","Email Scraper"],
                  ["ri-whatsapp-line","WhatsApp"],["ri-search-line","Search Engine"],
                  ["ri-facebook-line","Facebook Ads"],["ri-phone-line","Phone Scraper"],
                ].map(([icon, label]) => (
                  <div key={label} className="flex items-center gap-3 bg-white/10 rounded-xl p-3 backdrop-blur-sm border border-white/20">
                    <i className={`${icon} text-xl`} />
                    <span className="text-sm font-medium">{label}</span>
                  </div>
                ))}
              </div>
              <p className="mt-8 text-white/50 text-sm">46+ Tools · 90+ API Endpoints · Real-time Scraping</p>
            </div>
            <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-white/5 rounded-full" />
            <div className="absolute -top-10 -left-10 w-60 h-60 bg-white/5 rounded-full" />
          </div>
          <div className="col-span-12 lg:col-span-6 flex items-center justify-center p-6 bg-gray-50 dark:bg-bodybg">
            <LoginForm />
          </div>
        </div>
      </body>
    </html>
  );
}

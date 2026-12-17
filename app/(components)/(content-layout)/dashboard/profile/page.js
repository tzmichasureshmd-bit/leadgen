"use client";
export const dynamic = "force-dynamic";
import { useState, useEffect } from "react";
import { SE } from "@/shared/context/AppContext";
import { PageHeader } from "@/shared/components/ui/index";
import axios from "@/shared/lib/axios";

export default function ProfilePage() {
  const { user, localUser, handleSignOut } = SE();
  const [profile, setProfile] = useState({ name: "", email: "", phone: "", company: "" });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (user) setProfile({ name: user.name || "", email: user.email || "", phone: user.phone || "", company: user.company || "" });
  }, [user]);

  const save = async e => {
    e.preventDefault(); setSaving(true); setMsg("");
    try { await axios.post("/api/save_profile", profile); setMsg("Profile updated successfully!"); }
    catch (_) { setMsg("Failed to update profile."); } finally { setSaving(false); }
  };

  return (
    <div>
      <PageHeader currentpage="Profile" activepage="Account" mainpage="Profile" />
      <div className="grid grid-cols-12 gap-6 mt-4">
        <div className="col-span-12 xl:col-span-4">
          <div className="box text-center p-8">
            <div className="w-24 h-24 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="ri-user-line text-white text-4xl" />
            </div>
            <h3 className="text-xl font-bold text-gray-800 dark:text-white">{localUser?.name || "User"}</h3>
            <p className="text-gray-500 text-sm">{localUser?.email}</p>
            <div className="mt-4 flex flex-col gap-2 items-center">
              <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${user?.purchase_code ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>
                <i className={user?.purchase_code ? "ri-vip-crown-line" : "ri-user-line"} />
                {user?.purchase_code ? "Pro User" : "Free User"}
              </span>
              {user?.valid_till && <p className="text-xs text-gray-400">Expires: {user.valid_till.split("T")[0]}</p>}
            </div>
            <button onClick={handleSignOut} className="mt-6 ti-btn ti-btn-danger w-full flex items-center justify-center gap-2">
              <i className="ri-logout-box-line" /> Sign Out
            </button>
          </div>
        </div>
        <div className="col-span-12 xl:col-span-8">
          <div className="box">
            <div className="box-header"><h5 className="box-title">Edit Profile</h5></div>
            <div className="box-body">
              {msg && <div className={`mb-4 p-3 rounded-lg text-sm ${msg.includes("success") ? "bg-green-50 text-green-700 border border-green-200" : "bg-red-50 text-red-700 border border-red-200"}`}>{msg}</div>}
              <form onSubmit={save} className="grid grid-cols-12 gap-4">
                {[["Name","name","text","ri-user-line"],["Email","email","email","ri-mail-line"],["Phone","phone","tel","ri-phone-line"],["Company","company","text","ri-building-line"]].map(([label,name,type,icon]) => (
                  <div key={name} className="col-span-12 md:col-span-6">
                    <label className="ti-form-select-label">{label}</label>
                    <div className="relative">
                      <i className={`${icon} absolute left-3 top-1/2 -translate-y-1/2 text-gray-400`} />
                      <input type={type} value={profile[name]} onChange={e => setProfile(p => ({ ...p, [name]: e.target.value }))}
                        className="pl-9 py-2 px-3 ti-form-input w-full" placeholder={`Enter ${label.toLowerCase()}`} />
                    </div>
                  </div>
                ))}
                <div className="col-span-12">
                  <button type="submit" disabled={saving} className="ti-btn ti-btn-primary flex items-center gap-2">
                    {saving ? <><div className="ti-spinner w-4 h-4" role="status" /> Saving...</> : <><i className="ri-save-line" /> Save Changes</>}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

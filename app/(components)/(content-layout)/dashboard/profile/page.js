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
          <div className="box" style={{textAlign:"center",padding:32}}>
            <div style={{width:96,height:96,background:"linear-gradient(135deg,var(--eg-primary),var(--eg-accent))",borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 16px"}}>
              <i className="ri-user-line" style={{color:"#fff",fontSize:40}} />
            </div>
            <h3 style={{fontSize:18,fontWeight:700,color:"var(--eg-text-1)"}}>{localUser?.name || "User"}</h3>
            <p style={{color:"var(--eg-text-3)",fontSize:13}}>{localUser?.email}</p>
            <div style={{marginTop:16,display:"flex",flexDirection:"column",gap:8,alignItems:"center"}}>
              <span style={{display:"inline-flex",alignItems:"center",gap:4,padding:"4px 12px",borderRadius:"var(--r-pill)",fontSize:12,fontWeight:600,background:user?.purchase_code ? "var(--eg-accent-dim)" : "#E5A33A18",color:user?.purchase_code ? "var(--eg-success)" : "var(--eg-warning)"}}>
                <i className={user?.purchase_code ? "ri-vip-crown-line" : "ri-user-line"} />
                {user?.purchase_code ? "Pro User" : "Free User"}
              </span>
              {user?.valid_till && <p style={{fontSize:11,color:"var(--eg-text-3)"}}>Expires: {user.valid_till.split("T")[0]}</p>}
            </div>
            <button onClick={handleSignOut} className="ti-btn ti-btn-danger" style={{marginTop:24,width:"100%",justifyContent:"center"}}>
              <i className="ri-logout-box-line" /> Sign Out
            </button>
          </div>
        </div>
        <div className="col-span-12 xl:col-span-8">
          <div className="box">
            <div className="box-header"><h5 className="box-title">Edit Profile</h5></div>
            <div className="box-body">
              {msg && <div style={{marginBottom:16,padding:"10px 14px",borderRadius:"var(--r-sm)",fontSize:13,background:msg.includes("success") ? "var(--eg-accent-dim)" : "#DC5B5B18",color:msg.includes("success") ? "var(--eg-success)" : "var(--eg-error)",border:`1px solid ${msg.includes("success") ? "var(--eg-success)" : "var(--eg-error)"}30`}}>{msg}</div>}
              <form onSubmit={save} className="grid grid-cols-12 gap-4">
                {[["Name","name","text","ri-user-line"],["Email","email","email","ri-mail-line"],["Phone","phone","tel","ri-phone-line"],["Company","company","text","ri-building-line"]].map(([label,name,type,icon]) => (
                  <div key={name} className="col-span-12 md:col-span-6">
                    <label className="ti-form-select-label">{label}</label>
                    <div className="relative">
                      <i className={`${icon} absolute left-3 top-1/2 -translate-y-1/2`} style={{color:"var(--eg-text-3)"}} />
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

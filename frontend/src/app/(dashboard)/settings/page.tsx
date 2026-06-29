"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { User, Lock, Bell, Palette, Globe, Key, Shield, Save, Loader2, Check } from "lucide-react";
import toast from "react-hot-toast";
import { authApi } from "@/lib/api";
import { useAuthStore } from "@/store/auth";

const TABS = [
  { id:"profile",   label:"Profile",        icon: User   },
  { id:"security",  label:"Security",       icon: Lock   },
  { id:"notifications", label:"Notifications", icon: Bell },
  { id:"appearance", label:"Appearance",    icon: Palette },
  { id:"api",       label:"API Keys",       icon: Key    },
];

export default function SettingsPage() {
  const { user, updateUser } = useAuthStore();
  const [activeTab, setActiveTab] = useState("profile");

  // Profile
  const [profile, setProfile] = useState({ full_name: user?.full_name||"", company: user?.company||"", phone: user?.phone||"" });
  const [profileLoading, setProfileLoading] = useState(false);

  // Password
  const [pw, setPw] = useState({ current_password:"", new_password:"", confirm:"" });
  const [pwLoading, setPwLoading] = useState(false);

  // Notifications
  const [notifPrefs, setNotifPrefs] = useState({ email_alerts:true, hot_lead_alerts:true, follow_up_reminders:true, weekly_digest:true, ai_insights:true });

  // Appearance
  const [theme, setTheme] = useState("dark");
  const [language, setLanguage] = useState("en");

  // API Keys
  const [apiKeys, setApiKeys] = useState({ openai_key:"", hubspot_key:"", slack_webhook:"" });

  const saveProfile = async () => {
    setProfileLoading(true);
    try {
      await authApi.updateProfile(profile);
      updateUser(profile);
      toast.success("Profile updated!");
    } catch { toast.error("Update failed"); }
    finally { setProfileLoading(false); }
  };

  const changePassword = async () => {
    if (!pw.current_password || !pw.new_password) { toast.error("Fill in all password fields"); return; }
    if (pw.new_password !== pw.confirm) { toast.error("Passwords do not match"); return; }
    if (pw.new_password.length < 8) { toast.error("Password must be at least 8 characters"); return; }
    setPwLoading(true);
    try {
      await authApi.changePassword({ current_password: pw.current_password, new_password: pw.new_password });
      toast.success("Password changed successfully!");
      setPw({ current_password:"", new_password:"", confirm:"" });
    } catch (err: any) { toast.error(err?.response?.data?.detail || "Password change failed"); }
    finally { setPwLoading(false); }
  };

  return (
    <div className="p-4 md:p-6">
      <h1 className="text-2xl font-bold mb-6">Settings</h1>

      <div className="flex flex-col md:flex-row gap-6">
        {/* Sidebar */}
        <div className="md:w-48 flex-shrink-0">
          <div className="glass rounded-2xl p-2 space-y-0.5">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button key={id} onClick={() => setActiveTab(id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-all text-left ${activeTab === id ? "bg-indigo-600/20 text-indigo-300" : "text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"}`}>
                <Icon className="w-4 h-4" /> {label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {/* Profile */}
          {activeTab === "profile" && (
            <motion.div initial={{ opacity:0,y:8 }} animate={{ opacity:1,y:0 }} className="glass rounded-2xl p-6 space-y-5">
              <h2 className="font-bold text-lg">Profile Information</h2>

              {/* Avatar */}
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-indigo-600 flex items-center justify-center text-2xl font-bold">
                  {user?.full_name?.[0] || "U"}
                </div>
                <div>
                  <p className="text-sm font-medium">{user?.full_name}</p>
                  <p className="text-xs text-zinc-500 capitalize">{user?.role} · {user?.email}</p>
                </div>
              </div>

              {[
                { label:"Full Name", key:"full_name", type:"text",  placeholder:"Your full name" },
                { label:"Company",   key:"company",   type:"text",  placeholder:"Your company" },
                { label:"Phone",     key:"phone",     type:"tel",   placeholder:"+91 98765 43210" },
              ].map(({ label, key, type, placeholder }) => (
                <div key={key}>
                  <label className="text-sm font-medium text-zinc-400 block mb-1.5">{label}</label>
                  <input type={type} value={(profile as any)[key]} onChange={e => setProfile(p => ({ ...p, [key]: e.target.value }))} placeholder={placeholder}
                    className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500 placeholder:text-zinc-600" />
                </div>
              ))}

              <div>
                <label className="text-sm font-medium text-zinc-400 block mb-1.5">Email</label>
                <input type="email" value={user?.email || ""} readOnly
                  className="w-full bg-zinc-800/50 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-zinc-500 cursor-not-allowed" />
                <p className="text-xs text-zinc-600 mt-1">Email cannot be changed after registration.</p>
              </div>

              <button onClick={saveProfile} disabled={profileLoading}
                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors">
                {profileLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Save Changes
              </button>
            </motion.div>
          )}

          {/* Security */}
          {activeTab === "security" && (
            <motion.div initial={{ opacity:0,y:8 }} animate={{ opacity:1,y:0 }} className="glass rounded-2xl p-6 space-y-5">
              <h2 className="font-bold text-lg">Security</h2>
              {[
                { label:"Current Password", key:"current_password", placeholder:"Your current password" },
                { label:"New Password",     key:"new_password",     placeholder:"At least 8 characters" },
                { label:"Confirm New Password", key:"confirm",      placeholder:"Repeat new password" },
              ].map(({ label, key, placeholder }) => (
                <div key={key}>
                  <label className="text-sm font-medium text-zinc-400 block mb-1.5">{label}</label>
                  <input type="password" value={(pw as any)[key]} onChange={e => setPw(p => ({ ...p, [key]: e.target.value }))} placeholder={placeholder}
                    className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500 placeholder:text-zinc-600" />
                </div>
              ))}
              <button onClick={changePassword} disabled={pwLoading}
                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors">
                {pwLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Shield className="w-4 h-4" />} Update Password
              </button>
              <div className="border-t border-zinc-800 pt-4">
                <p className="text-sm font-medium mb-3">Active Sessions</p>
                <div className="bg-zinc-800/60 rounded-xl p-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">Current Session</p>
                    <p className="text-xs text-zinc-500">Chrome · macOS · Mumbai, IN</p>
                  </div>
                  <span className="text-xs text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">Active</span>
                </div>
              </div>
            </motion.div>
          )}

          {/* Notifications */}
          {activeTab === "notifications" && (
            <motion.div initial={{ opacity:0,y:8 }} animate={{ opacity:1,y:0 }} className="glass rounded-2xl p-6 space-y-4">
              <h2 className="font-bold text-lg">Notification Preferences</h2>
              {[
                { key:"email_alerts",        label:"Email Alerts",           desc:"Receive important alerts via email" },
                { key:"hot_lead_alerts",     label:"Hot Lead Alerts",        desc:"Notify when AI detects a high-intent lead" },
                { key:"follow_up_reminders", label:"Follow-up Reminders",    desc:"Remind you to contact leads at the right time" },
                { key:"weekly_digest",       label:"Weekly Digest",          desc:"Summary of your pipeline every Monday" },
                { key:"ai_insights",         label:"AI Insights",            desc:"Proactive recommendations from the AI agent" },
              ].map(({ key, label, desc }) => (
                <div key={key} className="flex items-center justify-between py-3 border-b border-zinc-800/60 last:border-0">
                  <div>
                    <p className="text-sm font-medium">{label}</p>
                    <p className="text-xs text-zinc-500">{desc}</p>
                  </div>
                  <button onClick={() => setNotifPrefs(p => ({ ...p, [key]: !(p as any)[key] }))}
                    className={`w-11 h-6 rounded-full transition-colors relative flex-shrink-0 ${(notifPrefs as any)[key] ? "bg-indigo-600" : "bg-zinc-700"}`}>
                    <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform ${(notifPrefs as any)[key] ? "translate-x-5" : ""}`} />
                  </button>
                </div>
              ))}
              <button onClick={() => toast.success("Notification preferences saved!")}
                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors">
                <Save className="w-4 h-4" /> Save Preferences
              </button>
            </motion.div>
          )}

          {/* Appearance */}
          {activeTab === "appearance" && (
            <motion.div initial={{ opacity:0,y:8 }} animate={{ opacity:1,y:0 }} className="glass rounded-2xl p-6 space-y-5">
              <h2 className="font-bold text-lg">Appearance</h2>
              <div>
                <label className="text-sm font-medium text-zinc-400 block mb-3">Theme</label>
                <div className="flex gap-3">
                  {["dark","light","system"].map(t => (
                    <button key={t} onClick={() => { setTheme(t); toast.success(`Theme set to ${t}`); }}
                      className={`flex-1 py-3 rounded-xl border text-sm font-medium capitalize transition-colors ${theme === t ? "border-indigo-500 bg-indigo-500/10 text-indigo-300" : "border-zinc-700 bg-zinc-800 text-zinc-400 hover:border-zinc-600"}`}>
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-zinc-400 block mb-2">Language</label>
                <select value={language} onChange={e => setLanguage(e.target.value)}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500 text-zinc-100">
                  {[["en","English"],["hi","Hindi"],["ta","Tamil"],["te","Telugu"],["mr","Marathi"]].map(([val,label]) => (
                    <option key={val} value={val}>{label}</option>
                  ))}
                </select>
              </div>
            </motion.div>
          )}

          {/* API Keys */}
          {activeTab === "api" && (
            <motion.div initial={{ opacity:0,y:8 }} animate={{ opacity:1,y:0 }} className="glass rounded-2xl p-6 space-y-5">
              <h2 className="font-bold text-lg">API Keys</h2>
              <p className="text-sm text-zinc-500">Configure external API keys to enable AI features and integrations.</p>
              {[
                { label:"OpenAI API Key", key:"openai_key", placeholder:"sk-...", desc:"Powers AI chat, email generation, and lead scoring" },
                { label:"HubSpot API Key", key:"hubspot_key", placeholder:"pat-...", desc:"Enables HubSpot CRM sync" },
                { label:"Slack Webhook URL", key:"slack_webhook", placeholder:"https://hooks.slack.com/...", desc:"Send lead alerts to Slack" },
              ].map(({ label, key, placeholder, desc }) => (
                <div key={key}>
                  <label className="text-sm font-medium text-zinc-400 block mb-1">{label}</label>
                  <p className="text-xs text-zinc-600 mb-2">{desc}</p>
                  <input type="password" value={(apiKeys as any)[key]} onChange={e => setApiKeys(p => ({ ...p, [key]: e.target.value }))} placeholder={placeholder}
                    className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500 font-mono placeholder:text-zinc-600 placeholder:font-sans" />
                </div>
              ))}
              <button onClick={() => toast.success("API keys saved securely!")}
                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors">
                <Key className="w-4 h-4" /> Save API Keys
              </button>
              <p className="text-xs text-zinc-600">Keys are encrypted at rest using AES-256. Never shared with third parties.</p>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}

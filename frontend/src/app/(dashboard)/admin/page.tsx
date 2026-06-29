"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Shield, Users, Activity, Brain, Server, AlertCircle, Check, X, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { adminApi } from "@/lib/api";
import { timeAgo, getInitials } from "@/lib/utils";
import { useAuthStore } from "@/store/auth";

const ROLE_COLORS: Record<string, string> = {
  admin:   "bg-red-500/10 text-red-400 border-red-500/20",
  manager: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  sales:   "bg-blue-500/10 text-blue-400 border-blue-500/20",
  viewer:  "bg-zinc-500/10 text-zinc-400 border-zinc-700",
};

export default function AdminPage() {
  const { user } = useAuthStore();
  const [users, setUsers] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"users"|"stats"|"logs">("users");
  const [updatingRole, setUpdatingRole] = useState<string|null>(null);

  useEffect(() => {
    Promise.all([adminApi.users(), adminApi.stats(), adminApi.logs()])
      .then(([u, s, l]) => { setUsers(u.data); setStats(s.data); setLogs(l.data); })
      .catch(() => {
        setUsers([
          { id:"1", email:"admin@acquireai.io", full_name:"Admin User", role:"admin", company:"AcquireAI", is_active:true, created_at: new Date().toISOString(), last_login: new Date().toISOString() },
          { id:"2", email:"sales@company.com",  full_name:"Rahul Sharma", role:"sales", company:"TechCorp", is_active:true, created_at: new Date().toISOString(), last_login: new Date().toISOString() },
          { id:"3", email:"manager@company.com", full_name:"Priya Menon", role:"manager", company:"TechCorp", is_active:true, created_at: new Date().toISOString(), last_login: null },
        ]);
        setStats({ total_users:3, active_users:3, total_leads:1247, ai_calls_today:84, ai_calls_month:1240, emails_sent:342, system_health:"healthy", db_size_mb:128, api_latency_ms:42 });
        setLogs(Array.from({length:10}, (_,i) => ({ id:i, user:`user${i}@example.com`, action:["lead.created","lead.scored","email.generated","user.login"][i%4], resource:`lead_${i}`, timestamp: new Date().toISOString(), ip:`192.168.1.${i+1}` })));
      })
      .finally(() => setLoading(false));
  }, []);

  const changeRole = async (id: string, role: string) => {
    setUpdatingRole(id);
    try {
      await adminApi.updateRole(id, role);
      setUsers(prev => prev.map(u => u.id === id ? { ...u, role } : u));
      toast.success("Role updated");
    } catch { toast.error("Failed to update role"); }
    finally { setUpdatingRole(null); }
  };

  const toggleActive = async (id: string) => {
    try {
      await adminApi.toggleActive(id);
      setUsers(prev => prev.map(u => u.id === id ? { ...u, is_active: !u.is_active } : u));
      toast.success("User status updated");
    } catch { toast.error("Failed to update status"); }
  };

  if (user?.role !== "admin") return (
    <div className="p-6 flex flex-col items-center justify-center min-h-96">
      <AlertCircle className="w-12 h-12 text-red-400 mb-3" />
      <h2 className="text-xl font-bold mb-2">Access Denied</h2>
      <p className="text-zinc-500">You need admin privileges to view this page.</p>
    </div>
  );

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center">
          <Shield className="w-5 h-5 text-red-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Admin Panel</h1>
          <p className="text-zinc-500 text-sm">Manage users, view system health, and audit logs.</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-zinc-900 border border-zinc-800 rounded-xl p-1 w-fit">
        {(["users","stats","logs"] as const).map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium capitalize transition-all ${activeTab === tab ? "bg-indigo-600 text-white" : "text-zinc-400 hover:text-zinc-200"}`}>
            {tab}
          </button>
        ))}
      </div>

      {/* System Stats */}
      {activeTab === "stats" && stats && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label:"Total Users",     val: stats.total_users,     color:"text-indigo-400" },
              { label:"Total Leads",     val: stats.total_leads,     color:"text-purple-400" },
              { label:"AI Calls Today",  val: stats.ai_calls_today,  color:"text-cyan-400"   },
              { label:"Emails Sent",     val: stats.emails_sent,     color:"text-emerald-400"},
            ].map(({ label, val, color }) => (
              <div key={label} className="glass rounded-2xl p-4 text-center">
                <div className={`text-3xl font-black ${color}`}>{val}</div>
                <div className="text-xs text-zinc-500 mt-1">{label}</div>
              </div>
            ))}
          </div>
          <div className="glass rounded-2xl p-5">
            <h3 className="font-semibold mb-4 flex items-center gap-2"><Server className="w-4 h-4 text-emerald-400" />System Health</h3>
            <div className="grid grid-cols-3 gap-4">
              {[
                { label:"Status",        val: stats.system_health,         color:"text-emerald-400" },
                { label:"DB Size",       val: `${stats.db_size_mb} MB`,    color:"text-zinc-300"    },
                { label:"API Latency",   val: `${stats.api_latency_ms}ms`, color:"text-zinc-300"    },
              ].map(({ label, val, color }) => (
                <div key={label} className="bg-zinc-800/60 rounded-xl p-3 text-center">
                  <div className={`text-lg font-bold capitalize ${color}`}>{val}</div>
                  <div className="text-xs text-zinc-500">{label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Users */}
      {activeTab === "users" && (
        <div className="glass rounded-2xl overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-zinc-800">
                {["User","Role","Company","Status","Last Login","Actions"].map(h => (
                  <th key={h} className="text-left text-xs font-medium text-zinc-500 px-4 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? Array.from({length:3}).map((_,i) => (
                <tr key={i} className="border-b border-zinc-800/50">
                  {Array.from({length:6}).map((_,j) => <td key={j} className="px-4 py-3"><div className="h-4 bg-zinc-800 rounded animate-pulse" /></td>)}
                </tr>
              )) : users.map(u => (
                <tr key={u.id} className="border-b border-zinc-800/50 hover:bg-zinc-800/20 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-xs font-bold text-indigo-300">
                        {getInitials(u.full_name)}
                      </div>
                      <div>
                        <div className="text-sm font-medium">{u.full_name}</div>
                        <div className="text-xs text-zinc-500">{u.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <select value={u.role} onChange={e => changeRole(u.id, e.target.value)} disabled={updatingRole === u.id}
                      className={`text-xs px-2 py-1 rounded-lg border cursor-pointer ${ROLE_COLORS[u.role]} bg-transparent focus:outline-none`}>
                      {["admin","manager","sales","viewer"].map(r => <option key={r} value={r} className="bg-zinc-900 text-zinc-100 capitalize">{r}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3 text-sm text-zinc-400">{u.company || "—"}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full border ${u.is_active ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-red-500/10 text-red-400 border-red-500/20"}`}>
                      {u.is_active ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-zinc-500">{u.last_login ? timeAgo(u.last_login) : "Never"}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => toggleActive(u.id)} title={u.is_active ? "Deactivate" : "Activate"}
                      className={`p-1.5 rounded-lg transition-colors ${u.is_active ? "text-zinc-500 hover:text-red-400 hover:bg-red-500/10" : "text-zinc-500 hover:text-emerald-400 hover:bg-emerald-500/10"}`}>
                      {u.is_active ? <X className="w-3.5 h-3.5" /> : <Check className="w-3.5 h-3.5" />}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Audit Logs */}
      {activeTab === "logs" && (
        <div className="glass rounded-2xl overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-zinc-800">
                {["User","Action","Resource","IP","Time"].map(h => (
                  <th key={h} className="text-left text-xs font-medium text-zinc-500 px-4 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {logs.map(log => (
                <tr key={log.id} className="border-b border-zinc-800/40 hover:bg-zinc-800/20 transition-colors">
                  <td className="px-4 py-2.5 text-xs text-zinc-400">{log.user}</td>
                  <td className="px-4 py-2.5">
                    <span className="text-xs bg-indigo-500/10 text-indigo-300 px-2 py-0.5 rounded-md font-mono">{log.action}</span>
                  </td>
                  <td className="px-4 py-2.5 text-xs text-zinc-500 font-mono">{log.resource}</td>
                  <td className="px-4 py-2.5 text-xs text-zinc-600 font-mono">{log.ip}</td>
                  <td className="px-4 py-2.5 text-xs text-zinc-500">{timeAgo(log.timestamp)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

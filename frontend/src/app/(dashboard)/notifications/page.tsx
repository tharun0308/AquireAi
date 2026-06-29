"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Bell, BellOff, Check, CheckCheck, Brain, TrendingUp, RefreshCw, Zap, Globe, AlertCircle } from "lucide-react";
import toast from "react-hot-toast";
import { notificationsApi } from "@/lib/api";
import { timeAgo } from "@/lib/utils";
import type { Notification } from "@/types";

const TYPE_META: Record<string, { icon: any; color: string; bg: string }> = {
  lead_scored:    { icon: Brain,      color: "text-indigo-400", bg: "bg-indigo-500/10" },
  follow_up:      { icon: RefreshCw,  color: "text-yellow-400", bg: "bg-yellow-500/10" },
  lead_converted: { icon: TrendingUp, color: "text-emerald-400",bg: "bg-emerald-500/10"},
  crm_sync:       { icon: Globe,      color: "text-cyan-400",   bg: "bg-cyan-500/10"   },
  ai_insight:     { icon: Zap,        color: "text-purple-400", bg: "bg-purple-500/10" },
  system:         { icon: AlertCircle,color: "text-zinc-400",   bg: "bg-zinc-500/10"   },
};

export default function NotificationsPage() {
  const [notifs, setNotifs] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    notificationsApi.list()
      .then(r => setNotifs(r.data))
      .catch(() => setNotifs([
        { id:"1", type:"lead_scored",    title:"Hot lead detected!", body:"Rahul Sharma (TechCorp) scored 92/100. Recommend immediate outreach.", is_read:false, created_at:"2024-11-28T09:00:00Z" },
        { id:"2", type:"follow_up",      title:"Follow-up reminder", body:"3 leads haven't been contacted in 7+ days.", is_read:false, created_at:"2024-11-28T08:30:00Z" },
        { id:"3", type:"lead_converted", title:"Deal Won! 🎉", body:"Priya Menon converted to customer. Revenue: ₹2,40,000.", is_read:true, created_at:"2024-11-27T16:00:00Z" },
        { id:"4", type:"crm_sync",       title:"CRM sync complete", body:"23 new leads imported from HubSpot.", is_read:true, created_at:"2024-11-27T14:00:00Z" },
        { id:"5", type:"ai_insight",     title:"AI Insight", body:"Q4 budget cycle detected – 8 enterprise prospects showing buying signals.", is_read:false, created_at:"2024-11-27T10:00:00Z" },
        { id:"6", type:"lead_scored",    title:"Batch scoring complete", body:"47 leads scored. 12 qualify as hot leads (score >75).", is_read:true, created_at:"2024-11-26T15:00:00Z" },
      ]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const markRead = async (id: string) => {
    await notificationsApi.markRead(id).catch(() => {});
    setNotifs(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
  };

  const markAllRead = async () => {
    await notificationsApi.markAllRead().catch(() => {});
    setNotifs(prev => prev.map(n => ({ ...n, is_read: true })));
    toast.success("All notifications marked as read");
  };

  const unread = notifs.filter(n => !n.is_read).length;

  return (
    <div className="p-4 md:p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Notifications</h1>
          <p className="text-zinc-500 text-sm">{unread} unread notification{unread !== 1 ? "s" : ""}</p>
        </div>
        {unread > 0 && (
          <button onClick={markAllRead} className="flex items-center gap-2 text-sm text-zinc-400 hover:text-white bg-zinc-800 hover:bg-zinc-700 px-3 py-2 rounded-xl transition-colors">
            <CheckCheck className="w-3.5 h-3.5" /> Mark all read
          </button>
        )}
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({length:5}).map((_,i) => <div key={i} className="glass rounded-2xl h-20 animate-pulse" />)}
        </div>
      ) : notifs.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <BellOff className="w-12 h-12 text-zinc-700 mb-3" />
          <p className="font-medium text-zinc-400">No notifications</p>
          <p className="text-sm text-zinc-600 mt-1">You're all caught up!</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifs.map((n, i) => {
            const meta = TYPE_META[n.type] || TYPE_META.system;
            return (
              <motion.div key={n.id} initial={{ opacity:0,x:-10 }} animate={{ opacity:1,x:0 }} transition={{ delay: i*0.05 }}
                onClick={() => !n.is_read && markRead(n.id)}
                className={`glass rounded-2xl p-4 flex items-start gap-3 cursor-pointer transition-colors hover:border-zinc-700 ${!n.is_read ? "border-l-2 border-l-indigo-500" : ""}`}>
                <div className={`w-9 h-9 rounded-xl ${meta.bg} flex items-center justify-center flex-shrink-0 mt-0.5`}>
                  <meta.icon className={`w-4 h-4 ${meta.color}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className={`text-sm font-medium ${n.is_read ? "text-zinc-300" : "text-white"}`}>{n.title}</p>
                    <span className="text-xs text-zinc-600 whitespace-nowrap flex-shrink-0">{timeAgo(n.created_at)}</span>
                  </div>
                  <p className="text-xs text-zinc-500 mt-0.5 leading-relaxed">{n.body}</p>
                </div>
                {!n.is_read && <div className="w-2 h-2 bg-indigo-500 rounded-full mt-1.5 flex-shrink-0" />}
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}

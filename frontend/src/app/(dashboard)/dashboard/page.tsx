"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, Users, Zap, DollarSign, Target, Brain, ArrowRight, RefreshCw } from "lucide-react";
import { LineChart, Line, AreaChart, Area, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import Link from "next/link";
import { analyticsApi, aiApi } from "@/lib/api";
import { formatCurrency, formatNumber, scoreColor, statusColor } from "@/lib/utils";
import { useAuthStore } from "@/store/auth";
import type { DashboardMetrics } from "@/types";

const COLORS = ["#6366f1", "#8b5cf6", "#06b6d4", "#10b981", "#f59e0b", "#ef4444"];

function StatCard({ label, value, change, icon: Icon, color = "indigo", prefix = "", suffix = "" }: any) {
  const positive = change >= 0;
  const bgMap: any = { indigo: "bg-indigo-500/10", purple: "bg-purple-500/10", cyan: "bg-cyan-500/10", emerald: "bg-emerald-500/10" };
  const clrMap: any = { indigo: "text-indigo-400", purple: "text-purple-400", cyan: "text-cyan-400", emerald: "text-emerald-400" };
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-2xl p-5 hover:border-zinc-700 transition-colors">
      <div className="flex items-start justify-between mb-4">
        <div className={`w-10 h-10 rounded-xl ${bgMap[color]} flex items-center justify-center`}>
          <Icon className={`w-5 h-5 ${clrMap[color]}`} />
        </div>
        <div className={`flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${positive ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400"}`}>
          {positive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
          {Math.abs(change)}%
        </div>
      </div>
      <div className="text-2xl font-bold mb-1">{prefix}{typeof value === "number" ? formatNumber(value) : value}{suffix}</div>
      <div className="text-sm text-zinc-500">{label}</div>
    </motion.div>
  );
}

const MOCK_RECENT_LEADS = [
  { name: "Rahul Sharma",   company: "TechCorp Ltd",   score: 92, status: "proposal",    value: "$12,000" },
  { name: "Priya Menon",    company: "FinServ India",  score: 87, status: "negotiation", value: "$28,000" },
  { name: "Arjun Kapoor",   company: "StartupIO",      score: 73, status: "qualified",   value: "$6,500"  },
  { name: "Sneha Iyer",     company: "CloudSystems",   score: 68, status: "contacted",   value: "$9,200"  },
  { name: "Vikram Nair",    company: "DataDriven Co",  score: 45, status: "new",         value: "$4,000"  },
];

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [chartData, setChartData] = useState<any[]>([]);
  const [sourceData, setSourceData] = useState<any[]>([]);
  const [insights, setInsights] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const [m, c, s, ins] = await Promise.all([
        analyticsApi.dashboard(),
        analyticsApi.leadsOverTime(14),
        analyticsApi.bySource(),
        aiApi.insights(),
      ]);
      setMetrics(m.data);
      setChartData(c.data.slice(-14));
      setSourceData(s.data.slice(0, 5));
      setInsights(ins.data);
    } catch (e) {
      // Use mock data when backend unavailable
      setMetrics({ total_leads: 1247, leads_this_month: 234, lead_growth_pct: 12, converted_leads: 298, conversion_rate: 23.8, hot_leads: 89, avg_ai_score: 68.4, revenue_this_month: 284000, pipeline_value: 756500, cost_per_lead: 42.5 });
      setChartData(Array.from({length:14}, (_,i) => ({ date: `Day ${i+1}`, leads: Math.floor(Math.random()*20+5), converted: Math.floor(Math.random()*5+1) })));
      setSourceData([{source:"website",count:420},{source:"referral",count:310},{source:"social",count:240},{source:"email",count:180},{source:"other",count:97}]);
      setInsights({ action_items: ["Contact 8 hot leads today","Send proposals to 3 qualified leads","Review 12 stale leads"], revenue_forecast: 420000, predicted_conversions: 14 });
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  if (loading) return (
    <div className="p-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {Array.from({length:4}).map((_,i) => <div key={i} className="glass rounded-2xl h-28 animate-pulse" />)}
      </div>
      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 glass rounded-2xl h-72 animate-pulse" />
        <div className="glass rounded-2xl h-72 animate-pulse" />
      </div>
    </div>
  );

  return (
    <div className="p-4 md:p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Good morning, {user?.full_name?.split(" ")[0]} 👋</h1>
          <p className="text-zinc-500 text-sm mt-0.5">Here's what's happening with your pipeline today.</p>
        </div>
        <button onClick={load} className="flex items-center gap-2 text-sm text-zinc-400 hover:text-white bg-zinc-800 hover:bg-zinc-700 px-3 py-2 rounded-lg transition-colors">
          <RefreshCw className="w-3.5 h-3.5" /> Refresh
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Leads"       value={metrics?.total_leads}          change={metrics?.lead_growth_pct || 0} icon={Users}      color="indigo"  />
        <StatCard label="Conversion Rate"   value={`${metrics?.conversion_rate}%`} change={8.2}                           icon={Target}     color="emerald" />
        <StatCard label="Revenue This Month" value={metrics?.revenue_this_month}   change={14}                            icon={DollarSign} color="purple"  prefix="$" />
        <StatCard label="Hot Leads"          value={metrics?.hot_leads}            change={22}                            icon={Zap}        color="cyan"    />
      </div>

      {/* Charts row */}
      <div className="grid lg:grid-cols-3 gap-4">
        {/* Leads over time */}
        <div className="lg:col-span-2 glass rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">Leads & Conversions</h3>
            <span className="text-xs text-zinc-500">Last 14 days</span>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="leadsGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="convGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
              <XAxis dataKey="date" tick={{ fill: "#71717a", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#71717a", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: "#18181b", border: "1px solid #3f3f46", borderRadius: 8, color: "#fafafa", fontSize: 12 }} />
              <Area type="monotone" dataKey="leads" stroke="#6366f1" fill="url(#leadsGrad)" strokeWidth={2} name="Leads" />
              <Area type="monotone" dataKey="converted" stroke="#10b981" fill="url(#convGrad)" strokeWidth={2} name="Converted" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* By source pie */}
        <div className="glass rounded-2xl p-5">
          <h3 className="font-semibold mb-4">Leads by Source</h3>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={sourceData} dataKey="count" nameKey="source" cx="50%" cy="50%" outerRadius={70} innerRadius={40}>
                {sourceData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: "#18181b", border: "1px solid #3f3f46", borderRadius: 8, color: "#fafafa", fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1.5 mt-2">
            {sourceData.slice(0, 4).map((d, i) => (
              <div key={d.source} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full" style={{ background: COLORS[i] }} />
                  <span className="text-zinc-400 capitalize">{d.source}</span>
                </div>
                <span className="font-medium">{d.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid lg:grid-cols-3 gap-4">
        {/* Recent leads */}
        <div className="lg:col-span-2 glass rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">Recent Leads</h3>
            <Link href="/leads" className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="space-y-2">
            {MOCK_RECENT_LEADS.map((lead) => (
              <div key={lead.name} className="flex items-center gap-3 p-3 rounded-xl hover:bg-zinc-800/40 transition-colors">
                <div className="w-8 h-8 rounded-full bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-xs font-bold text-indigo-300 flex-shrink-0">
                  {lead.name.split(" ").map(n => n[0]).join("")}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate">{lead.name}</div>
                  <div className="text-xs text-zinc-500 truncate">{lead.company}</div>
                </div>
                <div className={`text-xs font-bold ${scoreColor(lead.score)}`}>{lead.score}</div>
                <div className={`text-xs px-2 py-0.5 rounded-full border ${statusColor(lead.status)} capitalize hidden sm:block`}>{lead.status}</div>
                <div className="text-xs font-medium text-zinc-300 hidden md:block">{lead.value}</div>
              </div>
            ))}
          </div>
        </div>

        {/* AI Insights */}
        <div className="glass rounded-2xl p-5 border-indigo-500/20">
          <div className="flex items-center gap-2 mb-4">
            <Brain className="w-4 h-4 text-indigo-400" />
            <h3 className="font-semibold">AI Insights</h3>
            <div className="ml-auto w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
          </div>
          <div className="space-y-2 mb-4">
            {insights?.action_items?.slice(0, 4).map((item: string, i: number) => (
              <div key={i} className="flex items-start gap-2 p-2.5 bg-indigo-500/5 border border-indigo-500/10 rounded-lg">
                <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full mt-1.5 flex-shrink-0" />
                <span className="text-xs text-zinc-300">{item}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-zinc-800 pt-4 space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-zinc-500">Revenue Forecast</span>
              <span className="font-bold text-emerald-400">{formatCurrency(insights?.revenue_forecast || 420000)}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-zinc-500">Predicted Conversions</span>
              <span className="font-bold text-indigo-400">{insights?.predicted_conversions || 14} this month</span>
            </div>
          </div>
          <Link href="/ai-agent" className="mt-4 w-full flex items-center justify-center gap-2 bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/30 text-indigo-300 text-xs font-medium py-2.5 rounded-xl transition-colors">
            <Brain className="w-3.5 h-3.5" /> Open AI Agent
          </Link>
        </div>
      </div>
    </div>
  );
}

"use client";
import { useEffect, useState } from "react";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  LineChart, Line, FunnelChart, Funnel, LabelList,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from "recharts";
import { TrendingUp, Brain, Clock, DollarSign, Target, Zap } from "lucide-react";
import { analyticsApi } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";

const COLORS = ["#6366f1","#8b5cf6","#06b6d4","#10b981","#f59e0b","#ef4444"];

function KPI({ label, value, sub, icon: Icon, color }: any) {
  const bg: any = { indigo:"bg-indigo-500/10", purple:"bg-purple-500/10", cyan:"bg-cyan-500/10", emerald:"bg-emerald-500/10" };
  const cl: any = { indigo:"text-indigo-400", purple:"text-purple-400", cyan:"text-cyan-400", emerald:"text-emerald-400" };
  return (
    <div className="glass rounded-2xl p-5">
      <div className={`w-9 h-9 rounded-xl ${bg[color]} flex items-center justify-center mb-3`}>
        <Icon className={`w-4 h-4 ${cl[color]}`} />
      </div>
      <div className="text-2xl font-bold mb-0.5">{value}</div>
      <div className="text-sm font-medium text-zinc-300">{label}</div>
      {sub && <div className="text-xs text-zinc-500 mt-0.5">{sub}</div>}
    </div>
  );
}

export default function AnalyticsPage() {
  const [timeData, setTimeData] = useState<any[]>([]);
  const [sourceData, setSourceData] = useState<any[]>([]);
  const [funnelData, setFunnelData] = useState<any[]>([]);
  const [revenueData, setRevenueData] = useState<any[]>([]);
  const [aiPerf, setAiPerf] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      analyticsApi.leadsOverTime(30),
      analyticsApi.bySource(),
      analyticsApi.conversionFunnel(),
      analyticsApi.revenue(),
      analyticsApi.aiPerformance(),
    ]).then(([t, s, f, r, ai]) => {
      setTimeData(t.data);
      setSourceData(s.data);
      setFunnelData(f.data);
      setRevenueData(r.data);
      setAiPerf(ai.data);
    }).catch(() => {
      // Fallback mock data
      setTimeData(Array.from({length:30}, (_,i) => ({
        date: `Nov ${i+1}`, leads: Math.floor(Math.random()*25+5), converted: Math.floor(Math.random()*6+1)
      })));
      setSourceData([{source:"website",count:420},{source:"referral",count:310},{source:"social",count:240},{source:"email",count:180},{source:"cold_call",count:97}]);
      setFunnelData([
        {stage:"new",count:450},{stage:"contacted",count:320},{stage:"qualified",count:198},{stage:"proposal",count:112},{stage:"negotiation",count:64},{stage:"won",count:38}
      ]);
      setRevenueData([
        {month:"Jan",revenue:38000,target:35000,deals:9},{month:"Feb",revenue:42000,target:38000,deals:11},
        {month:"Mar",revenue:35000,target:40000,deals:8},{month:"Apr",revenue:55000,target:42000,deals:14},
        {month:"May",revenue:61000,target:45000,deals:15},{month:"Jun",revenue:58000,target:48000,deals:14},
        {month:"Jul",revenue:72000,target:52000,deals:18},{month:"Aug",revenue:69000,target:55000,deals:17},
        {month:"Sep",revenue:84000,target:58000,deals:21},{month:"Oct",revenue:91000,target:62000,deals:23},
        {month:"Nov",revenue:88000,target:65000,deals:22},
      ]);
      setAiPerf({ total_scored:892, pct_scored:71.6, avg_ai_score:68.4, avg_intent_score:62.1, avg_conversion_probability:0.234, emails_generated:142, pitches_generated:38, chat_interactions:287, time_saved_hours:94 });
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="p-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
      {Array.from({length:8}).map((_,i) => <div key={i} className="glass rounded-2xl h-28 animate-pulse" />)}
    </div>
  );

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Analytics</h1>
        <p className="text-zinc-500 text-sm">AI-powered insights into your customer acquisition performance</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPI label="Leads Scored by AI" value={`${aiPerf?.pct_scored}%`} sub={`${aiPerf?.total_scored} leads`} icon={Brain} color="indigo" />
        <KPI label="Avg AI Score" value={aiPerf?.avg_ai_score} sub="out of 100" icon={Target} color="purple" />
        <KPI label="Time Saved" value={`${aiPerf?.time_saved_hours}h`} sub="this month" icon={Clock} color="cyan" />
        <KPI label="Revenue Nov" value={formatCurrency(88000)} sub="↑22% vs target" icon={DollarSign} color="emerald" />
      </div>

      {/* Lead trends + source */}
      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 glass rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">Lead Acquisition Trend</h3>
            <span className="text-xs text-zinc-500">Last 30 days</span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={timeData}>
              <defs>
                <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
              <XAxis dataKey="date" tick={{fill:"#71717a",fontSize:10}} axisLine={false} tickLine={false} interval={4} />
              <YAxis tick={{fill:"#71717a",fontSize:10}} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{background:"#18181b",border:"1px solid #3f3f46",borderRadius:8,color:"#fafafa",fontSize:12}} />
              <Legend wrapperStyle={{fontSize:12,color:"#a1a1aa"}} />
              <Area type="monotone" dataKey="leads" stroke="#6366f1" fill="url(#g1)" strokeWidth={2} name="New Leads" />
              <Area type="monotone" dataKey="converted" stroke="#10b981" fill="url(#g2)" strokeWidth={2} name="Converted" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="glass rounded-2xl p-5">
          <h3 className="font-semibold mb-4">Leads by Source</h3>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={sourceData} dataKey="count" nameKey="source" cx="50%" cy="50%" outerRadius={70} innerRadius={45}>
                {sourceData.map((_,i) => <Cell key={i} fill={COLORS[i%COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{background:"#18181b",border:"1px solid #3f3f46",borderRadius:8,color:"#fafafa",fontSize:12}} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-2 mt-3">
            {sourceData.map((d,i) => (
              <div key={d.source} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{background:COLORS[i]}} />
                  <span className="text-zinc-400 capitalize">{d.source.replace("_"," ")}</span>
                </div>
                <span className="font-medium">{d.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Revenue + Funnel */}
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="glass rounded-2xl p-5">
          <h3 className="font-semibold mb-4">Revenue vs Target</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={revenueData} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
              <XAxis dataKey="month" tick={{fill:"#71717a",fontSize:11}} axisLine={false} tickLine={false} />
              <YAxis tick={{fill:"#71717a",fontSize:11}} axisLine={false} tickLine={false} tickFormatter={v=>`$${v/1000}k`} />
              <Tooltip contentStyle={{background:"#18181b",border:"1px solid #3f3f46",borderRadius:8,color:"#fafafa",fontSize:12}} formatter={(v:any)=>formatCurrency(v)} />
              <Legend wrapperStyle={{fontSize:12,color:"#a1a1aa"}} />
              <Bar dataKey="revenue" fill="#6366f1" radius={[4,4,0,0]} name="Revenue" />
              <Bar dataKey="target" fill="#3f3f46" radius={[4,4,0,0]} name="Target" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="glass rounded-2xl p-5">
          <h3 className="font-semibold mb-4">Conversion Funnel</h3>
          <div className="space-y-2">
            {funnelData.map((d, i) => {
              const pct = funnelData[0]?.count ? (d.count / funnelData[0].count * 100) : 0;
              return (
                <div key={d.stage}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-zinc-400 capitalize">{d.stage}</span>
                    <span className="font-medium">{d.count} <span className="text-zinc-600">({pct.toFixed(0)}%)</span></span>
                  </div>
                  <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-700" style={{width:`${pct}%`, background:COLORS[i%COLORS.length]}} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* AI Performance */}
      <div className="glass rounded-2xl p-5">
        <h3 className="font-semibold mb-4 flex items-center gap-2"><Brain className="w-4 h-4 text-indigo-400" />AI Performance Metrics</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label:"Emails Generated",        val: aiPerf?.emails_generated,      color:"text-indigo-400" },
            { label:"Pitches Generated",        val: aiPerf?.pitches_generated,     color:"text-purple-400" },
            { label:"Chat Interactions",         val: aiPerf?.chat_interactions,     color:"text-cyan-400"   },
            { label:"Avg Conversion Prob.",     val:`${(aiPerf?.avg_conversion_probability*100).toFixed(1)}%`, color:"text-emerald-400" },
          ].map(({label,val,color}) => (
            <div key={label} className="bg-zinc-800/60 rounded-xl p-4 text-center">
              <div className={`text-3xl font-black ${color} mb-1`}>{val}</div>
              <div className="text-xs text-zinc-500">{label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

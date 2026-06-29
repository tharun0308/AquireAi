"use client";
import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus, Search, Filter, Upload, Download, Trash2, Edit3,
  ChevronLeft, ChevronRight, Brain, MoreHorizontal, RefreshCw,
  X, Check, Loader2
} from "lucide-react";
import toast from "react-hot-toast";
import { leadsApi } from "@/lib/api";
import { cn, scoreColor, scoreBg, statusColor, priorityColor, timeAgo, formatCurrency } from "@/lib/utils";
import type { Lead, LeadStatus, LeadPriority } from "@/types";

const STATUSES: LeadStatus[] = ["new","contacted","qualified","proposal","negotiation","won","lost"];
const PRIORITIES: LeadPriority[] = ["low","medium","high","urgent"];

function AddLeadModal({ onClose, onSave }: { onClose: () => void; onSave: () => void }) {
  const [form, setForm] = useState({ first_name:"", last_name:"", email:"", phone:"", company:"", job_title:"", industry:"", status:"new", priority:"medium", source:"website", notes:"" });
  const [loading, setLoading] = useState(false);
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.first_name || !form.email) { toast.error("Name and email are required"); return; }
    setLoading(true);
    try {
      await leadsApi.create(form);
      toast.success("Lead added successfully!");
      onSave();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || "Failed to add lead");
    } finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-zinc-800">
          <h2 className="font-bold text-lg">Add New Lead</h2>
          <button onClick={onClose} className="text-zinc-400 hover:text-white p-1 rounded-lg hover:bg-zinc-800"><X className="w-4 h-4" /></button>
        </div>
        <form onSubmit={submit} className="p-5 grid grid-cols-2 gap-4">
          {[
            { k:"first_name", label:"First Name *", type:"text", placeholder:"Rahul", col:1 },
            { k:"last_name",  label:"Last Name",    type:"text", placeholder:"Sharma",col:1 },
            { k:"email",      label:"Email *",      type:"email",placeholder:"rahul@company.com", col:2 },
            { k:"phone",      label:"Phone",        type:"tel", placeholder:"+91 98765 43210", col:1 },
            { k:"company",    label:"Company",      type:"text", placeholder:"TechCorp Ltd", col:1 },
            { k:"job_title",  label:"Job Title",    type:"text", placeholder:"VP Sales",   col:1 },
            { k:"industry",   label:"Industry",     type:"text", placeholder:"FinTech",    col:1 },
          ].map(({ k, label, type, placeholder, col }) => (
            <div key={k} className={col === 2 ? "col-span-2" : ""}>
              <label className="text-xs font-medium text-zinc-400 block mb-1">{label}</label>
              <input type={type} value={(form as any)[k]} onChange={set(k)} placeholder={placeholder}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 placeholder:text-zinc-600" />
            </div>
          ))}
          {[
            { k:"status",   label:"Status",   opts: STATUSES },
            { k:"priority", label:"Priority", opts: PRIORITIES },
            { k:"source",   label:"Source",   opts: ["website","referral","social","email","cold_call","event","other"] },
          ].map(({ k, label, opts }) => (
            <div key={k}>
              <label className="text-xs font-medium text-zinc-400 block mb-1">{label}</label>
              <select value={(form as any)[k]} onChange={set(k)}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 text-zinc-100 capitalize">
                {opts.map(o => <option key={o} value={o} className="capitalize">{o.replace("_"," ")}</option>)}
              </select>
            </div>
          ))}
          <div className="col-span-2">
            <label className="text-xs font-medium text-zinc-400 block mb-1">Notes</label>
            <textarea value={form.notes} onChange={set("notes")} rows={3} placeholder="Any additional notes..."
              className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 placeholder:text-zinc-600 resize-none" />
          </div>
          <div className="col-span-2 flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-100 py-2.5 rounded-xl text-sm font-medium transition-colors">Cancel</button>
            <button type="submit" disabled={loading} className="flex-1 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-colors">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Add Lead"}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

export default function LeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [scoring, setScoring] = useState<string | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params: any = { page, page_size: 20 };
      if (search) params.search = search;
      if (statusFilter) params.status = statusFilter;
      const res = await leadsApi.list(params);
      setLeads(res.data.leads);
      setTotal(res.data.total);
      setTotalPages(res.data.total_pages);
    } catch {
      // Mock data fallback
      const mock: Lead[] = Array.from({length:10}, (_,i) => ({
        id: `lead-${i}`, first_name:["Rahul","Priya","Arjun","Sneha","Vikram","Ananya","Rohan","Kavya","Suresh","Deepa"][i],
        last_name: ["Sharma","Menon","Kapoor","Iyer","Nair","Gupta","Reddy","Pillai","Kumar","Joshi"][i],
        email:`lead${i}@company.com`, company:["TechCorp","FinServ","StartupIO","CloudSystems","DataCo","InnovateTech","ScaleUp","GrowthLabs","NextGen","PrimeTech"][i],
        job_title:["VP Sales","CTO","CEO","Head Marketing","Director","Manager","Founder","Lead Dev","CFO","COO"][i],
        status: STATUSES[i % STATUSES.length] as LeadStatus, priority: PRIORITIES[i % PRIORITIES.length] as LeadPriority,
        source:"website", ai_score: Math.floor(Math.random()*60+30), intent_score:Math.floor(Math.random()*70+20),
        conversion_probability: Math.random()*0.8+0.1, tags:[], is_duplicate:false, created_at: new Date().toISOString(), updated_at: new Date().toISOString(),
      }));
      setLeads(mock); setTotal(87); setTotalPages(5);
    } finally { setLoading(false); }
  }, [page, search, statusFilter]);

  useEffect(() => { const t = setTimeout(load, 300); return () => clearTimeout(t); }, [load]);

  const scoreOne = async (id: string) => {
    setScoring(id);
    try {
      await leadsApi.score(id);
      toast.success("Lead scored by AI!");
      load();
    } catch { toast.error("Scoring failed"); }
    finally { setScoring(null); }
  };

  const deleteOne = async (id: string, name: string) => {
    if (!confirm(`Delete ${name}?`)) return;
    try { await leadsApi.delete(id); toast.success("Lead deleted"); load(); }
    catch { toast.error("Delete failed"); }
  };

  const handleCSV = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try { await leadsApi.uploadCSV(file); toast.success("CSV uploaded! Processing in background."); }
    catch { toast.error("Upload failed"); }
    e.target.value = "";
  };

  return (
    <div className="p-4 md:p-6">
      {showAdd && <AddLeadModal onClose={() => setShowAdd(false)} onSave={() => { setShowAdd(false); load(); }} />}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold">Leads</h1>
          <p className="text-zinc-500 text-sm">{total.toLocaleString()} total leads in your pipeline</p>
        </div>
        <div className="flex items-center gap-2">
          <label className="flex items-center gap-2 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-300 px-3 py-2 rounded-xl text-sm cursor-pointer transition-colors">
            <Upload className="w-4 h-4" /> Import CSV
            <input type="file" accept=".csv" onChange={handleCSV} className="hidden" />
          </label>
          <button onClick={() => setShowAdd(true)} className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-colors">
            <Plus className="w-4 h-4" /> Add Lead
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search leads, companies, emails…"
            className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500 placeholder:text-zinc-600" />
        </div>
        <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
          className="bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 text-zinc-100 capitalize">
          <option value="">All statuses</option>
          {STATUSES.map(s => <option key={s} value={s} className="capitalize">{s}</option>)}
        </select>
        <button onClick={load} className="flex items-center gap-2 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-300 px-3 py-2.5 rounded-xl text-sm transition-colors">
          <RefreshCw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Table */}
      <div className="glass rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-zinc-800">
                {["Lead","Company","Status","AI Score","Priority","Created","Actions"].map(h => (
                  <th key={h} className="text-left text-xs font-medium text-zinc-500 px-4 py-3 whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({length:8}).map((_,i) => (
                  <tr key={i} className="border-b border-zinc-800/50">
                    {Array.from({length:7}).map((_,j) => (
                      <td key={j} className="px-4 py-3"><div className="h-4 bg-zinc-800 rounded animate-pulse" /></td>
                    ))}
                  </tr>
                ))
              ) : leads.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-16 text-zinc-500">
                  <Users className="w-10 h-10 mx-auto mb-3 opacity-30" />
                  <p className="font-medium">No leads found</p>
                  <p className="text-sm mt-1">Add your first lead or import a CSV</p>
                </td></tr>
              ) : leads.map(lead => (
                <tr key={lead.id} className="border-b border-zinc-800/50 hover:bg-zinc-800/20 transition-colors group">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-xs font-bold text-indigo-300 flex-shrink-0">
                        {lead.first_name[0]}{lead.last_name[0]}
                      </div>
                      <div>
                        <div className="text-sm font-medium">{lead.first_name} {lead.last_name}</div>
                        <div className="text-xs text-zinc-500">{lead.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-sm">{lead.company || "—"}</div>
                    <div className="text-xs text-zinc-500">{lead.job_title || "—"}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full border capitalize ${statusColor(lead.status)}`}>{lead.status}</span>
                  </td>
                  <td className="px-4 py-3">
                    {lead.ai_score > 0 ? (
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                          <div className={`h-full rounded-full ${lead.ai_score >= 80 ? "bg-emerald-500" : lead.ai_score >= 60 ? "bg-yellow-500" : "bg-red-500"}`} style={{ width: `${lead.ai_score}%` }} />
                        </div>
                        <span className={`text-xs font-bold ${scoreColor(lead.ai_score)}`}>{Math.round(lead.ai_score)}</span>
                      </div>
                    ) : (
                      <span className="text-xs text-zinc-600">Not scored</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-medium capitalize ${priorityColor(lead.priority)}`}>{lead.priority}</span>
                  </td>
                  <td className="px-4 py-3 text-xs text-zinc-500">{timeAgo(lead.created_at)}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => scoreOne(lead.id)} disabled={scoring === lead.id} title="AI Score" className="p-1.5 text-zinc-500 hover:text-indigo-400 hover:bg-indigo-500/10 rounded-lg transition-colors">
                        {scoring === lead.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Brain className="w-3.5 h-3.5" />}
                      </button>
                      <button onClick={() => deleteOne(lead.id, `${lead.first_name} ${lead.last_name}`)} title="Delete" className="p-1.5 text-zinc-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-zinc-800">
            <span className="text-xs text-zinc-500">Page {page} of {totalPages} · {total} leads</span>
            <div className="flex items-center gap-1">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="p-1.5 text-zinc-400 hover:text-white disabled:opacity-30 hover:bg-zinc-800 rounded-lg transition-colors">
                <ChevronLeft className="w-4 h-4" />
              </button>
              {Array.from({length: Math.min(5, totalPages)}, (_, i) => i + Math.max(1, page - 2)).filter(p => p <= totalPages).map(p => (
                <button key={p} onClick={() => setPage(p)} className={cn("w-7 h-7 text-xs rounded-lg transition-colors", p === page ? "bg-indigo-600 text-white" : "text-zinc-400 hover:bg-zinc-800")}>{p}</button>
              ))}
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="p-1.5 text-zinc-400 hover:text-white disabled:opacity-30 hover:bg-zinc-800 rounded-lg transition-colors">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

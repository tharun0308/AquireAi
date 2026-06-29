"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft, Brain, Mail, Phone, Building2, Globe, Linkedin,
  MapPin, TrendingUp, Target, Zap, Edit3, Save, X, Loader2,
  Calendar, Tag, User, BarChart3, MessageSquare, CheckCircle
} from "lucide-react";
import toast from "react-hot-toast";
import { leadsApi, aiApi } from "@/lib/api";
import {
  scoreColor, scoreBg, statusColor, priorityColor,
  timeAgo, formatCurrency, formatDate
} from "@/lib/utils";
import type { Lead, LeadStatus, LeadPriority } from "@/types";

const STATUSES: LeadStatus[] = ["new","contacted","qualified","proposal","negotiation","won","lost"];
const PRIORITIES: LeadPriority[] = ["low","medium","high","urgent"];

export default function LeadDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [lead, setLead] = useState<Lead | null>(null);
  const [loading, setLoading] = useState(true);
  const [scoring, setScoring] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState<Partial<Lead>>({});
  const [saving, setSaving] = useState(false);
  const [chatLoading, setChatLoading] = useState(false);
  const [emailResult, setEmailResult] = useState<any>(null);

  const load = async () => {
    try {
      const res = await leadsApi.get(id);
      setLead(res.data);
      setEditForm(res.data);
    } catch {
      // Mock fallback
      const mock: Lead = {
        id, first_name:"Rahul", last_name:"Sharma", email:"rahul@techcorp.com",
        phone:"+91 98765 43210", company:"TechCorp Ltd", job_title:"VP Sales",
        industry:"FinTech", website:"https://techcorp.com", linkedin_url:"https://linkedin.com/in/rahulsharma",
        location:"Mumbai", company_size:"201-500", annual_revenue:5000000, budget:25000,
        status:"proposal", priority:"high", source:"referral",
        ai_score:88, intent_score:82, conversion_probability:0.74,
        customer_segment:"Hot Prospect", tags:["enterprise","decision-maker","budget-confirmed"],
        ai_summary:"Rahul is a VP Sales at TechCorp Ltd with strong buying signals. High budget, senior role, and active engagement make him a top-priority prospect. Immediate outreach recommended.",
        ai_recommendations:["Schedule product demo within 48 hours","Prepare ROI analysis for FinTech sector","Involve senior AE in next conversation"],
        notes:"Met at SaaS Summit 2024. Interested in enterprise plan. Follow up after budget approval.",
        is_duplicate:false, created_at: new Date(Date.now()-864e5*7).toISOString(),
        updated_at: new Date().toISOString(),
        last_contacted: new Date(Date.now()-864e5*2).toISOString(),
        next_follow_up: new Date(Date.now()+864e5*3).toISOString(),
      };
      setLead(mock);
      setEditForm(mock);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [id]);

  const scoreThisLead = async () => {
    if (!lead) return;
    setScoring(true);
    try {
      const res = await leadsApi.score(lead.id);
      setLead(prev => prev ? { ...prev, ...res.data } : prev);
      toast.success("Lead scored by AI!");
    } catch { toast.error("Scoring failed"); }
    finally { setScoring(false); }
  };

  const saveEdits = async () => {
    if (!lead) return;
    setSaving(true);
    try {
      const res = await leadsApi.update(lead.id, editForm);
      setLead(res.data);
      setEditing(false);
      toast.success("Lead updated!");
    } catch { toast.error("Update failed"); }
    finally { setSaving(false); }
  };

  const generateFollowUpEmail = async () => {
    if (!lead) return;
    setChatLoading(true);
    try {
      const res = await aiApi.generateEmail({
        lead_id: lead.id, purpose:"follow_up",
        lead_name:`${lead.first_name} ${lead.last_name}`,
        company: lead.company, product:"AcquireAI", tone:"professional",
      });
      setEmailResult(res.data);
      toast.success("Follow-up email generated!");
    } catch {
      setEmailResult({
        subject: `Following up – AcquireAI for ${lead.company}`,
        body: `Hi ${lead.first_name},\n\nI wanted to follow up on our conversation about AcquireAI.\n\nGiven your role at ${lead.company}, I believe our platform can help your team increase lead conversions by 40% in 30 days.\n\nWould a quick 20-minute demo this week work for you?\n\nBest,\n[Your Name]`,
        cta: "Schedule a demo",
      });
    } finally { setChatLoading(false); }
  };

  if (loading) return (
    <div className="p-6 space-y-4">
      <div className="h-8 w-48 bg-zinc-800 rounded animate-pulse" />
      <div className="grid lg:grid-cols-3 gap-4">
        {Array.from({length:3}).map((_,i) => <div key={i} className="glass rounded-2xl h-64 animate-pulse" />)}
      </div>
    </div>
  );

  if (!lead) return (
    <div className="p-6 text-center py-20">
      <p className="text-zinc-500">Lead not found</p>
      <Link href="/leads" className="text-indigo-400 hover:underline mt-2 block">Back to leads</Link>
    </div>
  );

  return (
    <div className="p-4 md:p-6 space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href="/leads" className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-xl transition-colors">
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div className="flex-1">
          <h1 className="text-xl font-bold">{lead.first_name} {lead.last_name}</h1>
          <p className="text-zinc-500 text-sm">{lead.job_title} at {lead.company}</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={scoreThisLead} disabled={scoring}
            className="flex items-center gap-2 bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/30 text-indigo-300 px-3 py-2 rounded-xl text-sm font-medium transition-colors">
            {scoring ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Brain className="w-3.5 h-3.5" />}
            {scoring ? "Scoring…" : "Re-score AI"}
          </button>
          {editing ? (
            <>
              <button onClick={saveEdits} disabled={saving}
                className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-2 rounded-xl text-sm font-medium transition-colors">
                {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />} Save
              </button>
              <button onClick={() => setEditing(false)} className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-xl transition-colors">
                <X className="w-4 h-4" />
              </button>
            </>
          ) : (
            <button onClick={() => setEditing(true)}
              className="flex items-center gap-2 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-300 px-3 py-2 rounded-xl text-sm font-medium transition-colors">
              <Edit3 className="w-3.5 h-3.5" /> Edit
            </button>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        {/* Left: Contact info */}
        <div className="space-y-4">
          <div className="glass rounded-2xl p-5">
            <h3 className="font-semibold mb-4 flex items-center gap-2 text-sm"><User className="w-4 h-4 text-indigo-400" />Contact Details</h3>
            <div className="space-y-3">
              {[
                { icon: Mail,      val: lead.email,        label: "Email",    href: `mailto:${lead.email}` },
                { icon: Phone,     val: lead.phone,        label: "Phone",    href: `tel:${lead.phone}` },
                { icon: Building2, val: lead.company,      label: "Company",  href: null },
                { icon: Globe,     val: lead.website,      label: "Website",  href: lead.website },
                { icon: Linkedin,  val: lead.linkedin_url ? "LinkedIn Profile" : null, label: "LinkedIn", href: lead.linkedin_url },
                { icon: MapPin,    val: lead.location,     label: "Location", href: null },
              ].filter(r => r.val).map(({ icon: Icon, val, label, href }) => (
                <div key={label} className="flex items-start gap-2.5">
                  <Icon className="w-3.5 h-3.5 text-zinc-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-zinc-600">{label}</p>
                    {href ? (
                      <a href={href} target="_blank" rel="noopener noreferrer" className="text-sm text-indigo-400 hover:text-indigo-300 break-all">{val}</a>
                    ) : (
                      <p className="text-sm text-zinc-200">{val}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Status/Priority/Source */}
          <div className="glass rounded-2xl p-5">
            <h3 className="font-semibold mb-4 text-sm">Pipeline Details</h3>
            <div className="space-y-3">
              {editing ? (
                <>
                  <div>
                    <label className="text-xs text-zinc-500 block mb-1">Status</label>
                    <select value={editForm.status} onChange={e => setEditForm(f => ({ ...f, status: e.target.value as LeadStatus }))}
                      className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500 text-zinc-100 capitalize">
                      {STATUSES.map(s => <option key={s} value={s} className="capitalize">{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-zinc-500 block mb-1">Priority</label>
                    <select value={editForm.priority} onChange={e => setEditForm(f => ({ ...f, priority: e.target.value as LeadPriority }))}
                      className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500 text-zinc-100 capitalize">
                      {PRIORITIES.map(p => <option key={p} value={p} className="capitalize">{p}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-zinc-500 block mb-1">Notes</label>
                    <textarea value={editForm.notes || ""} onChange={e => setEditForm(f => ({ ...f, notes: e.target.value }))} rows={3}
                      className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500 resize-none" />
                  </div>
                </>
              ) : (
                <>
                  {[
                    { label:"Status",   val:<span className={`text-xs px-2 py-0.5 rounded-full border capitalize ${statusColor(lead.status)}`}>{lead.status}</span> },
                    { label:"Priority", val:<span className={`text-sm capitalize font-medium ${priorityColor(lead.priority)}`}>{lead.priority}</span> },
                    { label:"Source",   val:<span className="text-sm text-zinc-300 capitalize">{lead.source?.replace("_"," ")}</span> },
                    { label:"Industry", val:<span className="text-sm text-zinc-300">{lead.industry || "—"}</span> },
                    { label:"Budget",   val:<span className="text-sm text-zinc-300">{lead.budget ? formatCurrency(lead.budget) : "—"}</span> },
                    { label:"Company Size", val:<span className="text-sm text-zinc-300">{lead.company_size || "—"}</span> },
                  ].map(({ label, val }) => (
                    <div key={label} className="flex items-center justify-between">
                      <span className="text-xs text-zinc-600">{label}</span>{val}
                    </div>
                  ))}
                </>
              )}
            </div>
          </div>

          {/* Timeline */}
          <div className="glass rounded-2xl p-5">
            <h3 className="font-semibold mb-3 text-sm flex items-center gap-2"><Calendar className="w-4 h-4 text-indigo-400" />Timeline</h3>
            <div className="space-y-2 text-xs">
              {[
                { label:"Created",        val: formatDate(lead.created_at) },
                { label:"Last Updated",   val: timeAgo(lead.updated_at) },
                { label:"Last Contacted", val: lead.last_contacted ? timeAgo(lead.last_contacted) : "Never" },
                { label:"Next Follow-up", val: lead.next_follow_up ? formatDate(lead.next_follow_up) : "Not set" },
              ].map(({ label, val }) => (
                <div key={label} className="flex justify-between">
                  <span className="text-zinc-600">{label}</span>
                  <span className="text-zinc-300 font-medium">{val}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Middle: AI Score */}
        <div className="space-y-4">
          {/* AI Score card */}
          <div className={`glass rounded-2xl p-5 border ${lead.ai_score >= 75 ? "border-indigo-500/20" : "border-zinc-800"}`}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-sm flex items-center gap-2"><Brain className="w-4 h-4 text-indigo-400" />AI Analysis</h3>
              <span className={`text-xs px-2 py-0.5 rounded-full border ${scoreBg(lead.ai_score)}`}>{lead.customer_segment || "Unscored"}</span>
            </div>

            {/* Score rings */}
            <div className="grid grid-cols-3 gap-3 mb-4">
              {[
                { label:"AI Score",    val: Math.round(lead.ai_score),    max:100,  color:"#6366f1" },
                { label:"Intent",      val: Math.round(lead.intent_score), max:100, color:"#8b5cf6" },
                { label:"Conversion",  val: Math.round(lead.conversion_probability * 100), max:100, color:"#10b981" },
              ].map(({ label, val, color }) => (
                <div key={label} className="text-center">
                  <div className="relative w-16 h-16 mx-auto mb-1">
                    <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                      <circle cx="18" cy="18" r="15.9" fill="none" stroke="#27272a" strokeWidth="3" />
                      <circle cx="18" cy="18" r="15.9" fill="none" stroke={color} strokeWidth="3"
                        strokeDasharray={`${val} 100`} strokeLinecap="round" />
                    </svg>
                    <span className="absolute inset-0 flex items-center justify-center text-sm font-bold" style={{ color }}>{val}</span>
                  </div>
                  <p className="text-xs text-zinc-500">{label}</p>
                </div>
              ))}
            </div>

            {lead.ai_summary && (
              <div className="bg-indigo-500/5 border border-indigo-500/10 rounded-xl p-3 mb-4">
                <p className="text-xs text-zinc-300 leading-relaxed">{lead.ai_summary}</p>
              </div>
            )}

            {/* Recommendations */}
            {Array.isArray(lead.ai_recommendations) && lead.ai_recommendations.length > 0 && (
              <div>
                <p className="text-xs font-medium text-zinc-500 mb-2">AI Recommendations</p>
                <div className="space-y-1.5">
                  {(lead.ai_recommendations as string[]).map((rec, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <CheckCircle className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0 mt-0.5" />
                      <span className="text-xs text-zinc-300">{rec}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {lead.ai_score === 0 && (
              <button onClick={scoreThisLead} disabled={scoring}
                className="w-full mt-3 bg-indigo-600 hover:bg-indigo-500 text-white py-2 rounded-xl text-sm font-semibold transition-colors flex items-center justify-center gap-2">
                {scoring ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Brain className="w-4 h-4" /> Score This Lead</>}
              </button>
            )}
          </div>

          {/* Tags */}
          {lead.tags?.length > 0 && (
            <div className="glass rounded-2xl p-5">
              <h3 className="font-semibold text-sm flex items-center gap-2 mb-3"><Tag className="w-4 h-4 text-zinc-400" />Tags</h3>
              <div className="flex flex-wrap gap-2">
                {lead.tags.map(tag => (
                  <span key={tag} className="text-xs bg-zinc-800 border border-zinc-700 text-zinc-300 px-2.5 py-1 rounded-full">{tag}</span>
                ))}
              </div>
            </div>
          )}

          {/* Notes */}
          <div className="glass rounded-2xl p-5">
            <h3 className="font-semibold text-sm mb-3">Notes</h3>
            <p className="text-sm text-zinc-400 leading-relaxed">{lead.notes || "No notes added."}</p>
          </div>
        </div>

        {/* Right: AI Tools */}
        <div className="space-y-4">
          {/* Quick actions */}
          <div className="glass rounded-2xl p-5">
            <h3 className="font-semibold text-sm mb-4 flex items-center gap-2"><Zap className="w-4 h-4 text-yellow-400" />Quick AI Actions</h3>
            <div className="space-y-2">
              <button onClick={generateFollowUpEmail} disabled={chatLoading}
                className="w-full flex items-center gap-3 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-200 px-4 py-3 rounded-xl text-sm font-medium transition-colors">
                {chatLoading ? <Loader2 className="w-4 h-4 animate-spin text-indigo-400" /> : <Mail className="w-4 h-4 text-indigo-400" />}
                Generate Follow-up Email
              </button>
              <Link href={`/ai-agent?lead_id=${lead.id}`}
                className="w-full flex items-center gap-3 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-200 px-4 py-3 rounded-xl text-sm font-medium transition-colors">
                <MessageSquare className="w-4 h-4 text-purple-400" /> Ask AI Agent About This Lead
              </Link>
              <Link href={`/ai-agent`}
                className="w-full flex items-center gap-3 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-200 px-4 py-3 rounded-xl text-sm font-medium transition-colors">
                <BarChart3 className="w-4 h-4 text-cyan-400" /> Generate Sales Pitch
              </Link>
            </div>
          </div>

          {/* Generated email */}
          {emailResult && (
            <motion.div initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} className="glass rounded-2xl p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-sm text-emerald-400">Follow-up Email Ready</h3>
                <button onClick={() => { navigator.clipboard.writeText(`Subject: ${emailResult.subject}\n\n${emailResult.body}`); toast.success("Copied!"); }}
                  className="text-xs text-zinc-500 hover:text-zinc-300">Copy</button>
              </div>
              <div className="bg-zinc-800/60 rounded-lg p-3 mb-2 border border-zinc-700">
                <span className="text-xs text-zinc-600 block mb-0.5">Subject</span>
                <p className="text-sm font-medium">{emailResult.subject}</p>
              </div>
              <div className="bg-zinc-800/60 rounded-lg p-3 border border-zinc-700">
                <span className="text-xs text-zinc-600 block mb-1">Body</span>
                <pre className="text-xs text-zinc-300 whitespace-pre-wrap font-sans leading-relaxed">{emailResult.body}</pre>
              </div>
              <div className="mt-2 bg-indigo-500/10 border border-indigo-500/20 rounded-lg px-3 py-2">
                <span className="text-xs text-indigo-300">CTA: {emailResult.cta}</span>
              </div>
            </motion.div>
          )}

          {/* Company overview */}
          <div className="glass rounded-2xl p-5">
            <h3 className="font-semibold text-sm mb-3 flex items-center gap-2"><Building2 className="w-4 h-4 text-zinc-400" />Company Overview</h3>
            <div className="space-y-2 text-xs">
              {[
                { label:"Company",      val: lead.company },
                { label:"Industry",     val: lead.industry },
                { label:"Size",         val: lead.company_size },
                { label:"Annual Rev",   val: lead.annual_revenue ? formatCurrency(lead.annual_revenue) : "Unknown" },
                { label:"Budget",       val: lead.budget ? formatCurrency(lead.budget) : "Not confirmed" },
              ].map(({ label, val }) => val ? (
                <div key={label} className="flex justify-between">
                  <span className="text-zinc-600">{label}</span>
                  <span className="text-zinc-300 font-medium text-right">{val}</span>
                </div>
              ) : null)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

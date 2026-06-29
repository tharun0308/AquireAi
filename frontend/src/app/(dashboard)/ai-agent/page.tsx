"use client";
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Send, Bot, User, Sparkles, Mail, Target, Megaphone,
  Loader2, Copy, Check, RefreshCw, Zap, ChevronDown
} from "lucide-react";
import toast from "react-hot-toast";
import { aiApi } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { ChatMessage } from "@/types";

const QUICK_ACTIONS = [
  { icon: Target,    label: "Score my leads",         prompt: "Which of my leads have the highest buying intent right now?" },
  { icon: Mail,      label: "Generate email",          prompt: "Write a personalised cold outreach email for a VP Sales at a FinTech company." },
  { icon: Megaphone, label: "Create sales pitch",      prompt: "Generate a compelling sales pitch for AcquireAI targeting e-commerce brands." },
  { icon: Zap,       label: "Pipeline insights",       prompt: "Give me an overview of my current pipeline health and top action items." },
];

function MessageBubble({ msg }: { msg: ChatMessage & { suggestions?: string[] } }) {
  const isAI = msg.role === "assistant";
  const [copied, setCopied] = useState(false);

  const copy = () => {
    navigator.clipboard.writeText(msg.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn("flex gap-3 group", isAI ? "justify-start" : "justify-end")}
    >
      {isAI && (
        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center flex-shrink-0 mt-1">
          <Bot className="w-4 h-4 text-white" />
        </div>
      )}

      <div className={cn("max-w-[80%] space-y-2", isAI ? "" : "items-end flex flex-col")}>
        <div className={cn(
          "rounded-2xl px-4 py-3 text-sm leading-relaxed relative",
          isAI
            ? "bg-zinc-800/80 text-zinc-100 rounded-tl-sm border border-zinc-700/50"
            : "bg-indigo-600 text-white rounded-tr-sm"
        )}>
          {/* Render markdown-ish bold */}
          <p className="whitespace-pre-wrap" dangerouslySetInnerHTML={{
            __html: msg.content
              .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
              .replace(/\n/g, '<br/>')
          }} />
          {isAI && (
            <button onClick={copy} className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-zinc-700 rounded-md">
              {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3 text-zinc-500" />}
            </button>
          )}
        </div>

        {/* Suggestions */}
        {isAI && (msg as any).suggestions?.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-1">
            {(msg as any).suggestions.map((s: string, i: number) => (
              <button key={i} className="text-xs bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/20 text-indigo-300 px-3 py-1 rounded-full transition-colors">
                {s}
              </button>
            ))}
          </div>
        )}
      </div>

      {!isAI && (
        <div className="w-8 h-8 rounded-xl bg-zinc-700 flex items-center justify-center flex-shrink-0 mt-1">
          <User className="w-4 h-4 text-zinc-300" />
        </div>
      )}
    </motion.div>
  );
}

const TABS = ["Chat", "Email Generator", "Sales Pitch", "Persona Builder"];

export default function AIAgentPage() {
  const [activeTab, setActiveTab] = useState("Chat");
  const [messages, setMessages] = useState<(ChatMessage & { suggestions?: string[] })[]>([
    {
      role: "assistant",
      content: "Hello! I'm **AcquireAI**, your autonomous customer acquisition agent 🤖\n\nI can help you:\n• **Score & qualify leads** with AI-powered analysis\n• **Generate personalised emails** that convert\n• **Create sales pitches** tailored to your prospect\n• **Analyse your pipeline** and surface insights\n• **Plan follow-up strategies** for every stage\n\nWhat would you like to do today?",
      suggestions: ["Score my top leads", "Generate a follow-up email", "Show pipeline insights", "Create a sales pitch"],
    },
  ]);
  const [input, setInput] = useState("");
  const [conversationId, setConversationId] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Email generator state
  const [emailForm, setEmailForm] = useState({ purpose: "intro", lead_name: "", company: "", product: "AcquireAI", tone: "professional", custom_notes: "" });
  const [emailResult, setEmailResult] = useState<any>(null);
  const [emailLoading, setEmailLoading] = useState(false);

  // Pitch state
  const [pitchForm, setPitchForm] = useState({ product: "AcquireAI", industry: "", budget_range: "", target_pain_points: "" });
  const [pitchResult, setPitchResult] = useState<any>(null);
  const [pitchLoading, setPitchLoading] = useState(false);

  // Persona state
  const [personaForm, setPersonaForm] = useState({ job_title: "", industry: "", company_size: "" });
  const [personaResult, setPersonaResult] = useState<any>(null);
  const [personaLoading, setPersonaLoading] = useState(false);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (text?: string) => {
    const msg = text || input.trim();
    if (!msg || loading) return;
    setInput("");

    const userMsg: ChatMessage = { role: "user", content: msg };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    try {
      const res = await aiApi.chat({ message: msg, conversation_id: conversationId });
      if (!conversationId) setConversationId(res.data.conversation_id);
      setMessages(prev => [...prev, {
        role: "assistant",
        content: res.data.message,
        suggestions: res.data.suggestions,
      }]);
    } catch {
      setMessages(prev => [...prev, {
        role: "assistant",
        content: "I'm having trouble connecting right now. Please check that the backend is running and try again.",
        suggestions: [],
      }]);
    } finally {
      setLoading(false);
    }
  };

  const generateEmail = async () => {
    setEmailLoading(true);
    try {
      const res = await aiApi.generateEmail({ ...emailForm, target_pain_points: [] });
      setEmailResult(res.data);
    } catch {
      setEmailResult({
        subject: `Quick question for ${emailForm.lead_name || "you"} at ${emailForm.company || "your company"}`,
        body: `Hi ${emailForm.lead_name || "there"},\n\nI noticed ${emailForm.company || "your company"} is scaling rapidly — congratulations on the growth!\n\nCompanies similar to yours are using ${emailForm.product} to automate customer acquisition and see 40% more conversions in the first 30 days.\n\nWould you be open to a 15-minute conversation this week to see if there's a fit?\n\nLooking forward to connecting,\n[Your Name]`,
        cta: "Book a 15-min call →",
      });
    } finally {
      setEmailLoading(false);
    }
  };

  const generatePitch = async () => {
    setPitchLoading(true);
    try {
      const pain = pitchForm.target_pain_points.split(",").map(s => s.trim()).filter(Boolean);
      const res = await aiApi.generatePitch({ ...pitchForm, target_pain_points: pain });
      setPitchResult(res.data);
    } catch {
      setPitchResult({
        hook: `Did you know 73% of ${pitchForm.industry || "B2B"} companies lose 30% of leads due to slow follow-up?`,
        problem: "Traditional customer acquisition is manual, expensive, and inconsistent. Sales teams waste 60% of their time on non-selling activities.",
        solution: `${pitchForm.product} deploys autonomous AI agents that work 24/7 — identifying high-intent prospects, scoring them, and engaging with personalised messaging automatically.`,
        value_props: ["40% faster lead qualification", "3× more personalised outreach at scale", "Seamless CRM integration in under 1 hour", "Real-time buying intent signals"],
        proof_points: ["Clients see ROI within 30 days", "89% accuracy on intent prediction", "4.9/5 average customer rating"],
        cta: "Start your 14-day free trial — no credit card required",
        objection_handlers: {
          "Too expensive": "Customers average $8 saved for every $1 spent.",
          "We have a CRM": "AcquireAI integrates with HubSpot, Salesforce, and Zoho in under an hour.",
          "Not the right time": "Every month you wait, competitors gain ground. Onboarding takes just 2 hours.",
        },
      });
    } finally {
      setPitchLoading(false);
    }
  };

  const generatePersona = async () => {
    setPersonaLoading(true);
    try {
      const res = await aiApi.generatePersona(personaForm);
      setPersonaResult(res.data);
    } catch {
      setPersonaResult({
        name: `The ${personaForm.job_title || "Decision Maker"}`,
        archetype: "Pragmatic Problem Solver",
        goals: ["Reduce operational costs by 30%", "Scale revenue without adding headcount", "Prove ROI to the board"],
        pain_points: ["Too many tools, not enough actionable insight", "Sales team spending time on admin, not selling", "Inconsistent lead quality from marketing"],
        buying_triggers: ["Missed quarterly targets", "Competitor wins a key account", "Board pressure on growth metrics"],
        communication_style: "Data-driven, direct, values brevity. Prefers facts over flair.",
        preferred_channels: ["LinkedIn DM", "Work email", "Peer referrals & G2 reviews"],
        decision_timeline: "30–60 days with internal approval process",
      });
    } finally {
      setPersonaLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col p-4 md:p-6 gap-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
          <Bot className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold">AI Agent</h1>
          <div className="flex items-center gap-1.5 text-xs text-zinc-500">
            <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full inline-block animate-pulse" />
            Powered by LangChain + GPT
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-zinc-900 border border-zinc-800 rounded-xl p-1 w-fit">
        {TABS.map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={cn("px-4 py-1.5 rounded-lg text-sm font-medium transition-all", activeTab === tab ? "bg-indigo-600 text-white" : "text-zinc-400 hover:text-zinc-200")}>
            {tab}
          </button>
        ))}
      </div>

      {/* ── Chat Tab ───────────────────────────────────────────────────────── */}
      {activeTab === "Chat" && (
        <div className="flex-1 flex flex-col min-h-0 glass rounded-2xl overflow-hidden">
          {/* Quick actions */}
          <div className="flex gap-2 p-3 border-b border-zinc-800 overflow-x-auto">
            {QUICK_ACTIONS.map(({ icon: Icon, label, prompt }) => (
              <button key={label} onClick={() => sendMessage(prompt)}
                className="flex items-center gap-1.5 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-300 px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors flex-shrink-0">
                <Icon className="w-3 h-3 text-indigo-400" /> {label}
              </button>
            ))}
            <button onClick={() => { setMessages([{ role: "assistant", content: "Conversation cleared. How can I help you?", suggestions: [] }]); setConversationId(undefined); }}
              className="flex items-center gap-1.5 text-zinc-500 hover:text-zinc-300 px-2 py-1.5 rounded-xl text-xs transition-colors flex-shrink-0 ml-auto">
              <RefreshCw className="w-3 h-3" /> Clear
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg, i) => <MessageBubble key={i} msg={msg} />)}
            {loading && (
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center flex-shrink-0">
                  <Bot className="w-4 h-4 text-white" />
                </div>
                <div className="bg-zinc-800 rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-1">
                  {[0, 0.2, 0.4].map(d => (
                    <motion.div key={d} className="w-1.5 h-1.5 bg-indigo-400 rounded-full"
                      animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.8, delay: d }} />
                  ))}
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="p-3 border-t border-zinc-800">
            <div className="flex gap-2">
              <input value={input} onChange={e => setInput(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
                placeholder="Ask me anything about your leads, pipeline, or customers…"
                className="flex-1 bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500 placeholder:text-zinc-600" />
              <button onClick={() => sendMessage()} disabled={!input.trim() || loading}
                className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white p-2.5 rounded-xl transition-colors flex-shrink-0">
                <Send className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-zinc-600 mt-1.5 text-center">AI responses may not always be accurate. Verify important information.</p>
          </div>
        </div>
      )}

      {/* ── Email Generator Tab ────────────────────────────────────────────── */}
      {activeTab === "Email Generator" && (
        <div className="flex-1 grid lg:grid-cols-2 gap-4 min-h-0 overflow-auto">
          <div className="glass rounded-2xl p-5 space-y-4 h-fit">
            <h3 className="font-semibold flex items-center gap-2"><Mail className="w-4 h-4 text-indigo-400" />Email Parameters</h3>
            {[
              { label: "Lead Name", key: "lead_name", placeholder: "Rahul Sharma" },
              { label: "Company", key: "company", placeholder: "TechCorp Ltd" },
              { label: "Product/Service", key: "product", placeholder: "AcquireAI" },
            ].map(({ label, key, placeholder }) => (
              <div key={key}>
                <label className="text-xs font-medium text-zinc-400 block mb-1">{label}</label>
                <input value={(emailForm as any)[key]} onChange={e => setEmailForm(f => ({ ...f, [key]: e.target.value }))} placeholder={placeholder}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 placeholder:text-zinc-600" />
              </div>
            ))}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-zinc-400 block mb-1">Email Type</label>
                <select value={emailForm.purpose} onChange={e => setEmailForm(f => ({ ...f, purpose: e.target.value }))}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 text-zinc-100">
                  {["intro","follow_up","cold_outreach","proposal"].map(o => <option key={o} value={o}>{o.replace("_"," ").replace(/\b\w/g,c=>c.toUpperCase())}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-zinc-400 block mb-1">Tone</label>
                <select value={emailForm.tone} onChange={e => setEmailForm(f => ({ ...f, tone: e.target.value }))}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 text-zinc-100">
                  {["professional","casual","urgent"].map(o => <option key={o} value={o} className="capitalize">{o.charAt(0).toUpperCase()+o.slice(1)}</option>)}
                </select>
              </div>
            </div>
            <button onClick={generateEmail} disabled={emailLoading}
              className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-colors">
              {emailLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Sparkles className="w-4 h-4" /> Generate Email</>}
            </button>
          </div>

          {emailResult ? (
            <div className="glass rounded-2xl p-5 space-y-4 h-fit">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-emerald-400">Generated Email</h3>
                <button onClick={() => { navigator.clipboard.writeText(`Subject: ${emailResult.subject}\n\n${emailResult.body}`); toast.success("Copied!"); }}
                  className="text-xs text-zinc-500 hover:text-white flex items-center gap-1"><Copy className="w-3 h-3" /> Copy all</button>
              </div>
              <div className="bg-zinc-800/60 rounded-xl p-3 border border-zinc-700">
                <span className="text-xs text-zinc-500 block mb-1">Subject</span>
                <p className="text-sm font-medium">{emailResult.subject}</p>
              </div>
              <div className="bg-zinc-800/60 rounded-xl p-4 border border-zinc-700">
                <span className="text-xs text-zinc-500 block mb-2">Body</span>
                <pre className="text-sm text-zinc-200 whitespace-pre-wrap font-sans leading-relaxed">{emailResult.body}</pre>
              </div>
              <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-xl p-3">
                <span className="text-xs text-zinc-500 block mb-1">CTA</span>
                <p className="text-sm font-medium text-indigo-300">{emailResult.cta}</p>
              </div>
            </div>
          ) : (
            <div className="glass rounded-2xl p-5 flex flex-col items-center justify-center text-center h-64">
              <Mail className="w-10 h-10 text-zinc-700 mb-3" />
              <p className="text-zinc-500 text-sm">Fill in the parameters and generate a personalised email</p>
            </div>
          )}
        </div>
      )}

      {/* ── Sales Pitch Tab ────────────────────────────────────────────────── */}
      {activeTab === "Sales Pitch" && (
        <div className="flex-1 grid lg:grid-cols-2 gap-4 min-h-0 overflow-auto">
          <div className="glass rounded-2xl p-5 space-y-4 h-fit">
            <h3 className="font-semibold flex items-center gap-2"><Megaphone className="w-4 h-4 text-purple-400" />Pitch Parameters</h3>
            {[
              { label: "Product/Service", key: "product", placeholder: "AcquireAI" },
              { label: "Target Industry", key: "industry", placeholder: "FinTech, E-Commerce, SaaS…" },
              { label: "Budget Range", key: "budget_range", placeholder: "$5,000–$20,000/year" },
              { label: "Pain Points (comma-separated)", key: "target_pain_points", placeholder: "slow follow-up, manual lead scoring, poor CRM data" },
            ].map(({ label, key, placeholder }) => (
              <div key={key}>
                <label className="text-xs font-medium text-zinc-400 block mb-1">{label}</label>
                <input value={(pitchForm as any)[key]} onChange={e => setPitchForm(f => ({ ...f, [key]: e.target.value }))} placeholder={placeholder}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 placeholder:text-zinc-600" />
              </div>
            ))}
            <button onClick={generatePitch} disabled={pitchLoading}
              className="w-full bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-colors">
              {pitchLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Sparkles className="w-4 h-4" /> Generate Pitch</>}
            </button>
          </div>

          {pitchResult ? (
            <div className="glass rounded-2xl p-5 space-y-3 overflow-y-auto max-h-[600px]">
              <h3 className="font-semibold text-purple-400">Sales Pitch</h3>
              {[
                { label: "Hook", value: pitchResult.hook, color: "border-yellow-500/20 bg-yellow-500/5" },
                { label: "Problem", value: pitchResult.problem, color: "border-red-500/20 bg-red-500/5" },
                { label: "Solution", value: pitchResult.solution, color: "border-indigo-500/20 bg-indigo-500/5" },
              ].map(({ label, value, color }) => (
                <div key={label} className={`rounded-xl p-3 border ${color}`}>
                  <span className="text-xs text-zinc-500 block mb-1">{label}</span>
                  <p className="text-sm text-zinc-200">{value}</p>
                </div>
              ))}
              <div className="bg-zinc-800/60 rounded-xl p-3 border border-zinc-700">
                <span className="text-xs text-zinc-500 block mb-2">Value Propositions</span>
                {pitchResult.value_props?.map((v: string, i: number) => (
                  <div key={i} className="flex items-center gap-2 text-sm text-zinc-300 mb-1">
                    <Check className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />{v}
                  </div>
                ))}
              </div>
              <div className="bg-zinc-800/60 rounded-xl p-3 border border-zinc-700">
                <span className="text-xs text-zinc-500 block mb-2">Objection Handlers</span>
                {Object.entries(pitchResult.objection_handlers || {}).map(([q, a]) => (
                  <div key={q} className="mb-2">
                    <p className="text-xs font-medium text-zinc-400">❓ {q}</p>
                    <p className="text-xs text-zinc-300 mt-0.5">✅ {a as string}</p>
                  </div>
                ))}
              </div>
              <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-3">
                <span className="text-xs text-zinc-500 block mb-1">CTA</span>
                <p className="text-sm font-medium text-emerald-300">{pitchResult.cta}</p>
              </div>
            </div>
          ) : (
            <div className="glass rounded-2xl p-5 flex flex-col items-center justify-center text-center h-64">
              <Megaphone className="w-10 h-10 text-zinc-700 mb-3" />
              <p className="text-zinc-500 text-sm">Generate a tailored sales pitch with objection handlers</p>
            </div>
          )}
        </div>
      )}

      {/* ── Persona Builder Tab ────────────────────────────────────────────── */}
      {activeTab === "Persona Builder" && (
        <div className="flex-1 grid lg:grid-cols-2 gap-4 min-h-0 overflow-auto">
          <div className="glass rounded-2xl p-5 space-y-4 h-fit">
            <h3 className="font-semibold flex items-center gap-2"><Target className="w-4 h-4 text-cyan-400" />Customer Persona Parameters</h3>
            {[
              { label: "Job Title", key: "job_title", placeholder: "VP Sales, CTO, Founder…" },
              { label: "Industry", key: "industry", placeholder: "FinTech, SaaS, E-Commerce…" },
              { label: "Company Size", key: "company_size", placeholder: "1–50, 51–200, 200+…" },
            ].map(({ label, key, placeholder }) => (
              <div key={key}>
                <label className="text-xs font-medium text-zinc-400 block mb-1">{label}</label>
                <input value={(personaForm as any)[key]} onChange={e => setPersonaForm(f => ({ ...f, [key]: e.target.value }))} placeholder={placeholder}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 placeholder:text-zinc-600" />
              </div>
            ))}
            <button onClick={generatePersona} disabled={personaLoading}
              className="w-full bg-cyan-700 hover:bg-cyan-600 disabled:opacity-50 text-white py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-colors">
              {personaLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Sparkles className="w-4 h-4" /> Build Persona</>}
            </button>
          </div>

          {personaResult ? (
            <div className="glass rounded-2xl p-5 space-y-4 overflow-y-auto max-h-[600px]">
              <div>
                <h3 className="font-bold text-xl text-cyan-400">{personaResult.name}</h3>
                <p className="text-sm text-zinc-400">{personaResult.archetype}</p>
              </div>
              {[
                { label: "🎯 Goals", items: personaResult.goals, color: "text-emerald-300" },
                { label: "😤 Pain Points", items: personaResult.pain_points, color: "text-red-300" },
                { label: "⚡ Buying Triggers", items: personaResult.buying_triggers, color: "text-yellow-300" },
                { label: "📢 Preferred Channels", items: personaResult.preferred_channels, color: "text-indigo-300" },
              ].map(({ label, items, color }) => (
                <div key={label} className="bg-zinc-800/60 rounded-xl p-3 border border-zinc-700">
                  <span className="text-xs font-medium text-zinc-400 block mb-2">{label}</span>
                  {items?.map((item: string, i: number) => (
                    <div key={i} className={`text-sm ${color} mb-1`}>• {item}</div>
                  ))}
                </div>
              ))}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-zinc-800/60 rounded-xl p-3 border border-zinc-700">
                  <span className="text-xs text-zinc-500 block mb-1">Communication Style</span>
                  <p className="text-sm text-zinc-200">{personaResult.communication_style}</p>
                </div>
                <div className="bg-zinc-800/60 rounded-xl p-3 border border-zinc-700">
                  <span className="text-xs text-zinc-500 block mb-1">Decision Timeline</span>
                  <p className="text-sm text-zinc-200">{personaResult.decision_timeline}</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="glass rounded-2xl p-5 flex flex-col items-center justify-center text-center h-64">
              <Target className="w-10 h-10 text-zinc-700 mb-3" />
              <p className="text-zinc-500 text-sm">Build a detailed customer persona to guide your outreach strategy</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

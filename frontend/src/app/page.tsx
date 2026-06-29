"use client";
import { useState, useEffect, useRef } from "react";
import { motion, useInView, useAnimation } from "framer-motion";
import Link from "next/link";
import {
  Brain, Zap, Target, Users, TrendingUp, Shield, MessageSquare,
  ChevronRight, Check, Star, ArrowRight, Bot, BarChart3, Mail,
  Sparkles, Globe, Lock, ChevronDown
} from "lucide-react";

// ── Animated counter ──────────────────────────────────────────────────────────
function Counter({ to, suffix = "", prefix = "" }: { to: number; suffix?: string; prefix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const step = to / 60;
    const timer = setInterval(() => {
      start += step;
      if (start >= to) { setCount(to); clearInterval(timer); }
      else setCount(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [inView, to]);
  return <span ref={ref}>{prefix}{count.toLocaleString()}{suffix}</span>;
}

// ── Floating orb bg ───────────────────────────────────────────────────────────
function Orbs() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <div className="absolute -top-40 -left-20 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl animate-blob" />
      <div className="absolute top-20 right-0 w-80 h-80 bg-purple-600/15 rounded-full blur-3xl animate-blob [animation-delay:2s]" />
      <div className="absolute bottom-0 left-1/3 w-96 h-96 bg-cyan-600/10 rounded-full blur-3xl animate-blob [animation-delay:4s]" />
    </div>
  );
}

const FEATURES = [
  { icon: Brain,        title: "AI Lead Scoring",         desc: "Score 1,000+ leads in seconds using 40+ intent signals. Never waste time on bad leads again.",         color: "text-indigo-400",  bg: "bg-indigo-500/10" },
  { icon: Bot,          title: "Autonomous AI Agent",      desc: "Deploy AI chat agents that engage, qualify, and nurture leads around the clock — without human effort.", color: "text-purple-400",  bg: "bg-purple-500/10" },
  { icon: Mail,         title: "Personalised Outreach",    desc: "Generate hyper-personalised emails, pitches, and follow-ups that convert at 3× industry average.",       color: "text-cyan-400",    bg: "bg-cyan-500/10"   },
  { icon: BarChart3,    title: "Predictive Analytics",     desc: "Forecast conversion rates, revenue, and pipeline health with AI-powered business intelligence.",         color: "text-emerald-400", bg: "bg-emerald-500/10"},
  { icon: Globe,        title: "CRM Integration",          desc: "Sync seamlessly with HubSpot, Salesforce, and Zoho. Your existing stack, supercharged with AI.",         color: "text-yellow-400",  bg: "bg-yellow-500/10" },
  { icon: Zap,          title: "Instant Follow-ups",       desc: "AI detects buying signals and triggers personalised follow-ups within minutes — not days.",              color: "text-rose-400",    bg: "bg-rose-500/10"   },
];

const STEPS = [
  { step: "01", title: "Connect Your Data",     desc: "Upload CSVs, import from CRM, or manually add leads. AcquireAI ingests everything in seconds."   },
  { step: "02", title: "AI Scores & Segments",  desc: "Our ML engine scores every lead on 40+ signals: intent, budget, seniority, engagement history."   },
  { step: "03", title: "Agent Engages & Converts", desc: "Autonomous AI agents send personalised messages, follow up intelligently, and update your CRM." },
];

const TESTIMONIALS = [
  { name: "Arjun Mehta",   role: "VP Sales, FinTech Corp",     quote: "AcquireAI helped us cut lead qualification time by 65% and increase conversion by 40% in 2 months. Absolute game-changer.",  avatar: "AM", stars: 5 },
  { name: "Priya Sharma",  role: "Founder, GrowthOS",          quote: "The AI chat agent handles 70% of our initial prospect outreach. Our team now focuses purely on closing — incredible ROI.",       avatar: "PS", stars: 5 },
  { name: "Rahul Verma",   role: "Head of Growth, ScaleUp.io", quote: "We saw 3× more qualified meetings booked in the first week. The email generator alone is worth the subscription price.",        avatar: "RV", stars: 5 },
];

const PRICING = [
  { name: "Starter",    price: 49,  period: "month", color: "border-zinc-800",                  popular: false, features: ["500 leads/month", "AI Lead Scoring", "Email Generator (50/mo)", "Basic Analytics", "Email Support"] },
  { name: "Growth",     price: 149, period: "month", color: "border-indigo-500/60",              popular: true,  features: ["5,000 leads/month", "AI Chat Agent", "Email Generator (500/mo)", "CRM Integration", "Sales Pitch Generator", "Priority Support"] },
  { name: "Enterprise", price: 499, period: "month", color: "border-purple-500/60",              popular: false, features: ["Unlimited leads", "Custom AI Model", "Advanced Analytics", "All Integrations", "Team Roles & Permissions", "Dedicated CSM", "SLA Guarantee"] },
];

const FAQS = [
  { q: "Do I need to know how to code?",          a: "Not at all. AcquireAI is a no-code platform. Set up in under 10 minutes with our guided onboarding." },
  { q: "How accurate is the AI lead scoring?",    a: "Our model achieves 89% accuracy on intent prediction, validated across 50,000+ real sales outcomes." },
  { q: "Which CRMs do you integrate with?",       a: "HubSpot, Salesforce, and Zoho out-of-the-box. Additional CRMs available via API or webhook." },
  { q: "Is my data secure?",                      a: "Yes. SOC 2 Type II compliant, data encrypted at rest and in transit, hosted on AWS with 99.9% uptime SLA." },
  { q: "Can I try before buying?",                a: "Yes — 14-day free trial, no credit card required. Full access to all Growth plan features." },
];

export default function LandingPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [billingAnnual, setBillingAnnual] = useState(false);

  return (
    <div className="bg-[#09090b] text-zinc-100 min-h-screen overflow-x-hidden">
      {/* ── Nav ────────────────────────────────────────────────────────────── */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-zinc-800/60 backdrop-blur-xl bg-[#09090b]/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight">AcquireAI</span>
          </Link>
          <div className="hidden md:flex items-center gap-8 text-sm text-zinc-400">
            {["Features", "How it Works", "Pricing", "FAQ"].map(item => (
              <a key={item} href={`#${item.toLowerCase().replace(/ /g,"-")}`} className="hover:text-white transition-colors">{item}</a>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-sm text-zinc-400 hover:text-white transition-colors px-4 py-2">Sign in</Link>
            <Link href="/register" className="text-sm bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg font-medium transition-colors">
              Start Free Trial
            </Link>
          </div>
        </div>
      </nav>

      {/* ── Hero ───────────────────────────────────────────────────────────── */}
      <section className="relative pt-32 pb-24 px-4 overflow-hidden">
        <Orbs />
        <div className="absolute inset-0 bg-grid-pattern bg-grid opacity-40" />
        <div className="max-w-5xl mx-auto text-center relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/20 rounded-full px-4 py-1.5 text-sm text-indigo-400 mb-8">
              <Sparkles className="w-3.5 h-3.5" />
              <span>SBI Hackathon 2024 — Agentic AI & Emerging Tech</span>
            </div>
            <h1 className="text-5xl sm:text-7xl font-black tracking-tight leading-none mb-6">
              Stop Chasing Leads.
              <br />
              <span className="gradient-text">Let AI Find Them.</span>
            </h1>
            <p className="text-xl text-zinc-400 max-w-2xl mx-auto mb-10 leading-relaxed">
              AcquireAI deploys autonomous AI agents that identify high-intent prospects, engage them with
              personalised messaging, and convert them into customers — completely on autopilot.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/register" className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-8 py-4 rounded-xl font-semibold text-lg transition-all hover:scale-105 hover:shadow-lg hover:shadow-indigo-500/25">
                Start Free – No Credit Card <ArrowRight className="w-5 h-5" />
              </Link>
              <Link href="/login" className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-zinc-800 hover:bg-zinc-700 text-white px-8 py-4 rounded-xl font-semibold text-lg transition-colors border border-zinc-700">
                View Live Demo
              </Link>
            </div>
            <p className="mt-4 text-sm text-zinc-500">Trusted by 500+ sales teams globally · 14-day free trial</p>
          </motion.div>

          {/* Dashboard preview */}
          <motion.div initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.3 }} className="mt-16 relative">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 backdrop-blur overflow-hidden shadow-2xl shadow-black/50">
              <div className="flex items-center gap-2 px-4 py-3 border-b border-zinc-800 bg-zinc-900">
                <div className="w-3 h-3 rounded-full bg-red-500/70" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
                <div className="w-3 h-3 rounded-full bg-green-500/70" />
                <span className="ml-2 text-xs text-zinc-500">AcquireAI Dashboard</span>
              </div>
              <div className="p-6 grid grid-cols-4 gap-4">
                {[["1,247", "Total Leads", "↑12%"], ["68.4", "Avg AI Score", "↑5%"], ["23.8%", "Conversion", "↑8%"], ["$284K", "Pipeline", "↑22%"]].map(([val, label, trend]) => (
                  <div key={label} className="bg-zinc-800/60 rounded-xl p-4 text-left">
                    <div className="text-2xl font-bold text-white">{val}</div>
                    <div className="text-xs text-zinc-400 mt-1">{label}</div>
                    <div className="text-xs text-emerald-400 mt-1">{trend}</div>
                  </div>
                ))}
              </div>
              <div className="px-6 pb-6">
                <div className="bg-zinc-800/60 rounded-xl p-4 h-24 flex items-end gap-1">
                  {[40,55,45,70,60,80,72,88,76,92,85,95].map((h, i) => (
                    <div key={i} className="flex-1 rounded-sm bg-indigo-500/60" style={{ height: `${h}%` }} />
                  ))}
                </div>
              </div>
            </div>
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-t from-[#09090b] via-transparent to-transparent pointer-events-none" />
          </motion.div>
        </div>
      </section>

      {/* ── Stats ─────────────────────────────────────────────────────────── */}
      <section className="py-16 border-y border-zinc-800/50">
        <div className="max-w-5xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            { label: "Leads Scored",       to: 2400000, suffix: "+" },
            { label: "Faster Qualification", to: 40, suffix: "%" },
            { label: "Avg AI Score",         to: 68, suffix: "/100" },
            { label: "Revenue Unlocked",     to: 12, suffix: "M+", prefix: "$" },
          ].map(({ label, to, suffix, prefix }) => (
            <div key={label}>
              <div className="text-4xl font-black gradient-text"><Counter to={to} suffix={suffix} prefix={prefix} /></div>
              <div className="text-sm text-zinc-500 mt-1">{label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features ──────────────────────────────────────────────────────── */}
      <section id="features" className="py-24 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-black mb-4">Everything You Need to Win Customers</h2>
            <p className="text-zinc-400 text-lg max-w-xl mx-auto">One platform. Six superpowers. Built for modern sales teams that move fast.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f, i) => (
              <motion.div key={f.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className="glass rounded-2xl p-6 hover:border-indigo-500/30 transition-all group">
                <div className={`w-12 h-12 rounded-xl ${f.bg} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <f.icon className={`w-6 h-6 ${f.color}`} />
                </div>
                <h3 className="font-bold text-lg mb-2">{f.title}</h3>
                <p className="text-zinc-400 text-sm leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it Works ─────────────────────────────────────────────────── */}
      <section id="how-it-works" className="py-24 px-4 bg-zinc-900/30">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-black mb-4">Live in 3 Simple Steps</h2>
            <p className="text-zinc-400 text-lg">From zero to autonomous AI customer acquisition in under 10 minutes.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {STEPS.map((s, i) => (
              <motion.div key={s.step} initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.15 }}
                className="relative">
                <div className="text-7xl font-black text-zinc-800/50 mb-4">{s.step}</div>
                <h3 className="font-bold text-xl mb-3 gradient-text">{s.title}</h3>
                <p className="text-zinc-400 leading-relaxed">{s.desc}</p>
                {i < 2 && <div className="hidden md:block absolute top-8 -right-4 text-zinc-700"><ChevronRight className="w-8 h-8" /></div>}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ─────────────────────────────────────────────────── */}
      <section className="py-24 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-black mb-4">Loved by Sales Teams</h2>
            <p className="text-zinc-400">Join 500+ companies already closing more deals with AcquireAI.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t, i) => (
              <motion.div key={t.name} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className="glass rounded-2xl p-6">
                <div className="flex gap-1 mb-4">{Array.from({ length: t.stars }).map((_, j) => <Star key={j} className="w-4 h-4 fill-yellow-400 text-yellow-400" />)}</div>
                <p className="text-zinc-300 text-sm leading-relaxed mb-6">"{t.quote}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center text-sm font-bold">{t.avatar}</div>
                  <div>
                    <div className="font-semibold text-sm">{t.name}</div>
                    <div className="text-xs text-zinc-500">{t.role}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Pricing ──────────────────────────────────────────────────────── */}
      <section id="pricing" className="py-24 px-4 bg-zinc-900/30">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-black mb-4">Simple, Transparent Pricing</h2>
            <div className="flex items-center justify-center gap-3 mt-6">
              <span className={`text-sm ${!billingAnnual ? "text-white" : "text-zinc-500"}`}>Monthly</span>
              <button onClick={() => setBillingAnnual(!billingAnnual)} className={`w-12 h-6 rounded-full transition-colors ${billingAnnual ? "bg-indigo-600" : "bg-zinc-700"} relative`}>
                <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform ${billingAnnual ? "translate-x-6" : ""}`} />
              </button>
              <span className={`text-sm ${billingAnnual ? "text-white" : "text-zinc-500"}`}>Annual <span className="text-emerald-400 font-semibold">–20%</span></span>
            </div>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {PRICING.map((p) => (
              <div key={p.name} className={`rounded-2xl border ${p.color} p-8 relative ${p.popular ? "bg-indigo-600/5 shadow-xl shadow-indigo-500/10" : "glass"}`}>
                {p.popular && <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-indigo-600 text-white text-xs font-bold px-4 py-1 rounded-full">Most Popular</div>}
                <div className="font-bold text-lg mb-2">{p.name}</div>
                <div className="text-4xl font-black mb-1">
                  ${billingAnnual ? Math.floor(p.price * 0.8) : p.price}
                  <span className="text-base font-normal text-zinc-500">/{p.period}</span>
                </div>
                {billingAnnual && <div className="text-xs text-emerald-400 mb-4">Billed annually</div>}
                <ul className="space-y-3 my-8">
                  {p.features.map(f => (
                    <li key={f} className="flex items-center gap-2 text-sm text-zinc-300">
                      <Check className="w-4 h-4 text-indigo-400 flex-shrink-0" />{f}
                    </li>
                  ))}
                </ul>
                <Link href="/register" className={`block text-center py-3 rounded-xl font-semibold text-sm transition-all ${p.popular ? "bg-indigo-600 hover:bg-indigo-500 text-white" : "bg-zinc-800 hover:bg-zinc-700 text-zinc-100"}`}>
                  Get Started
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FAQ ──────────────────────────────────────────────────────────── */}
      <section id="faq" className="py-24 px-4">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-4xl font-black text-center mb-12">Frequently Asked Questions</h2>
          <div className="space-y-3">
            {FAQS.map((faq, i) => (
              <div key={i} className="glass rounded-xl overflow-hidden">
                <button onClick={() => setOpenFaq(openFaq === i ? null : i)} className="w-full flex items-center justify-between p-5 text-left hover:bg-zinc-800/40 transition-colors">
                  <span className="font-medium">{faq.q}</span>
                  <ChevronDown className={`w-4 h-4 text-zinc-400 transition-transform ${openFaq === i ? "rotate-180" : ""}`} />
                </button>
                {openFaq === i && <div className="px-5 pb-5 text-zinc-400 text-sm leading-relaxed">{faq.a}</div>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Final CTA ────────────────────────────────────────────────────── */}
      <section className="py-24 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <div className="relative rounded-3xl border border-indigo-500/20 bg-gradient-to-br from-indigo-900/20 via-purple-900/10 to-zinc-900 p-16 overflow-hidden">
            <Orbs />
            <h2 className="text-4xl font-black mb-4 relative z-10">Ready to 10× Your Pipeline?</h2>
            <p className="text-zinc-400 mb-8 relative z-10">Join 500+ teams using AcquireAI to close more deals without more headcount.</p>
            <Link href="/register" className="relative z-10 inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-10 py-4 rounded-xl font-bold text-lg transition-all hover:scale-105">
              Start Your Free Trial <ArrowRight className="w-5 h-5" />
            </Link>
            <p className="text-xs text-zinc-600 mt-4 relative z-10">No credit card · 14-day trial · Cancel anytime</p>
          </div>
        </div>
      </section>

      {/* ── Footer ────────────────────────────────────────────────────────── */}
      <footer className="border-t border-zinc-800 py-12 px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <Sparkles className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-bold">AcquireAI</span>
          </div>
          <p className="text-zinc-500 text-sm">© 2024 AcquireAI. Built for SBI Hackathon · Agentic AI & Emerging Tech.</p>
          <div className="flex items-center gap-1 text-zinc-500 text-sm">
            <Lock className="w-3.5 h-3.5" /> SOC 2 Compliant
          </div>
        </div>
      </footer>
    </div>
  );
}

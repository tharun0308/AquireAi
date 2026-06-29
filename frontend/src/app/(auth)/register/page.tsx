"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { Eye, EyeOff, Sparkles, ArrowRight, Loader2, Check } from "lucide-react";
import toast from "react-hot-toast";
import { authApi } from "@/lib/api";
import { useAuthStore } from "@/store/auth";

export default function RegisterPage() {
  const router = useRouter();
  const { login } = useAuthStore();
  const [form, setForm] = useState({ email: "", full_name: "", company: "", password: "", confirm: "" });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const update = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  const strength = () => {
    const v = form.password;
    if (!v) return 0;
    let s = 0;
    if (v.length >= 8) s++;
    if (/[A-Z]/.test(v)) s++;
    if (/[0-9]/.test(v)) s++;
    if (/[^A-Za-z0-9]/.test(v)) s++;
    return s;
  };
  const sw = strength();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.email || !form.full_name || !form.password) { toast.error("Please fill in all required fields"); return; }
    if (form.password !== form.confirm) { toast.error("Passwords do not match"); return; }
    if (form.password.length < 8) { toast.error("Password must be at least 8 characters"); return; }
    setLoading(true);
    try {
      await authApi.register({ email: form.email, full_name: form.full_name, company: form.company, password: form.password });
      await login(form.email, form.password);
      toast.success("Account created! Welcome to AcquireAI 🎉");
      router.push("/dashboard");
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#09090b] flex">
      <div className="hidden lg:flex flex-1 flex-col justify-between p-12 bg-gradient-to-br from-indigo-950/50 via-[#09090b] to-purple-950/30 border-r border-zinc-800">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center"><Sparkles className="w-5 h-5 text-white" /></div>
          <span className="text-xl font-bold">AcquireAI</span>
        </Link>
        <div className="space-y-4">
          {["AI-powered lead scoring — 40+ intent signals", "Autonomous AI chat agents, 24/7", "Seamless CRM sync in under 1 hour", "Generate personalised emails in seconds", "14-day free trial, no credit card"].map(item => (
            <div key={item} className="flex items-center gap-3 text-zinc-300">
              <div className="w-5 h-5 rounded-full bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center flex-shrink-0">
                <Check className="w-3 h-3 text-indigo-400" />
              </div>
              <span className="text-sm">{item}</span>
            </div>
          ))}
        </div>
        <p className="text-zinc-600 text-xs">© 2024 AcquireAI — SBI Hackathon Submission</p>
      </div>

      <div className="flex-1 flex items-center justify-center p-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
          <h1 className="text-3xl font-black mb-2">Create your account</h1>
          <p className="text-zinc-400 mb-8">Start your 14-day free trial — no card needed</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {[
              { label: "Full name *", key: "full_name", type: "text", placeholder: "Arjun Mehta" },
              { label: "Work email *", key: "email", type: "email", placeholder: "you@company.com" },
              { label: "Company", key: "company", type: "text", placeholder: "Acme Corp (optional)" },
            ].map(({ label, key, type, placeholder }) => (
              <div key={key}>
                <label className="text-sm font-medium text-zinc-300 block mb-1.5">{label}</label>
                <input type={type} value={form[key as keyof typeof form]} onChange={update(key as keyof typeof form)} placeholder={placeholder}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors placeholder:text-zinc-600" />
              </div>
            ))}

            <div>
              <label className="text-sm font-medium text-zinc-300 block mb-1.5">Password *</label>
              <div className="relative">
                <input type={showPw ? "text" : "password"} value={form.password} onChange={update("password")} placeholder="Min. 8 characters"
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 pr-11 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors placeholder:text-zinc-600" />
                <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300">
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {form.password && (
                <div className="mt-2 flex gap-1">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className={`flex-1 h-1 rounded-full transition-colors ${i < sw ? ["bg-red-500", "bg-orange-500", "bg-yellow-500", "bg-emerald-500"][sw - 1] : "bg-zinc-800"}`} />
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="text-sm font-medium text-zinc-300 block mb-1.5">Confirm password *</label>
              <input type="password" value={form.confirm} onChange={update("confirm")} placeholder="Repeat password"
                className={`w-full bg-zinc-900 border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 transition-colors placeholder:text-zinc-600 ${form.confirm && form.confirm !== form.password ? "border-red-500 focus:border-red-500 focus:ring-red-500" : "border-zinc-800 focus:border-indigo-500 focus:ring-indigo-500"}`} />
            </div>

            <button type="submit" disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl py-3 font-semibold text-sm flex items-center justify-center gap-2 transition-colors mt-2">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><span>Create Account</span><ArrowRight className="w-4 h-4" /></>}
            </button>
          </form>

          <p className="text-center text-sm text-zinc-500 mt-6">
            Already have an account?{" "}
            <Link href="/login" className="text-indigo-400 hover:text-indigo-300 font-medium">Sign in</Link>
          </p>
          <p className="text-center text-xs text-zinc-600 mt-4">
            By creating an account, you agree to our Terms of Service and Privacy Policy.
          </p>
        </motion.div>
      </div>
    </div>
  );
}

"use client";
import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, Users, Bot, BarChart3, Globe, Bell, Settings,
  Shield, LogOut, Sparkles, Menu, X, ChevronRight, Zap
} from "lucide-react";
import { useAuthStore } from "@/store/auth";
import { notificationsApi } from "@/lib/api";
import { cn, getInitials } from "@/lib/utils";

const NAV = [
  { href: "/dashboard",      label: "Dashboard",     icon: LayoutDashboard },
  { href: "/leads",          label: "Leads",         icon: Users           },
  { href: "/ai-agent",       label: "AI Agent",      icon: Bot             },
  { href: "/analytics",      label: "Analytics",     icon: BarChart3       },
  { href: "/crm",            label: "CRM",           icon: Globe           },
  { href: "/notifications",  label: "Notifications", icon: Bell            },
  { href: "/settings",       label: "Settings",      icon: Settings        },
  { href: "/admin",          label: "Admin",         icon: Shield          },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, logout, fetchMe } = useAuthStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    if (!user) {
      const token = localStorage.getItem("access_token");
      if (!token) { router.push("/login"); return; }
      fetchMe();
    }
  }, [user, fetchMe, router]);

  useEffect(() => {
    notificationsApi.list().then(r => {
      setUnread(r.data.filter((n: any) => !n.is_read).length);
    }).catch(() => {});
  }, []);

  if (!user) {
    return (
      <div className="min-h-screen bg-[#09090b] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const Sidebar = ({ mobile = false }) => (
    <div className={cn("flex flex-col h-full bg-zinc-900/95 backdrop-blur border-r border-zinc-800", mobile ? "w-72" : "w-64")}>
      {/* Logo */}
      <div className="flex items-center gap-2 px-5 py-4 border-b border-zinc-800">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center flex-shrink-0">
          <Sparkles className="w-4 h-4 text-white" />
        </div>
        <span className="font-bold text-base">AcquireAI</span>
        <div className="ml-auto bg-indigo-500/20 text-indigo-400 text-xs px-2 py-0.5 rounded-full font-medium">v1.0</div>
      </div>

      {/* AI Status */}
      <div className="mx-3 mt-3 bg-indigo-500/5 border border-indigo-500/20 rounded-xl p-3 flex items-center gap-2">
        <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
        <span className="text-xs text-indigo-300 font-medium">AI Agent Active</span>
        <Zap className="w-3 h-3 text-indigo-400 ml-auto" />
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || (href !== "/dashboard" && pathname.startsWith(href));
          return (
            <Link key={href} href={href} onClick={() => setSidebarOpen(false)}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group",
                active ? "bg-indigo-600/20 text-indigo-300 border border-indigo-500/30"
                       : "text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
              )}>
              <Icon className={cn("w-4 h-4 flex-shrink-0", active ? "text-indigo-400" : "group-hover:text-zinc-200")} />
              {label}
              {label === "Notifications" && unread > 0 && (
                <span className="ml-auto bg-indigo-600 text-white text-xs px-1.5 py-0.5 rounded-full">{unread}</span>
              )}
              {active && <ChevronRight className="w-3 h-3 ml-auto text-indigo-400" />}
            </Link>
          );
        })}
      </nav>

      {/* User */}
      <div className="border-t border-zinc-800 p-3">
        <div className="flex items-center gap-3 p-2 rounded-xl hover:bg-zinc-800 transition-colors">
          <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-xs font-bold flex-shrink-0">
            {getInitials(user.full_name)}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium truncate">{user.full_name}</div>
            <div className="text-xs text-zinc-500 capitalize truncate">{user.role}</div>
          </div>
          <button onClick={logout} title="Logout" className="text-zinc-600 hover:text-red-400 transition-colors p-1">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-[#09090b]">
      {/* Desktop sidebar */}
      <div className="hidden md:flex flex-shrink-0"><Sidebar /></div>

      {/* Mobile sidebar overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-40 md:hidden" onClick={() => setSidebarOpen(false)} />
            <motion.div initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }} transition={{ type: "spring", damping: 25 }}
              className="fixed left-0 top-0 bottom-0 z-50 md:hidden">
              <Sidebar mobile />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="h-14 flex items-center gap-3 px-4 border-b border-zinc-800 bg-zinc-900/50 backdrop-blur flex-shrink-0">
          <button onClick={() => setSidebarOpen(true)} className="md:hidden text-zinc-400 hover:text-white p-1"><Menu className="w-5 h-5" /></button>
          <div className="flex-1" />
          <Link href="/notifications" className="relative text-zinc-400 hover:text-white p-2 rounded-lg hover:bg-zinc-800 transition-colors">
            <Bell className="w-4 h-4" />
            {unread > 0 && <span className="absolute top-1 right-1 w-2 h-2 bg-indigo-500 rounded-full" />}
          </Link>
          <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-xs font-bold">
            {getInitials(user.full_name)}
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          <motion.div key={pathname} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }} className="min-h-full">
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
}

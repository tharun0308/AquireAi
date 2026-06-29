import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, formatDistanceToNow } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date, fmt = "MMM d, yyyy") {
  return format(new Date(date), fmt);
}

export function timeAgo(date: string | Date) {
  return formatDistanceToNow(new Date(date), { addSuffix: true });
}

export function formatCurrency(amount: number, currency = "USD") {
  return new Intl.NumberFormat("en-US", { style: "currency", currency, notation: "compact" }).format(amount);
}

export function formatNumber(n: number) {
  return new Intl.NumberFormat("en-US", { notation: "compact" }).format(n);
}

export function scoreColor(score: number): string {
  if (score >= 80) return "text-emerald-400";
  if (score >= 60) return "text-yellow-400";
  if (score >= 40) return "text-orange-400";
  return "text-red-400";
}

export function scoreBg(score: number): string {
  if (score >= 80) return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
  if (score >= 60) return "bg-yellow-500/10 text-yellow-400 border-yellow-500/20";
  if (score >= 40) return "bg-orange-500/10 text-orange-400 border-orange-500/20";
  return "bg-red-500/10 text-red-400 border-red-500/20";
}

export function statusColor(status: string): string {
  const map: Record<string, string> = {
    new:         "bg-blue-500/10 text-blue-400 border-blue-500/20",
    contacted:   "bg-purple-500/10 text-purple-400 border-purple-500/20",
    qualified:   "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
    proposal:    "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
    negotiation: "bg-orange-500/10 text-orange-400 border-orange-500/20",
    won:         "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    lost:        "bg-red-500/10 text-red-400 border-red-500/20",
  };
  return map[status] || "bg-zinc-500/10 text-zinc-400 border-zinc-500/20";
}

export function priorityColor(priority: string): string {
  const map: Record<string, string> = {
    low:    "text-zinc-400",
    medium: "text-yellow-400",
    high:   "text-orange-400",
    urgent: "text-red-400",
  };
  return map[priority] || "text-zinc-400";
}

export function getInitials(name: string) {
  return name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
}

export function truncate(str: string, len = 60) {
  return str.length > len ? str.slice(0, len) + "…" : str;
}

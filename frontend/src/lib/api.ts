import axios, { AxiosError } from "axios";
import toast from "react-hot-toast";

const BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export const api = axios.create({
  baseURL: `${BASE}/api`,
  headers: { "Content-Type": "application/json" },
  timeout: 30000,
});

// Attach JWT token on each request
api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("access_token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 globally
api.interceptors.response.use(
  (res) => res,
  (error: AxiosError<{ detail: string }>) => {
    if (error.response?.status === 401) {
      if (typeof window !== "undefined") {
        localStorage.removeItem("access_token");
        localStorage.removeItem("user");
        window.location.href = "/login";
      }
    }
    if (error.response?.status === 403) {
      toast.error("You don't have permission to do that.");
    }
    return Promise.reject(error);
  }
);

// ── Auth ─────────────────────────────────────────────────────────────────────
export const authApi = {
  register: (data: { email: string; full_name: string; password: string; company?: string }) =>
    api.post("/auth/register", data),
  login: (email: string, password: string) =>
    api.post<{ access_token: string; user: any }>("/auth/login", { email, password }),
  me: () => api.get("/auth/me"),
  updateProfile: (data: any) => api.put("/auth/profile", data),
  changePassword: (data: { current_password: string; new_password: string }) =>
    api.put("/auth/change-password", data),
};

// ── Leads ────────────────────────────────────────────────────────────────────
export const leadsApi = {
  list: (params?: Record<string, any>) => api.get("/leads", { params }),
  create: (data: any) => api.post("/leads", data),
  get: (id: string) => api.get(`/leads/${id}`),
  update: (id: string, data: any) => api.put(`/leads/${id}`, data),
  delete: (id: string) => api.delete(`/leads/${id}`),
  score: (id: string) => api.post(`/leads/${id}/score`),
  uploadCSV: (file: File) => {
    const form = new FormData();
    form.append("file", file);
    return api.post("/leads/upload-csv", form, { headers: { "Content-Type": "multipart/form-data" } });
  },
};

// ── AI ───────────────────────────────────────────────────────────────────────
export const aiApi = {
  chat: (data: { message: string; conversation_id?: string; lead_id?: string }) =>
    api.post("/ai/chat", data),
  conversations: () => api.get("/ai/conversations"),
  messages: (id: string) => api.get(`/ai/conversations/${id}/messages`),
  generateEmail: (data: any) => api.post("/ai/generate-email", data),
  generatePitch: (data: any) => api.post("/ai/generate-pitch", data),
  generatePersona: (data: any) => api.post("/ai/generate-persona", data),
  followUp: (data: any) => api.post("/ai/follow-up", data),
  insights: () => api.get("/ai/insights"),
};

// ── Analytics ────────────────────────────────────────────────────────────────
export const analyticsApi = {
  dashboard: () => api.get("/analytics/dashboard"),
  leadsOverTime: (days?: number) => api.get("/analytics/leads-over-time", { params: { days } }),
  bySource: () => api.get("/analytics/by-source"),
  byStatus: () => api.get("/analytics/by-status"),
  conversionFunnel: () => api.get("/analytics/conversion-funnel"),
  revenue: () => api.get("/analytics/revenue"),
  aiPerformance: () => api.get("/analytics/ai-performance"),
};

// ── CRM ──────────────────────────────────────────────────────────────────────
export const crmApi = {
  integrations: () => api.get("/crm/integrations"),
  connectHubspot: (data: any) => api.post("/crm/hubspot/connect", data),
  syncHubspot: () => api.post("/crm/hubspot/sync"),
  connectSalesforce: (data: any) => api.post("/crm/salesforce/connect", data),
  connectZoho: (data: any) => api.post("/crm/zoho/connect", data),
  disconnect: (id: string) => api.delete(`/crm/integrations/${id}`),
};

// ── Admin ────────────────────────────────────────────────────────────────────
export const adminApi = {
  users: () => api.get("/admin/users"),
  updateRole: (id: string, role: string) => api.put(`/admin/users/${id}/role`, { role }),
  toggleActive: (id: string) => api.put(`/admin/users/${id}/toggle-active`),
  stats: () => api.get("/admin/stats"),
  logs: () => api.get("/admin/logs"),
};

// ── Notifications ─────────────────────────────────────────────────────────────
export const notificationsApi = {
  list: () => api.get("/notifications"),
  markRead: (id: string) => api.put(`/notifications/${id}/read`),
  markAllRead: () => api.put("/notifications/mark-all-read"),
};

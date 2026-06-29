export type UserRole = "admin" | "manager" | "sales" | "viewer";

export interface User {
  id: string;
  email: string;
  full_name: string;
  company?: string;
  phone?: string;
  avatar_url?: string;
  role: UserRole;
  is_active: boolean;
  is_verified: boolean;
  created_at: string;
  last_login?: string;
}

export type LeadStatus = "new" | "contacted" | "qualified" | "proposal" | "negotiation" | "won" | "lost";
export type LeadPriority = "low" | "medium" | "high" | "urgent";
export type LeadSource = "website" | "referral" | "social" | "email" | "cold_call" | "event" | "partner" | "csv_import" | "crm_sync" | "ai_generated" | "other";

export interface Lead {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  company?: string;
  job_title?: string;
  industry?: string;
  website?: string;
  linkedin_url?: string;
  location?: string;
  company_size?: string;
  annual_revenue?: number;
  budget?: number;
  status: LeadStatus;
  priority: LeadPriority;
  source: LeadSource;
  ai_score: number;
  intent_score: number;
  conversion_probability: number;
  customer_segment?: string;
  ai_summary?: string;
  ai_recommendations?: string[];
  tags: string[];
  notes?: string;
  is_duplicate: boolean;
  assigned_to_id?: string;
  created_at: string;
  updated_at: string;
  last_contacted?: string;
  next_follow_up?: string;
}

export interface LeadListResponse {
  leads: Lead[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface ChatMessage {
  id?: string;
  role: "user" | "assistant";
  content: string;
  created_at?: string;
}

export interface DashboardMetrics {
  total_leads: number;
  leads_this_month: number;
  lead_growth_pct: number;
  converted_leads: number;
  conversion_rate: number;
  hot_leads: number;
  avg_ai_score: number;
  revenue_this_month: number;
  pipeline_value: number;
  cost_per_lead: number;
}

export interface Notification {
  id: string;
  type: string;
  title: string;
  body: string;
  is_read: boolean;
  created_at: string;
}

export interface CRMIntegration {
  id: string;
  name: string;
  status: "connected" | "disconnected";
  synced_leads: number;
  last_sync?: string;
}

export interface ApiError {
  detail: string;
  status?: number;
}

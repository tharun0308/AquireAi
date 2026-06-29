import uuid
from datetime import datetime
from typing import Optional, List, Any
from pydantic import BaseModel, EmailStr
from app.models.lead import LeadStatus, LeadPriority, LeadSource


class LeadBase(BaseModel):
    first_name: str
    last_name: str
    email: EmailStr
    phone: Optional[str] = None
    company: Optional[str] = None
    job_title: Optional[str] = None
    industry: Optional[str] = None
    website: Optional[str] = None
    linkedin_url: Optional[str] = None
    location: Optional[str] = None
    company_size: Optional[str] = None
    annual_revenue: Optional[float] = None
    budget: Optional[float] = None
    status: LeadStatus = LeadStatus.new
    priority: LeadPriority = LeadPriority.medium
    source: LeadSource = LeadSource.website
    notes: Optional[str] = None
    tags: List[str] = []


class LeadCreate(LeadBase):
    assigned_to_id: Optional[uuid.UUID] = None


class LeadUpdate(BaseModel):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    company: Optional[str] = None
    job_title: Optional[str] = None
    industry: Optional[str] = None
    status: Optional[LeadStatus] = None
    priority: Optional[LeadPriority] = None
    notes: Optional[str] = None
    tags: Optional[List[str]] = None
    assigned_to_id: Optional[uuid.UUID] = None
    next_follow_up: Optional[datetime] = None


class LeadResponse(LeadBase):
    id: uuid.UUID
    ai_score: float
    intent_score: float
    conversion_probability: float
    customer_segment: Optional[str] = None
    ai_summary: Optional[str] = None
    ai_recommendations: Optional[Any] = None
    is_duplicate: bool
    assigned_to_id: Optional[uuid.UUID] = None
    created_at: datetime
    updated_at: datetime
    last_contacted: Optional[datetime] = None
    next_follow_up: Optional[datetime] = None

    model_config = {"from_attributes": True}


class LeadListResponse(BaseModel):
    leads: List[LeadResponse]
    total: int
    page: int
    page_size: int
    total_pages: int


class LeadScoreResponse(BaseModel):
    lead_id: uuid.UUID
    ai_score: float
    intent_score: float
    conversion_probability: float
    customer_segment: str
    ai_summary: str
    recommendations: List[str]
    risk_factors: List[str]
    opportunity_signals: List[str]

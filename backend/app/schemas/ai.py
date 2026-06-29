import uuid
from datetime import datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel


class ChatMessage(BaseModel):
    role: str
    content: str


class ChatRequest(BaseModel):
    message: str
    conversation_id: Optional[uuid.UUID] = None
    lead_id: Optional[uuid.UUID] = None
    context: Optional[Dict[str, Any]] = None


class ChatResponse(BaseModel):
    message: str
    conversation_id: uuid.UUID
    suggestions: List[str] = []
    lead_actions: Optional[Dict[str, Any]] = None


class EmailGenerateRequest(BaseModel):
    lead_id: Optional[uuid.UUID] = None
    purpose: str  # "intro", "follow_up", "proposal", "cold_outreach"
    tone: str = "professional"  # "professional", "casual", "urgent"
    lead_name: Optional[str] = None
    company: Optional[str] = None
    product: Optional[str] = None
    custom_notes: Optional[str] = None


class EmailGenerateResponse(BaseModel):
    subject: str
    body: str
    cta: str


class SalesPitchRequest(BaseModel):
    lead_id: Optional[uuid.UUID] = None
    product: str
    target_pain_points: List[str] = []
    budget_range: Optional[str] = None
    industry: Optional[str] = None


class SalesPitchResponse(BaseModel):
    hook: str
    problem: str
    solution: str
    value_props: List[str]
    proof_points: List[str]
    cta: str
    objection_handlers: Dict[str, str]


class PersonaRequest(BaseModel):
    lead_id: Optional[uuid.UUID] = None
    industry: Optional[str] = None
    job_title: Optional[str] = None
    company_size: Optional[str] = None


class PersonaResponse(BaseModel):
    name: str
    archetype: str
    goals: List[str]
    pain_points: List[str]
    buying_triggers: List[str]
    communication_style: str
    preferred_channels: List[str]
    decision_timeline: str


class FollowUpRequest(BaseModel):
    lead_id: uuid.UUID
    last_interaction: str
    days_since_contact: int
    current_status: str


class FollowUpResponse(BaseModel):
    recommended_action: str
    message_template: str
    best_time: str
    channel: str
    urgency: str


class InsightResponse(BaseModel):
    total_leads: int
    hot_leads: int
    leads_at_risk: int
    predicted_conversions: int
    revenue_forecast: float
    top_opportunities: List[Dict[str, Any]]
    action_items: List[str]
    market_signals: List[str]

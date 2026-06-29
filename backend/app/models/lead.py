import uuid
from datetime import datetime
from sqlalchemy import String, Float, Integer, Boolean, DateTime, Text, ForeignKey, Enum as SAEnum, JSON
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.dialects.postgresql import UUID
import enum
from app.core.database import Base


class LeadStatus(str, enum.Enum):
    new = "new"
    contacted = "contacted"
    qualified = "qualified"
    proposal = "proposal"
    negotiation = "negotiation"
    won = "won"
    lost = "lost"


class LeadPriority(str, enum.Enum):
    low = "low"
    medium = "medium"
    high = "high"
    urgent = "urgent"


class LeadSource(str, enum.Enum):
    website = "website"
    referral = "referral"
    social = "social"
    email = "email"
    cold_call = "cold_call"
    event = "event"
    partner = "partner"
    csv_import = "csv_import"
    crm_sync = "crm_sync"
    ai_generated = "ai_generated"
    other = "other"


class Lead(Base):
    __tablename__ = "leads"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    first_name: Mapped[str] = mapped_column(String(100), nullable=False)
    last_name: Mapped[str] = mapped_column(String(100), nullable=False)
    email: Mapped[str] = mapped_column(String(255), index=True, nullable=False)
    phone: Mapped[str] = mapped_column(String(50), nullable=True)
    company: Mapped[str] = mapped_column(String(255), nullable=True)
    job_title: Mapped[str] = mapped_column(String(255), nullable=True)
    industry: Mapped[str] = mapped_column(String(100), nullable=True)
    website: Mapped[str] = mapped_column(String(500), nullable=True)
    linkedin_url: Mapped[str] = mapped_column(String(500), nullable=True)
    location: Mapped[str] = mapped_column(String(255), nullable=True)
    company_size: Mapped[str] = mapped_column(String(50), nullable=True)
    annual_revenue: Mapped[float] = mapped_column(Float, nullable=True)
    budget: Mapped[float] = mapped_column(Float, nullable=True)

    status: Mapped[LeadStatus] = mapped_column(SAEnum(LeadStatus), default=LeadStatus.new)
    priority: Mapped[LeadPriority] = mapped_column(SAEnum(LeadPriority), default=LeadPriority.medium)
    source: Mapped[LeadSource] = mapped_column(SAEnum(LeadSource), default=LeadSource.website)

    # AI fields
    ai_score: Mapped[float] = mapped_column(Float, default=0.0)
    intent_score: Mapped[float] = mapped_column(Float, default=0.0)
    conversion_probability: Mapped[float] = mapped_column(Float, default=0.0)
    customer_segment: Mapped[str] = mapped_column(String(100), nullable=True)
    ai_summary: Mapped[str] = mapped_column(Text, nullable=True)
    ai_recommendations: Mapped[dict] = mapped_column(JSON, nullable=True)
    tags: Mapped[list] = mapped_column(JSON, default=list)

    notes: Mapped[str] = mapped_column(Text, nullable=True)
    is_duplicate: Mapped[bool] = mapped_column(Boolean, default=False)
    external_id: Mapped[str] = mapped_column(String(255), nullable=True)  # CRM ID

    assigned_to_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    assigned_to: Mapped["User"] = relationship("User", back_populates="leads")

    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    last_contacted: Mapped[datetime] = mapped_column(DateTime, nullable=True)
    next_follow_up: Mapped[datetime] = mapped_column(DateTime, nullable=True)

    @property
    def full_name(self) -> str:
        return f"{self.first_name} {self.last_name}"

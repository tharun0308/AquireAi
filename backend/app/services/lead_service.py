"""
Lead service — business logic layer separating API routes from DB queries.
"""
import uuid
from typing import Optional, List
from datetime import datetime
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_, or_
from app.models.lead import Lead, LeadStatus, LeadSource
from app.services.ai_service import AIService

ai_service = AIService()


class LeadService:

    async def get_by_id(self, db: AsyncSession, lead_id: uuid.UUID) -> Optional[Lead]:
        result = await db.execute(select(Lead).where(Lead.id == lead_id))
        return result.scalar_one_or_none()

    async def check_duplicate(self, db: AsyncSession, email: str, exclude_id: Optional[uuid.UUID] = None) -> bool:
        q = select(Lead).where(Lead.email == email)
        if exclude_id:
            q = q.where(Lead.id != exclude_id)
        result = await db.execute(q)
        return result.scalar_one_or_none() is not None

    async def bulk_score(self, db: AsyncSession, limit: int = 50) -> int:
        """Score all leads that haven't been AI-scored yet."""
        result = await db.execute(
            select(Lead).where(Lead.ai_score == 0).limit(limit)
        )
        unscored = result.scalars().all()
        count = 0
        for lead in unscored:
            try:
                score_data = await ai_service.score_lead(lead)
                lead.ai_score = score_data["ai_score"]
                lead.intent_score = score_data["intent_score"]
                lead.conversion_probability = score_data["conversion_probability"]
                lead.customer_segment = score_data["customer_segment"]
                lead.ai_summary = score_data["ai_summary"]
                lead.updated_at = datetime.utcnow()
                count += 1
            except Exception:
                continue
        await db.commit()
        return count

    async def get_hot_leads(self, db: AsyncSession, threshold: float = 75.0) -> List[Lead]:
        result = await db.execute(
            select(Lead)
            .where(Lead.ai_score >= threshold)
            .order_by(Lead.ai_score.desc())
            .limit(20)
        )
        return result.scalars().all()

    async def get_at_risk(self, db: AsyncSession, days_since_contact: int = 7) -> List[Lead]:
        from datetime import timedelta
        cutoff = datetime.utcnow() - timedelta(days=days_since_contact)
        result = await db.execute(
            select(Lead).where(
                and_(
                    Lead.ai_score >= 50,
                    Lead.status.in_([LeadStatus.contacted, LeadStatus.qualified]),
                    or_(Lead.last_contacted < cutoff, Lead.last_contacted == None)
                )
            ).limit(20)
        )
        return result.scalars().all()

    async def get_pipeline_summary(self, db: AsyncSession) -> dict:
        total = (await db.execute(select(func.count()).select_from(Lead))).scalar() or 0
        hot   = (await db.execute(select(func.count()).select_from(Lead).where(Lead.ai_score >= 75))).scalar() or 0
        won   = (await db.execute(select(func.count()).select_from(Lead).where(Lead.status == LeadStatus.won))).scalar() or 0
        avg_s = (await db.execute(select(func.avg(Lead.ai_score)))).scalar() or 0
        return {
            "total": total,
            "hot": hot,
            "won": won,
            "avg_score": round(float(avg_s), 1),
            "conversion_rate": round(won / total * 100, 1) if total > 0 else 0,
        }

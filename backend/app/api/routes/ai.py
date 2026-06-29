import uuid
from fastapi import APIRouter, HTTPException
from sqlalchemy import select
from app.api.deps import DbDep, CurrentUser
from app.models.lead import Lead
from app.models.conversation import Conversation, Message, MessageRole
from app.schemas.ai import (
    ChatRequest, ChatResponse,
    EmailGenerateRequest, EmailGenerateResponse,
    SalesPitchRequest, SalesPitchResponse,
    PersonaRequest, PersonaResponse,
    FollowUpRequest, FollowUpResponse,
    InsightResponse,
)
from app.services.ai_service import AIService

router = APIRouter()
ai = AIService()


@router.post("/chat", response_model=ChatResponse)
async def chat(data: ChatRequest, db: DbDep, current_user: CurrentUser):
    # Get or create conversation
    if data.conversation_id:
        result = await db.execute(
            select(Conversation).where(
                Conversation.id == data.conversation_id,
                Conversation.user_id == current_user.id,
            )
        )
        convo = result.scalar_one_or_none()
        if not convo:
            raise HTTPException(status_code=404, detail="Conversation not found")
    else:
        convo = Conversation(user_id=current_user.id, lead_id=data.lead_id)
        db.add(convo)
        await db.flush()

    # Load message history
    msg_result = await db.execute(
        select(Message)
        .where(Message.conversation_id == convo.id)
        .order_by(Message.created_at.asc())
        .limit(20)
    )
    history = [
        {"role": m.role.value, "content": m.content}
        for m in msg_result.scalars().all()
    ]

    # Save user message
    user_msg = Message(
        conversation_id=convo.id,
        role=MessageRole.user,
        content=data.message,
    )
    db.add(user_msg)

    # Get AI response
    ai_result = await ai.chat(data.message, history, data.context)

    # Save assistant message
    ai_msg = Message(
        conversation_id=convo.id,
        role=MessageRole.assistant,
        content=ai_result["message"],
    )
    db.add(ai_msg)
    await db.commit()

    return ChatResponse(
        message=ai_result["message"],
        conversation_id=convo.id,
        suggestions=ai_result.get("suggestions", []),
    )


@router.get("/conversations")
async def list_conversations(db: DbDep, current_user: CurrentUser):
    result = await db.execute(
        select(Conversation)
        .where(Conversation.user_id == current_user.id)
        .order_by(Conversation.updated_at.desc())
        .limit(20)
    )
    convos = result.scalars().all()
    return [
        {
            "id": str(c.id),
            "title": c.title,
            "created_at": c.created_at.isoformat(),
            "updated_at": c.updated_at.isoformat(),
        }
        for c in convos
    ]


@router.get("/conversations/{convo_id}/messages")
async def get_messages(convo_id: uuid.UUID, db: DbDep, current_user: CurrentUser):
    result = await db.execute(
        select(Message)
        .where(Message.conversation_id == convo_id)
        .order_by(Message.created_at.asc())
    )
    msgs = result.scalars().all()
    return [
        {"id": str(m.id), "role": m.role.value, "content": m.content, "created_at": m.created_at.isoformat()}
        for m in msgs
    ]


@router.post("/generate-email", response_model=EmailGenerateResponse)
async def generate_email(data: EmailGenerateRequest, db: DbDep, current_user: CurrentUser):
    lead_name = data.lead_name or "there"
    company = data.company or "your company"
    product = data.product or "AcquireAI"

    if data.lead_id:
        result = await db.execute(select(Lead).where(Lead.id == data.lead_id))
        lead = result.scalar_one_or_none()
        if lead:
            lead_name = lead.full_name
            company = lead.company or company

    email = await ai.generate_email(data.purpose, lead_name, company, product, data.tone)
    return EmailGenerateResponse(**email)


@router.post("/generate-pitch", response_model=SalesPitchResponse)
async def generate_pitch(data: SalesPitchRequest, db: DbDep, current_user: CurrentUser):
    industry = data.industry or "your industry"
    pitch = await ai.generate_pitch(data.product, industry, data.target_pain_points)
    return SalesPitchResponse(**pitch)


@router.post("/generate-persona", response_model=PersonaResponse)
async def generate_persona(data: PersonaRequest, db: DbDep, current_user: CurrentUser):
    return PersonaResponse(
        name=f"The {data.job_title or 'Decision Maker'}",
        archetype="Pragmatic Problem Solver",
        goals=["Reduce operational costs", "Scale revenue without headcount", "Prove ROI to leadership"],
        pain_points=["Too many tools, not enough insight", "Sales team spending time on admin", "Inconsistent lead quality"],
        buying_triggers=["Missed quarterly targets", "Competitor wins a key account", "Board pressure on growth"],
        communication_style="Data-driven, direct, values brevity",
        preferred_channels=["LinkedIn", "Email", "Peer referrals"],
        decision_timeline="30–60 days with internal approval process",
    )


@router.post("/follow-up", response_model=FollowUpResponse)
async def recommend_follow_up(data: FollowUpRequest, db: DbDep, current_user: CurrentUser):
    days = data.days_since_contact
    if days > 14:
        action = "Re-engagement email with new value proposition"
        urgency = "High"
        channel = "Email + LinkedIn"
    elif days > 7:
        action = "Phone call with personalised check-in"
        urgency = "Medium"
        channel = "Phone"
    else:
        action = "WhatsApp or email with helpful content"
        urgency = "Low"
        channel = "Email"

    return FollowUpResponse(
        recommended_action=action,
        message_template=f"Hi {{name}}, following up on our conversation about {{topic}}. I wanted to share something that might be relevant to {data.current_status} stage...",
        best_time="Tuesday–Thursday, 9–11am or 3–5pm",
        channel=channel,
        urgency=urgency,
    )


@router.get("/insights", response_model=InsightResponse)
async def get_insights(db: DbDep, current_user: CurrentUser):
    from sqlalchemy import func
    from app.models.lead import Lead as LeadModel
    total_result = await db.execute(select(func.count()).select_from(LeadModel))
    total = total_result.scalar() or 0
    hot_result = await db.execute(
        select(func.count()).select_from(LeadModel).where(LeadModel.ai_score >= 75)
    )
    hot = hot_result.scalar() or 0
    at_risk_result = await db.execute(
        select(func.count()).select_from(LeadModel).where(
            LeadModel.ai_score >= 50, LeadModel.ai_score < 75
        )
    )
    at_risk = at_risk_result.scalar() or 0
    insights = await ai.get_insights({"total": total, "hot": hot, "at_risk": at_risk})
    return InsightResponse(**insights)

import uuid
import csv
import io
from datetime import datetime
from typing import Optional
from fastapi import APIRouter, HTTPException, Query, UploadFile, File, BackgroundTasks
from sqlalchemy import select, func, or_, and_
from sqlalchemy.orm import selectinload
from app.api.deps import DbDep, CurrentUser
from app.models.lead import Lead, LeadStatus, LeadPriority, LeadSource
from app.schemas.lead import LeadCreate, LeadUpdate, LeadResponse, LeadListResponse, LeadScoreResponse
from app.services.ai_service import AIService

router = APIRouter()
ai_service = AIService()


@router.get("", response_model=LeadListResponse)
async def list_leads(
    db: DbDep,
    current_user: CurrentUser,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    search: Optional[str] = None,
    status: Optional[LeadStatus] = None,
    priority: Optional[LeadPriority] = None,
    source: Optional[LeadSource] = None,
    min_score: Optional[float] = None,
    assigned_to_me: bool = False,
):
    query = select(Lead)
    conditions = []

    if search:
        conditions.append(or_(
            Lead.first_name.ilike(f"%{search}%"),
            Lead.last_name.ilike(f"%{search}%"),
            Lead.email.ilike(f"%{search}%"),
            Lead.company.ilike(f"%{search}%"),
        ))
    if status:
        conditions.append(Lead.status == status)
    if priority:
        conditions.append(Lead.priority == priority)
    if source:
        conditions.append(Lead.source == source)
    if min_score is not None:
        conditions.append(Lead.ai_score >= min_score)
    if assigned_to_me:
        conditions.append(Lead.assigned_to_id == current_user.id)

    if conditions:
        query = query.where(and_(*conditions))

    count_result = await db.execute(select(func.count()).select_from(query.subquery()))
    total = count_result.scalar()

    query = query.order_by(Lead.created_at.desc())
    query = query.offset((page - 1) * page_size).limit(page_size)
    result = await db.execute(query)
    leads = result.scalars().all()

    return LeadListResponse(
        leads=[LeadResponse.model_validate(l) for l in leads],
        total=total,
        page=page,
        page_size=page_size,
        total_pages=(total + page_size - 1) // page_size,
    )


@router.post("", response_model=LeadResponse, status_code=201)
async def create_lead(data: LeadCreate, db: DbDep, current_user: CurrentUser, background_tasks: BackgroundTasks):
    # Duplicate check
    existing = await db.execute(select(Lead).where(Lead.email == data.email))
    existing_lead = existing.scalar_one_or_none()
    if existing_lead:
        existing_lead.is_duplicate = True
        await db.commit()

    lead = Lead(**data.model_dump())
    db.add(lead)
    await db.commit()
    await db.refresh(lead)

    # Score in background
    background_tasks.add_task(score_lead_background, str(lead.id), db)
    return lead


@router.get("/{lead_id}", response_model=LeadResponse)
async def get_lead(lead_id: uuid.UUID, db: DbDep, current_user: CurrentUser):
    result = await db.execute(select(Lead).where(Lead.id == lead_id))
    lead = result.scalar_one_or_none()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    return lead


@router.put("/{lead_id}", response_model=LeadResponse)
async def update_lead(lead_id: uuid.UUID, data: LeadUpdate, db: DbDep, current_user: CurrentUser):
    result = await db.execute(select(Lead).where(Lead.id == lead_id))
    lead = result.scalar_one_or_none()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")

    for field, value in data.model_dump(exclude_none=True).items():
        setattr(lead, field, value)
    lead.updated_at = datetime.utcnow()
    await db.commit()
    await db.refresh(lead)
    return lead


@router.delete("/{lead_id}", status_code=204)
async def delete_lead(lead_id: uuid.UUID, db: DbDep, current_user: CurrentUser):
    result = await db.execute(select(Lead).where(Lead.id == lead_id))
    lead = result.scalar_one_or_none()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    await db.delete(lead)
    await db.commit()


@router.post("/{lead_id}/score", response_model=LeadScoreResponse)
async def score_lead(lead_id: uuid.UUID, db: DbDep, current_user: CurrentUser):
    result = await db.execute(select(Lead).where(Lead.id == lead_id))
    lead = result.scalar_one_or_none()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")

    score_data = await ai_service.score_lead(lead)

    lead.ai_score = score_data["ai_score"]
    lead.intent_score = score_data["intent_score"]
    lead.conversion_probability = score_data["conversion_probability"]
    lead.customer_segment = score_data["customer_segment"]
    lead.ai_summary = score_data["ai_summary"]
    lead.ai_recommendations = score_data["recommendations"]
    lead.updated_at = datetime.utcnow()
    await db.commit()
    await db.refresh(lead)

    return LeadScoreResponse(
        lead_id=lead.id,
        **score_data,
    )


@router.post("/upload-csv", status_code=202)
async def upload_csv(
    db: DbDep,
    current_user: CurrentUser,
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
):
    if not file.filename.endswith(".csv"):
        raise HTTPException(status_code=400, detail="Only CSV files are accepted")

    content = await file.read()
    background_tasks.add_task(process_csv_background, content, db)
    return {"message": "CSV uploaded. Processing in background.", "filename": file.filename}


async def process_csv_background(content: bytes, db):
    reader = csv.DictReader(io.StringIO(content.decode("utf-8")))
    async with db.begin():
        for row in reader:
            try:
                lead = Lead(
                    first_name=row.get("first_name", "").strip(),
                    last_name=row.get("last_name", "").strip(),
                    email=row.get("email", "").strip().lower(),
                    phone=row.get("phone", "").strip() or None,
                    company=row.get("company", "").strip() or None,
                    job_title=row.get("job_title", "").strip() or None,
                    industry=row.get("industry", "").strip() or None,
                    location=row.get("location", "").strip() or None,
                    source=LeadSource.csv_import,
                )
                if lead.email:
                    db.add(lead)
            except Exception:
                continue
    await db.commit()


async def score_lead_background(lead_id: str, db):
    try:
        from app.services.ai_service import AIService
        ai = AIService()
        result = await db.execute(select(Lead).where(Lead.id == uuid.UUID(lead_id)))
        lead = result.scalar_one_or_none()
        if lead:
            score_data = await ai.score_lead(lead)
            lead.ai_score = score_data["ai_score"]
            lead.intent_score = score_data["intent_score"]
            lead.conversion_probability = score_data["conversion_probability"]
            lead.customer_segment = score_data["customer_segment"]
            lead.ai_summary = score_data["ai_summary"]
            await db.commit()
    except Exception:
        pass

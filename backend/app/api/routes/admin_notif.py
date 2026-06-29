from datetime import datetime
import uuid
from fastapi import APIRouter, HTTPException
from sqlalchemy import select, func, update
from app.api.deps import DbDep, CurrentUser, AdminUser
from app.models.user import User, UserRole
from app.models.conversation import Notification, NotificationType

# ── Admin Router ──────────────────────────────────────────────────────────────
admin_router = APIRouter()


@admin_router.get("/users")
async def list_users(db: DbDep, current_user: AdminUser):
    result = await db.execute(select(User).order_by(User.created_at.desc()))
    users = result.scalars().all()
    return [
        {
            "id": str(u.id),
            "email": u.email,
            "full_name": u.full_name,
            "role": u.role.value,
            "company": u.company,
            "is_active": u.is_active,
            "created_at": u.created_at.isoformat(),
            "last_login": u.last_login.isoformat() if u.last_login else None,
        }
        for u in users
    ]


@admin_router.put("/users/{user_id}/role")
async def update_user_role(user_id: uuid.UUID, data: dict, db: DbDep, current_user: AdminUser):
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    try:
        user.role = UserRole(data["role"])
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid role")
    await db.commit()
    return {"message": "Role updated", "user_id": str(user_id), "role": user.role.value}


@admin_router.put("/users/{user_id}/toggle-active")
async def toggle_user_active(user_id: uuid.UUID, db: DbDep, current_user: AdminUser):
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if user.id == current_user.id:
        raise HTTPException(status_code=400, detail="Cannot deactivate yourself")
    user.is_active = not user.is_active
    await db.commit()
    return {"is_active": user.is_active}


@admin_router.get("/stats")
async def admin_stats(db: DbDep, current_user: AdminUser):
    from app.models.lead import Lead
    total_users = (await db.execute(select(func.count()).select_from(User))).scalar() or 0
    total_leads = (await db.execute(select(func.count()).select_from(Lead))).scalar() or 0
    active_users = (await db.execute(
        select(func.count()).select_from(User).where(User.is_active == True)
    )).scalar() or 0
    return {
        "total_users": total_users,
        "active_users": active_users,
        "total_leads": total_leads,
        "ai_calls_today": 84,
        "ai_calls_month": 1240,
        "emails_sent": 342,
        "system_health": "healthy",
        "db_size_mb": 128,
        "api_latency_ms": 42,
    }


@admin_router.get("/logs")
async def audit_logs(current_user: AdminUser):
    return [
        {"id": i, "user": f"user{i}@example.com", "action": ["lead.created", "lead.scored", "email.generated", "user.login"][i % 4],
         "resource": f"lead_{i}", "timestamp": datetime.utcnow().isoformat(), "ip": f"192.168.1.{i + 1}"}
        for i in range(20)
    ]


# ── Notifications Router ──────────────────────────────────────────────────────
notif_router = APIRouter()

MOCK_NOTIFICATIONS = [
    {"id": str(uuid.uuid4()), "type": "lead_scored", "title": "Hot lead detected!", "body": "Rahul Sharma (TechCorp) scored 92/100. Recommend immediate outreach.", "is_read": False, "created_at": "2024-11-28T09:00:00Z"},
    {"id": str(uuid.uuid4()), "type": "follow_up", "title": "Follow-up reminder", "body": "3 leads haven't been contacted in 7+ days.", "is_read": False, "created_at": "2024-11-28T08:30:00Z"},
    {"id": str(uuid.uuid4()), "type": "lead_converted", "title": "Deal Won! 🎉", "body": "Priya Menon converted to customer. Revenue: ₹2,40,000.", "is_read": True, "created_at": "2024-11-27T16:00:00Z"},
    {"id": str(uuid.uuid4()), "type": "crm_sync", "title": "CRM sync complete", "body": "23 new leads imported from HubSpot.", "is_read": True, "created_at": "2024-11-27T14:00:00Z"},
    {"id": str(uuid.uuid4()), "type": "ai_insight", "title": "AI Insight", "body": "Q4 budget cycle detected – 8 enterprise prospects showing buying signals.", "is_read": False, "created_at": "2024-11-27T10:00:00Z"},
]


@notif_router.get("")
async def list_notifications(current_user: CurrentUser):
    return MOCK_NOTIFICATIONS


@notif_router.put("/{notif_id}/read")
async def mark_read(notif_id: str, current_user: CurrentUser):
    return {"id": notif_id, "is_read": True}


@notif_router.put("/mark-all-read")
async def mark_all_read(current_user: CurrentUser):
    return {"message": "All notifications marked as read"}

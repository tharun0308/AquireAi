# ── crm.py ───────────────────────────────────────────────────────────────────
from fastapi import APIRouter as _APIRouter, HTTPException
from app.api.deps import DbDep, CurrentUser

router = _APIRouter()

MOCK_INTEGRATIONS = [
    {"id": "hubspot",    "name": "HubSpot",    "status": "connected",    "synced_leads": 142, "last_sync": "2024-11-28T10:30:00Z"},
    {"id": "salesforce", "name": "Salesforce", "status": "disconnected", "synced_leads": 0,   "last_sync": None},
    {"id": "zoho",       "name": "Zoho CRM",   "status": "disconnected", "synced_leads": 0,   "last_sync": None},
]


@router.get("/integrations")
async def list_integrations(current_user: CurrentUser):
    return MOCK_INTEGRATIONS


@router.post("/hubspot/connect")
async def connect_hubspot(data: dict, current_user: CurrentUser):
    return {"status": "connected", "message": "HubSpot connected successfully", "synced_leads": 142}


@router.post("/hubspot/sync")
async def sync_hubspot(db: DbDep, current_user: CurrentUser):
    return {"status": "synced", "leads_imported": 23, "leads_updated": 8, "duration_ms": 1240}


@router.post("/salesforce/connect")
async def connect_salesforce(data: dict, current_user: CurrentUser):
    return {"status": "connected", "message": "Salesforce connected successfully"}


@router.post("/zoho/connect")
async def connect_zoho(data: dict, current_user: CurrentUser):
    return {"status": "connected", "message": "Zoho CRM connected successfully"}


@router.post("/webhook")
async def webhook_handler(payload: dict, db: DbDep):
    """Handle incoming CRM webhooks"""
    event = payload.get("event", "")
    if event == "contact.created":
        return {"status": "processed", "action": "lead_created"}
    elif event == "deal.updated":
        return {"status": "processed", "action": "lead_updated"}
    return {"status": "ignored", "event": event}


@router.delete("/integrations/{integration_id}")
async def disconnect_integration(integration_id: str, current_user: CurrentUser):
    return {"status": "disconnected", "integration": integration_id}

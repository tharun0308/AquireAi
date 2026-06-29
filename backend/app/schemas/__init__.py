# Schemas package
from app.schemas.user import UserCreate, UserResponse, Token, LoginRequest
from app.schemas.lead import LeadCreate, LeadUpdate, LeadResponse, LeadListResponse, LeadScoreResponse
from app.schemas.ai import ChatRequest, ChatResponse, EmailGenerateRequest, SalesPitchRequest

__all__ = [
    "UserCreate", "UserResponse", "Token", "LoginRequest",
    "LeadCreate", "LeadUpdate", "LeadResponse", "LeadListResponse", "LeadScoreResponse",
    "ChatRequest", "ChatResponse", "EmailGenerateRequest", "SalesPitchRequest",
]

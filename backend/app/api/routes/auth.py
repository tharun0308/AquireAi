from datetime import datetime
from fastapi import APIRouter, HTTPException, status
from sqlalchemy import select
from app.api.deps import DbDep, CurrentUser
from app.core.security import verify_password, get_password_hash, create_access_token
from app.models.user import User
from app.schemas.user import (
    UserCreate, UserResponse, UserUpdate, Token,
    LoginRequest, ChangePassword
)

router = APIRouter()


@router.post("/register", response_model=UserResponse, status_code=201)
async def register(data: UserCreate, db: DbDep):
    result = await db.execute(select(User).where(User.email == data.email))
    if result.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Email already registered")

    user = User(
        email=data.email,
        full_name=data.full_name,
        company=data.company,
        phone=data.phone,
        hashed_password=get_password_hash(data.password),
        is_verified=True,  # Auto-verify for hackathon demo
    )
    db.add(user)
    await db.commit()
    await db.refresh(user)
    return user


@router.post("/login", response_model=Token)
async def login(data: LoginRequest, db: DbDep):
    result = await db.execute(select(User).where(User.email == data.email))
    user = result.scalar_one_or_none()

    if not user or not verify_password(data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )
    if not user.is_active:
        raise HTTPException(status_code=400, detail="Account is disabled")

    user.last_login = datetime.utcnow()
    await db.commit()
    await db.refresh(user)

    token = create_access_token(str(user.id))
    return Token(access_token=token, user=UserResponse.model_validate(user))


@router.get("/me", response_model=UserResponse)
async def get_me(current_user: CurrentUser):
    return current_user


@router.put("/profile", response_model=UserResponse)
async def update_profile(data: UserUpdate, current_user: CurrentUser, db: DbDep):
    for field, value in data.model_dump(exclude_none=True).items():
        setattr(current_user, field, value)
    current_user.updated_at = datetime.utcnow()
    await db.commit()
    await db.refresh(current_user)
    return current_user


@router.put("/change-password")
async def change_password(data: ChangePassword, current_user: CurrentUser, db: DbDep):
    if not verify_password(data.current_password, current_user.hashed_password):
        raise HTTPException(status_code=400, detail="Current password is incorrect")
    current_user.hashed_password = get_password_hash(data.new_password)
    current_user.updated_at = datetime.utcnow()
    await db.commit()
    return {"message": "Password updated successfully"}

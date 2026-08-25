from fastapi import APIRouter, HTTPException, Depends
from typing import Dict, Any, List
from models import UserProfile, UserProfileUpdate, OnboardingRequest
from seed_data import SEED_USERS
import uuid
from datetime import datetime, timezone

router = APIRouter(prefix="/auth", tags=["Authentication & Demo Switcher"])

# In-memory active user pointer default
ACTIVE_USER_ID = "user-faathir"

def get_db():
    from server import db
    return db

@router.get("/demo-users")
async def get_demo_users():
    db = get_db()
    users = await db.users.find({}, {"_id": 0}).to_list(100)
    if not users:
        # Fallback to seed
        return SEED_USERS
    return users

@router.get("/current-user")
async def get_current_user(user_id: str = None):
    global ACTIVE_USER_ID
    target_id = user_id or ACTIVE_USER_ID
    db = get_db()
    user = await db.users.find_one({"id": target_id}, {"_id": 0})
    if not user:
        user = await db.users.find_one({"id": "user-faathir"}, {"_id": 0})
    if not user and SEED_USERS:
        user = SEED_USERS[0]
    if user:
        ACTIVE_USER_ID = user["id"]
    return user

@router.post("/switch-user/{user_id}")
async def switch_user(user_id: str):
    global ACTIVE_USER_ID
    db = get_db()
    user = await db.users.find_one({"id": user_id}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    ACTIVE_USER_ID = user_id
    return {"message": "Switched user successfully", "user": user}

@router.post("/onboarding")
async def complete_onboarding(data: OnboardingRequest):
    global ACTIVE_USER_ID
    db = get_db()
    user_id = ACTIVE_USER_ID or "user-faathir"
    
    update_payload = {
        "current_role": data.target_role,
        "headline": f"{data.target_role} · Builder",
        "research_interests": data.interests,
        "learning_interests": data.interests,
        "currently_building": data.currently_building,
        "skills": data.skills,
        "availability": data.availability,
        "updated_at": datetime.now(timezone.utc).isoformat()
    }
    if data.name:
        update_payload["name"] = data.name
    if data.bio:
        update_payload["bio"] = data.bio
        
    await db.users.update_one({"id": user_id}, {"$set": update_payload}, upsert=True)
    updated_user = await db.users.find_one({"id": user_id}, {"_id": 0})
    return {"message": "Onboarding saved", "user": updated_user}

@router.post("/login")
async def mock_login(credentials: Dict[str, str]):
    email = credentials.get("email", "")
    db = get_db()
    user = await db.users.find_one({"email": email}, {"_id": 0})
    if not user:
        # Return default faathir for smooth demo
        user = await db.users.find_one({"id": "user-faathir"}, {"_id": 0})
    return {"token": "demo-jwt-token-jarvint", "user": user}

@router.post("/register")
async def mock_register(payload: Dict[str, Any]):
    db = get_db()
    new_id = f"user-{uuid.uuid4().hex[:8]}"
    user_obj = UserProfile(
        id=new_id,
        email=payload.get("email", f"builder-{new_id}@jarvint.network"),
        name=payload.get("name", "New Builder"),
        avatar="https://images.unsplash.com/photo-1534528741775-53994a69daeb?crop=entropy&cs=srgb&fm=jpg&w=240&h=240&fit=crop&q=80",
        headline=payload.get("headline", "Tech Builder & Engineer"),
        bio=payload.get("bio", "Exploring and building with JARVINT AI."),
        location=payload.get("location", "Indonesia / Remote"),
        current_role=payload.get("current_role", "Software Engineer"),
        skills=payload.get("skills", ["Python", "JavaScript", "AI"]),
        currently_building=payload.get("currently_building", "New Project")
    )
    doc = user_obj.model_dump()
    await db.users.insert_one(doc)
    doc_clean = await db.users.find_one({"id": new_id}, {"_id": 0})
    return {"token": "demo-jwt-token-jarvint", "user": doc_clean}
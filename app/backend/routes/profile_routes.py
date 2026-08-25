from fastapi import APIRouter, HTTPException, Query
from typing import Dict, Any, List, Optional
from models import UserProfile, UserProfileUpdate
from ai_service import calculate_builder_compatibility
from datetime import datetime, timezone

router = APIRouter(prefix="/profile", tags=["Profile & Builders Discovery"])

def get_db():
    from server import db
    return db

@router.get("/builders")
async def get_builders(
    current_user_id: Optional[str] = None,
    search: Optional[str] = None,
    skill: Optional[str] = None,
    role: Optional[str] = None,
    language: str = "id"
):
    db = get_db()
    users = await db.users.find({}, {"_id": 0}).to_list(100)
    
    # Find current user for relative compatibility scoring
    active_user = None
    if current_user_id:
        active_user = next((u for u in users if u["id"] == current_user_id), None)
    if not active_user and users:
        active_user = users[0]
        
    results = []
    for u in users:
        # Filter conditions
        if search:
            s_lower = search.lower()
            searchable = (u.get("name", "") + " " + u.get("headline", "") + " " + u.get("bio", "") + " " + u.get("currently_building", "") + " " + " ".join(u.get("skills", []))).lower()
            if s_lower not in searchable:
                continue
        if skill:
            if not any(skill.lower() in s.lower() for s in u.get("skills", [])):
                continue
        if role:
            if role.lower() not in (u.get("current_role", "") + " " + u.get("headline", "")).lower():
                continue
                
        # Calculate compatibility against active user
        compat = calculate_builder_compatibility(active_user, u, language=language) if active_user else {"compatibility_score": 85, "reasons": []}
        u_copy = dict(u)
        u_copy["compatibility"] = compat
        results.append(u_copy)
        
    # Sort by compatibility score descending (excluding self if same user)
    results.sort(key=lambda x: x["compatibility"]["compatibility_score"], reverse=True)
    return results

@router.get("/{user_id}")
async def get_user_profile(user_id: str):
    db = get_db()
    user = await db.users.find_one({"id": user_id}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User profile not found")
    return user

@router.put("/{user_id}")
async def update_user_profile(user_id: str, payload: UserProfileUpdate):
    db = get_db()
    update_dict = {k: v for k, v in payload.model_dump().items() if v is not None}
    update_dict["updated_at"] = datetime.now(timezone.utc).isoformat()
    
    res = await db.users.update_one({"id": user_id}, {"$set": update_dict})
    if res.matched_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    updated = await db.users.find_one({"id": user_id}, {"_id": 0})
    return updated

@router.get("/{user_id}/compatibility")
async def get_builder_compatibility_route(user_id: str, target_id: str, language: str = "id"):
    db = get_db()
    user_a = await db.users.find_one({"id": user_id}, {"_id": 0})
    user_b = await db.users.find_one({"id": target_id}, {"_id": 0})
    if not user_a or not user_b:
        raise HTTPException(status_code=404, detail="One or both users not found")
    compat = calculate_builder_compatibility(user_a, user_b, language=language)
    return compat
from fastapi import APIRouter, HTTPException
from typing import Dict, Any, List
from ai_service import analyze_profile_intelligence

router = APIRouter(prefix="/intelligence", tags=["Profile & System Intelligence"])

def get_db():
    from server import db
    return db

@router.get("/profile/{user_id}")
async def get_profile_intelligence(user_id: str, language: str = "id"):
    db = get_db()
    user = await db.users.find_one({"id": user_id}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Check if analysis cached in memory or db
    cached = await db.profile_intelligence.find_one({"user_id": user_id, "language": language}, {"_id": 0})
    if cached:
        return cached
        
    analysis = await analyze_profile_intelligence(user, language=language)
    
    # Fetch recommended entities from db
    all_users = await db.users.find({"id": {"$ne": user_id}}, {"_id": 0}).to_list(10)
    all_jobs = await db.opportunities.find({}, {"_id": 0}).to_list(10)
    all_communities = await db.communities.find({}, {"_id": 0}).to_list(10)
    all_projects = await db.projects.find({}, {"_id": 0}).to_list(10)
    
    payload = {
        "user_id": user_id,
        "language": language,
        "positioning_statement": analysis.get("positioning_statement"),
        "strengths": analysis.get("strengths", []),
        "skill_gaps": analysis.get("skill_gaps", []),
        "recommended_next_skills": analysis.get("recommended_next_skills", []),
        "recommended_projects": all_projects[:3],
        "recommended_communities": all_communities[:3],
        "recommended_people": all_users[:3],
        "recommended_jobs": all_jobs[:3],
        "overall_alignment_score": analysis.get("overall_alignment_score", 92)
    }
    
    # Save or update cache
    await db.profile_intelligence.update_one(
        {"user_id": user_id, "language": language},
        {"$set": payload},
        upsert=True
    )
    return payload

@router.post("/profile/{user_id}/re-analyze")
async def reanalyze_profile_intelligence(user_id: str, language: str = "id"):
    db = get_db()
    user = await db.users.find_one({"id": user_id}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    analysis = await analyze_profile_intelligence(user, language=language)
    all_users = await db.users.find({"id": {"$ne": user_id}}, {"_id": 0}).to_list(10)
    all_jobs = await db.opportunities.find({}, {"_id": 0}).to_list(10)
    all_communities = await db.communities.find({}, {"_id": 0}).to_list(10)
    all_projects = await db.projects.find({}, {"_id": 0}).to_list(10)
    
    payload = {
        "user_id": user_id,
        "language": language,
        "positioning_statement": analysis.get("positioning_statement"),
        "strengths": analysis.get("strengths", []),
        "skill_gaps": analysis.get("skill_gaps", []),
        "recommended_next_skills": analysis.get("recommended_next_skills", []),
        "recommended_projects": all_projects[:3],
        "recommended_communities": all_communities[:3],
        "recommended_people": all_users[:3],
        "recommended_jobs": all_jobs[:3],
        "overall_alignment_score": analysis.get("overall_alignment_score", 94)
    }
    
    await db.profile_intelligence.update_one(
        {"user_id": user_id, "language": language},
        {"$set": payload},
        upsert=True
    )
    return payload

@router.get("/dashboard-summary")
async def get_dashboard_summary(user_id: str = "user-faathir", language: str = "id"):
    db = get_db()
    user = await db.users.find_one({"id": user_id}, {"_id": 0})
    if not user:
        user = await db.users.find_one({"id": "user-faathir"}, {"_id": 0})
        
    projects_count = await db.projects.count_documents({})
    communities_count = len(user.get("communities", [])) if user else 4
    jobs_count = await db.opportunities.count_documents({})
    builders_count = await db.users.count_documents({"id": {"$ne": user_id}})
    
    insight_id = (
        "Aktivitas dan keahlian Anda menunjukkan keselarasan sangat kuat dengan AI Security & Autonomous Agents. "
        "Pertimbangkan untuk meluncurkan satu proyek terbuka yang mendemonstrasikan pengujian celah otomatis dengan agen AI."
    )
    insight_en = (
        "Your recent building activity strongly aligns with AI Security & Autonomous Agents. "
        "Consider publishing one public project demonstrating dynamic vulnerability detection with sandboxed AI agents."
    )
    
    return {
        "user": user,
        "profile_strength": user.get("profile_strength", 92) if user else 87,
        "career_direction": user.get("current_role") or "AI Security Engineer",
        "skills": user.get("skills", [])[:6] if user else ["AI Agents", "Python", "Cybersecurity", "Backend", "Web3"],
        "research_insights_count": 12,
        "active_projects_count": projects_count,
        "joined_communities_count": communities_count,
        "matched_jobs_count": jobs_count,
        "potential_collaborators_count": builders_count,
        "jarvint_insight": insight_id if language == "id" else insight_en
    }
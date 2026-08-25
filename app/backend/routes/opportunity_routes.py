from fastapi import APIRouter, HTTPException, Query
from typing import Dict, Any, List, Optional
from models import TailoredApplicationRequest
from ai_service import calculate_job_match, generate_tailored_application

router = APIRouter(prefix="/opportunities", tags=["Opportunities & Job Matching"])

def get_db():
    from server import db
    return db

@router.get("")
async def get_opportunities(
    user_id: Optional[str] = "user-faathir",
    search: Optional[str] = None,
    workplace: Optional[str] = None,
    experience: Optional[str] = None,
    language: str = "id"
):
    db = get_db()
    user = await db.users.find_one({"id": user_id}, {"_id": 0})
    if not user:
        user = await db.users.find_one({"id": "user-faathir"}, {"_id": 0})
        
    jobs = await db.opportunities.find({"$or": [{"is_active": True}, {"is_active": {"$exists": False}}]}, {"_id": 0}).to_list(100)
    
    matched_jobs = []
    for job in jobs:
        if search:
            s_lower = search.lower()
            searchable = (job.get("title", "") + " " + job.get("company", "") + " " + job.get("description", "") + " " + " ".join(job.get("skills_required", []))).lower()
            if s_lower not in searchable:
                continue
        if workplace and workplace != "All":
            if job.get("workplace_type", "").lower() != workplace.lower():
                continue
        if experience and experience != "All":
            if experience.lower() not in job.get("experience_level", "").lower():
                continue
                
        # Match intelligence
        match_data = calculate_job_match(job, user) if user else {"match_score": 80, "reasons": []}
        job_with_match = dict(job)
        job_with_match["match_score"] = match_data["match_score"]
        job_with_match["match_reasons"] = match_data["reasons"]
        job_with_match["matched_skills"] = match_data.get("matched_skills", [])
        job_with_match["missing_skills"] = match_data.get("missing_skills", [])
        matched_jobs.append(job_with_match)
        
    # Sort by match score descending
    matched_jobs.sort(key=lambda x: x["match_score"], reverse=True)
    return matched_jobs

@router.get("/{job_id}")
async def get_opportunity_detail(job_id: str, user_id: str = "user-faathir"):
    db = get_db()
    job = await db.opportunities.find_one({"id": job_id}, {"_id": 0})
    if not job:
        raise HTTPException(status_code=404, detail="Opportunity not found")
    user = await db.users.find_one({"id": user_id}, {"_id": 0})
    match_data = calculate_job_match(job, user) if user else {"match_score": 85, "reasons": []}
    job_res = dict(job)
    job_res["match_score"] = match_data["match_score"]
    job_res["match_reasons"] = match_data["reasons"]
    job_res["matched_skills"] = match_data.get("matched_skills", [])
    job_res["missing_skills"] = match_data.get("missing_skills", [])
    return job_res

@router.post("/generate-tailored-application")
async def generate_application_package(payload: TailoredApplicationRequest):
    db = get_db()
    job = await db.opportunities.find_one({"id": payload.job_id}, {"_id": 0})
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    user = await db.users.find_one({"id": payload.user_id}, {"_id": 0})
    if not user:
        user = await db.users.find_one({"id": "user-faathir"}, {"_id": 0})
        
    tailored = await generate_tailored_application(
        job=job,
        user=user,
        custom_notes=payload.custom_notes or "",
        language=payload.language
    )
    return {
        "job_id": payload.job_id,
        "job_title": job.get("title"),
        "company": job.get("company"),
        "user_name": user.get("name"),
        "application": tailored
    }
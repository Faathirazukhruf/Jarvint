from fastapi import APIRouter, HTTPException
from typing import Dict, Any, List, Optional
from models import BuilderProject, ProjectMember, ProjectJoinRequest
from ai_service import calculate_project_builder_match
from datetime import datetime, timezone
import uuid

router = APIRouter(prefix="/projects", tags=["Build Together & Team Formation"])

def get_db():
    from server import db
    return db

@router.get("")
async def get_projects(category: Optional[str] = None, status: Optional[str] = None, search: Optional[str] = None):
    db = get_db()
    query = {}
    if category and category != "All":
        query["category"] = category
    if status and status != "All":
        query["status"] = status
    if search:
        query["$or"] = [
            {"title": {"$regex": search, "$options": "i"}},
            {"tagline": {"$regex": search, "$options": "i"}},
            {"skills_needed": {"$regex": search, "$options": "i"}}
        ]
        
    projects = await db.projects.find(query, {"_id": 0}).sort("created_at", -1).to_list(100)
    return projects

@router.get("/{project_id}")
async def get_project_detail(project_id: str):
    db = get_db()
    project = await db.projects.find_one({"id": project_id}, {"_id": 0})
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
        
    # Calculate recommended builders for this project
    all_users = await db.users.find({"id": {"$ne": project["creator_id"]}}, {"_id": 0}).to_list(20)
    recommended = []
    for user in all_users:
        match = calculate_project_builder_match(project, user)
        user_rec = dict(user)
        user_rec["match_score"] = match["match_score"]
        user_rec["match_reason"] = match["reason"]
        user_rec["matched_skills"] = match["matched_skills"]
        recommended.append(user_rec)
        
    recommended.sort(key=lambda x: x["match_score"], reverse=True)
    
    res = dict(project)
    res["recommended_builders"] = recommended[:4]
    return res

@router.post("")
async def create_project(payload: Dict[str, Any]):
    db = get_db()
    creator_id = payload.get("creator_id", "user-faathir")
    user = await db.users.find_one({"id": creator_id}, {"_id": 0})
    
    project_id = f"proj-{uuid.uuid4().hex[:8]}"
    
    # Prepare skills needed
    skills = payload.get("skills_needed", [])
    if not skills:
        # Auto infer if not passed
        title_lower = payload.get("title", "").lower()
        if "security" in title_lower or "cyber" in title_lower:
            skills = ["Python", "AI Agents", "Cybersecurity", "FastAPI", "React"]
        elif "finance" in title_lower or "quant" in title_lower:
            skills = ["Python", "PyTorch", "NLP", "TypeScript", "FastAPI"]
        else:
            skills = ["Python", "React", "FastAPI", "Docker"]
            
    looking_for = payload.get("looking_for_roles", ["AI Engineer", "Security Researcher", "Frontend Engineer"])
    
    new_proj = {
        "id": project_id,
        "title": payload.get("title", "AI Cyber Defense"),
        "tagline": payload.get("tagline", "Autonomous vulnerability detection & real-time threat platform"),
        "description": payload.get("description", "Building next-generation autonomous AI security agent infrastructure."),
        "creator_id": creator_id,
        "creator_name": user.get("name", "Faathir Azukhruf") if user else "Faathir Azukhruf",
        "creator_avatar": user.get("avatar", "") if user else "",
        "creator_role": user.get("current_role", "AI Security Engineer") if user else "AI Security Engineer",
        "category": payload.get("category", "AI Security"),
        "status": payload.get("status", "Building"),
        "team_current": 1,
        "team_max": payload.get("team_max", 4),
        "looking_for_roles": looking_for,
        "skills_needed": skills,
        "members": [
            {
                "user_id": creator_id,
                "name": user.get("name", "Creator") if user else "Creator",
                "avatar": user.get("avatar", "") if user else "",
                "role": user.get("current_role", "Lead Architect") if user else "Lead Architect",
                "joined_at": datetime.now(timezone.utc).isoformat()
            }
        ],
        "join_requests": [],
        "repo_url": payload.get("repo_url", "https://github.com/jarvint-demo/ai-cyber-defense"),
        "demo_url": payload.get("demo_url", ""),
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.projects.insert_one(new_proj)
    created = await db.projects.find_one({"id": project_id}, {"_id": 0})
    
    # Also fetch recommended candidates immediately for killer demo response
    all_users = await db.users.find({"id": {"$ne": creator_id}}, {"_id": 0}).to_list(20)
    recommended = []
    for u in all_users:
        match = calculate_project_builder_match(new_proj, u)
        u_rec = dict(u)
        u_rec["match_score"] = match["match_score"]
        u_rec["match_reason"] = match["reason"]
        u_rec["matched_skills"] = match["matched_skills"]
        recommended.append(u_rec)
    recommended.sort(key=lambda x: x["match_score"], reverse=True)
    
    res = dict(created)
    res["recommended_builders"] = recommended[:4]
    return res

@router.post("/{project_id}/join-request")
async def request_to_join_project(project_id: str, payload: Dict[str, Any]):
    db = get_db()
    user_id = payload.get("user_id", "user-faathir")
    user = await db.users.find_one({"id": user_id}, {"_id": 0})
    project = await db.projects.find_one({"id": project_id}, {"_id": 0})
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
        
    req_id = f"req-{uuid.uuid4().hex[:6]}"
    join_req = {
        "id": req_id,
        "user_id": user_id,
        "name": user.get("name", "Builder") if user else "Builder",
        "avatar": user.get("avatar", "") if user else "",
        "role": user.get("current_role", "Engineer") if user else "Engineer",
        "pitch_message": payload.get("pitch_message", "I would love to contribute to this project and build together!"),
        "status": "pending",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.projects.update_one(
        {"id": project_id},
        {"$push": {"join_requests": join_req}}
    )
    updated = await db.projects.find_one({"id": project_id}, {"_id": 0})
    return {"message": "Join request submitted", "project": updated}

@router.post("/{project_id}/join-request/{request_id}/action")
async def handle_join_request_action(project_id: str, request_id: str, payload: Dict[str, str]):
    db = get_db()
    action = payload.get("action", "accept") # accept, reject
    project = await db.projects.find_one({"id": project_id}, {"_id": 0})
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
        
    join_requests = project.get("join_requests", [])
    target_req = next((r for r in join_requests if r["id"] == request_id), None)
    if not target_req:
        raise HTTPException(status_code=404, detail="Request not found")
        
    target_req["status"] = "accepted" if action == "accept" else "rejected"
    
    if action == "accept":
        new_member = {
            "user_id": target_req["user_id"],
            "name": target_req["name"],
            "avatar": target_req["avatar"],
            "role": target_req["role"],
            "joined_at": datetime.now(timezone.utc).isoformat()
        }
        await db.projects.update_one(
            {"id": project_id},
            {
                "$set": {"join_requests": join_requests},
                "$push": {"members": new_member},
                "$inc": {"team_current": 1}
            }
        )
    else:
        await db.projects.update_one(
            {"id": project_id},
            {"$set": {"join_requests": join_requests}}
        )
        
    updated = await db.projects.find_one({"id": project_id}, {"_id": 0})
    return {"message": f"Request {action}ed", "project": updated}
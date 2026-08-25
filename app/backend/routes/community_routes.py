from fastapi import APIRouter, HTTPException
from typing import Dict, Any, List, Optional
from models import CommunityDiscussion, DiscussionComment
from ai_service import assist_community_query
from datetime import datetime, timezone
import uuid

router = APIRouter(prefix="/communities", tags=["Communities & AI Community Intelligence"])

def get_db():
    from server import db
    return db

@router.get("")
async def get_communities(category: Optional[str] = None):
    db = get_db()
    query = {}
    if category and category != "All":
        query["category"] = category
    communities = await db.communities.find(query, {"_id": 0}).to_list(100)
    return communities

@router.get("/{community_id}")
async def get_community_detail(community_id: str):
    db = get_db()
    community = await db.communities.find_one(
        {"$or": [{"id": community_id}, {"slug": community_id}]},
        {"_id": 0}
    )
    if not community:
        raise HTTPException(status_code=404, detail="Community not found")
    
    # Get discussions for this community
    discussions = await db.discussions.find(
        {"community_id": community["id"]},
        {"_id": 0}
    ).sort("created_at", -1).to_list(50)
    
    # Get related projects and members
    community_res = dict(community)
    community_res["discussions"] = discussions
    return community_res

@router.post("/{community_id}/join")
async def toggle_join_community(community_id: str, payload: Dict[str, str]):
    db = get_db()
    user_id = payload.get("user_id", "user-faathir")
    community = await db.communities.find_one({"id": community_id}, {"_id": 0})
    if not community:
        raise HTTPException(status_code=404, detail="Community not found")
        
    members = community.get("members", [])
    if user_id in members:
        members.remove(user_id)
        count_delta = -1
    else:
        members.append(user_id)
        count_delta = 1
        
    await db.communities.update_one(
        {"id": community_id},
        {"$set": {"members": members}, "$inc": {"member_count": count_delta}}
    )
    
    # Also update user communities list
    user = await db.users.find_one({"id": user_id}, {"_id": 0})
    if user:
        u_comms = user.get("communities", [])
        if user_id in members and community_id not in u_comms:
            u_comms.append(community_id)
        elif user_id not in members and community_id in u_comms:
            u_comms.remove(community_id)
        await db.users.update_one({"id": user_id}, {"$set": {"communities": u_comms}})
        
    updated = await db.communities.find_one({"id": community_id}, {"_id": 0})
    return {"joined": user_id in members, "community": updated}

@router.post("/{community_id}/discussions")
async def create_discussion(community_id: str, payload: Dict[str, Any]):
    db = get_db()
    user_id = payload.get("author_id", "user-faathir")
    user = await db.users.find_one({"id": user_id}, {"_id": 0})
    community = await db.communities.find_one({"id": community_id}, {"_id": 0})
    if not community:
        raise HTTPException(status_code=404, detail="Community not found")
        
    all_users = await db.users.find({}, {"_id": 0}).to_list(50)
    
    # Auto-generate AI Community Intelligence for technical questions
    ai_answer = None
    is_question = any(q in payload.get("title", "").lower() for q in ["how", "what", "why", "can i", "bagaimana", "apakah", "cara", "?"])
    if payload.get("trigger_ai", True) or is_question:
        ai_answer = await assist_community_query(
            title=payload.get("title", ""),
            content=payload.get("content", ""),
            community=community,
            all_users=all_users,
            language=payload.get("language", "id")
        )
        
    disc_id = f"disc-{uuid.uuid4().hex[:8]}"
    disc_obj = {
        "id": disc_id,
        "community_id": community_id,
        "author_id": user_id,
        "author_name": user.get("name", "Builder") if user else "Builder",
        "author_avatar": user.get("avatar", "") if user else "",
        "author_role": user.get("current_role", "Engineer") if user else "Engineer",
        "title": payload.get("title", "Technical Question"),
        "content": payload.get("content", ""),
        "tags": payload.get("tags", ["AI", "Architecture"]),
        "upvotes": 1,
        "upvoted_by": [user_id],
        "comments_count": 0,
        "comments": [],
        "is_ai_answered": ai_answer is not None,
        "ai_answer": ai_answer,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.discussions.insert_one(disc_obj)
    saved = await db.discussions.find_one({"id": disc_id}, {"_id": 0})
    return saved

@router.post("/discussions/{discussion_id}/comment")
async def add_discussion_comment(discussion_id: str, payload: Dict[str, Any]):
    db = get_db()
    user_id = payload.get("author_id", "user-faathir")
    user = await db.users.find_one({"id": user_id}, {"_id": 0})
    
    existing = await db.discussions.find_one({"id": discussion_id}, {"_id": 0})
    if not existing:
        raise HTTPException(status_code=404, detail="Discussion not found")
    
    comment = {
        "id": f"comm-c-{uuid.uuid4().hex[:6]}",
        "author_id": user_id,
        "author_name": user.get("name", "Builder") if user else "Builder",
        "author_avatar": user.get("avatar", "") if user else "",
        "author_role": user.get("current_role", "Engineer") if user else "Engineer",
        "content": payload.get("content", ""),
        "created_at": datetime.now(timezone.utc).isoformat(),
        "upvotes": 0,
        "upvoted_by": []
    }
    
    await db.discussions.update_one(
        {"id": discussion_id},
        {"$push": {"comments": comment}, "$inc": {"comments_count": 1}}
    )
    updated = await db.discussions.find_one({"id": discussion_id}, {"_id": 0})
    return updated

@router.post("/discussions/{discussion_id}/upvote")
async def upvote_discussion(discussion_id: str, payload: Dict[str, str]):
    db = get_db()
    user_id = payload.get("user_id", "user-faathir")
    disc = await db.discussions.find_one({"id": discussion_id}, {"_id": 0})
    if not disc:
        raise HTTPException(status_code=404, detail="Discussion not found")
        
    upvoted = disc.get("upvoted_by", [])
    if user_id in upvoted:
        upvoted.remove(user_id)
        delta = -1
    else:
        upvoted.append(user_id)
        delta = 1
        
    await db.discussions.update_one(
        {"id": discussion_id},
        {"$set": {"upvoted_by": upvoted}, "$inc": {"upvotes": delta}}
    )
    updated = await db.discussions.find_one({"id": discussion_id}, {"_id": 0})
    return updated
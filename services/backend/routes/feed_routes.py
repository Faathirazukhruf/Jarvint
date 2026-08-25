from fastapi import APIRouter, HTTPException
from typing import Dict, Any, List, Optional
from datetime import datetime, timezone
import uuid

router = APIRouter(prefix="/feed", tags=["Feed & Sharing"])

def get_db():
    from server import db
    return db

def current_time():
    return datetime.now(timezone.utc).isoformat()


@router.get("")
async def list_feed(user_id: Optional[str] = None, limit: int = 30):
    db = get_db()
    posts = await db.feed_posts.find({}, {"_id": 0}).sort("created_at", -1).to_list(limit)
    if user_id:
        for p in posts:
            p["is_liked"] = user_id in p.get("liked_by", [])
    return posts


@router.post("")
async def create_post(payload: Dict[str, Any]):
    db = get_db()
    author_id = payload.get("author_id", "user-faathir")
    user = await db.users.find_one({"id": author_id}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    post_id = f"post-{uuid.uuid4().hex[:8]}"
    tags_input = payload.get("tags", [])
    if isinstance(tags_input, str):
        tags_input = [t.strip() for t in tags_input.split(",") if t.strip()]
    post = {
        "id": post_id,
        "author_id": author_id,
        "author_name": user.get("name", "Builder"),
        "author_avatar": user.get("avatar", ""),
        "author_role": user.get("current_role", "Engineer"),
        "content": payload.get("content", "").strip(),
        "image_url": payload.get("image_url", ""),
        "tags": tags_input,
        "likes": 0,
        "liked_by": [],
        "comments_count": 0,
        "comments": [],
        "created_at": current_time(),
    }
    if not post["content"]:
        raise HTTPException(status_code=400, detail="Post content is required")
    await db.feed_posts.insert_one(dict(post))
    return post


@router.post("/{post_id}/like")
async def toggle_like(post_id: str, payload: Dict[str, str]):
    db = get_db()
    user_id = payload.get("user_id", "user-faathir")
    post = await db.feed_posts.find_one({"id": post_id}, {"_id": 0})
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    liked_by = post.get("liked_by", [])
    if user_id in liked_by:
        liked_by.remove(user_id)
        delta = -1
    else:
        liked_by.append(user_id)
        delta = 1
    await db.feed_posts.update_one(
        {"id": post_id},
        {"$set": {"liked_by": liked_by}, "$inc": {"likes": delta}}
    )
    updated = await db.feed_posts.find_one({"id": post_id}, {"_id": 0})
    updated["is_liked"] = user_id in updated.get("liked_by", [])
    return updated


@router.post("/{post_id}/comment")
async def add_comment(post_id: str, payload: Dict[str, Any]):
    db = get_db()
    user_id = payload.get("author_id", "user-faathir")
    content = (payload.get("content") or "").strip()
    if not content:
        raise HTTPException(status_code=400, detail="Comment content is required")
    user = await db.users.find_one({"id": user_id}, {"_id": 0})
    post = await db.feed_posts.find_one({"id": post_id}, {"_id": 0})
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    comment = {
        "id": f"cmnt-{uuid.uuid4().hex[:6]}",
        "author_id": user_id,
        "author_name": user.get("name", "Builder") if user else "Builder",
        "author_avatar": user.get("avatar", "") if user else "",
        "content": content,
        "created_at": current_time(),
    }
    await db.feed_posts.update_one(
        {"id": post_id},
        {"$push": {"comments": comment}, "$inc": {"comments_count": 1}}
    )
    updated = await db.feed_posts.find_one({"id": post_id}, {"_id": 0})
    return updated


@router.delete("/{post_id}")
async def delete_post(post_id: str, user_id: str):
    db = get_db()
    post = await db.feed_posts.find_one({"id": post_id}, {"_id": 0})
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    if post.get("author_id") != user_id:
        raise HTTPException(status_code=403, detail="Only author can delete")
    await db.feed_posts.delete_one({"id": post_id})
    return {"message": "deleted"}

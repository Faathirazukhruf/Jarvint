from fastapi import APIRouter, HTTPException
from typing import Dict, Any, List, Optional
from datetime import datetime, timezone
import uuid

router = APIRouter(prefix="/learn", tags=["Learn & Courses"])

def get_db():
    from server import db
    return db

def now_iso():
    return datetime.now(timezone.utc).isoformat()


def _xp_for_level(target_level: int) -> int:
    """XP threshold to reach `target_level` in a track. Level 1 needs 0 XP."""
    return sum(100 * lvl for lvl in range(1, target_level))


def _user_level_from_xp(xp: int) -> int:
    """Given XP, return the highest level reached (1..10)."""
    level = 1
    for target in range(2, 12):
        if xp >= _xp_for_level(target):
            level = target
        else:
            break
    return min(level, 10)


async def _get_progress(db, user_id: str):
    prog = await db.learn_progress.find_one({"user_id": user_id}, {"_id": 0})
    if not prog:
        prog = {
            "user_id": user_id,
            "tracks": {},           # {track_id: {"xp": int, "level": int, "completed_courses": [ids]}}
            "unlocked_courses": [],  # course ids purchased
            "created_at": now_iso(),
        }
        await db.learn_progress.insert_one(dict(prog))
    return prog


def _track_summary(prog: Dict[str, Any], track_id: str):
    t = prog.get("tracks", {}).get(track_id, {"xp": 0, "level": 1, "completed_courses": []})
    return t


@router.get("/tracks")
async def list_tracks(user_id: Optional[str] = None):
    """Returns list of tracks + user progress + AI recommendation based on profile."""
    db = get_db()
    all_courses = await db.courses.find({}, {"_id": 0}).sort([("track_id", 1), ("level", 1)]).to_list(1000)
    # Group by track
    tracks = {}
    for c in all_courses:
        tid = c["track_id"]
        if tid not in tracks:
            tracks[tid] = {
                "track_id": tid,
                "category": c["category"],
                "gradient": c.get("gradient", "from-blue-600 to-cyan-500"),
                "total_levels": 0,
                "community_courses_count": 0,
                "courses": [],
            }
        if c.get("level", 1) <= 10:
            tracks[tid]["total_levels"] += 1
        else:
            tracks[tid]["community_courses_count"] += 1
        tracks[tid]["courses"].append(c)
    track_list = list(tracks.values())

    if user_id:
        user = await db.users.find_one({"id": user_id}, {"_id": 0})
        prog = await _get_progress(db, user_id)
        for tr in track_list:
            summary = _track_summary(prog, tr["track_id"])
            tr["user_xp"] = summary.get("xp", 0)
            tr["user_level"] = summary.get("level", 1)
            tr["completed_courses"] = summary.get("completed_courses", [])
            tr["can_create_course"] = summary.get("level", 1) >= 10
        # AI-style recommendation based on skills/interests
        skills_lower = [s.lower() for s in (user or {}).get("skills", [])]
        interests_lower = [i.lower() for i in (user or {}).get("research_interests", [])]
        keywords = " ".join(skills_lower + interests_lower)
        recs = []
        for tr in track_list:
            score = 0
            cat_lower = tr["category"].lower()
            if any(k in cat_lower or cat_lower in k for k in keywords.split()):
                score += 25
            if "security" in cat_lower and any("security" in s or "cyber" in s for s in skills_lower + interests_lower):
                score += 40
            if "ai" in cat_lower and any("ai" in s or "agent" in s for s in skills_lower + interests_lower):
                score += 40
            if "web3" in cat_lower and any("web3" in s or "solidity" in s or "rust" in s for s in skills_lower + interests_lower):
                score += 40
            if "design" in cat_lower and any("design" in s or "ux" in s or "figma" in s for s in skills_lower + interests_lower):
                score += 40
            if "data" in cat_lower and any("data" in s or "pytorch" in s or "nlp" in s for s in skills_lower + interests_lower):
                score += 40
            if "fullstack" in cat_lower and any("react" in s or "typescript" in s or "fastapi" in s for s in skills_lower + interests_lower):
                score += 40
            tr["recommendation_score"] = min(60 + score, 98)
            recs.append((tr["track_id"], tr["recommendation_score"]))
        recs.sort(key=lambda x: x[1], reverse=True)
        for i, tr in enumerate(track_list):
            tr["is_top_recommendation"] = tr["track_id"] == recs[0][0] if recs else False
    return track_list


@router.get("/tracks/{track_id}")
async def get_track_detail(track_id: str, user_id: Optional[str] = None):
    db = get_db()
    courses = await db.courses.find({"track_id": track_id}, {"_id": 0}).sort("level", 1).to_list(100)
    if not courses:
        raise HTTPException(status_code=404, detail="Track not found")
    result = {
        "track_id": track_id,
        "category": courses[0]["category"],
        "gradient": courses[0].get("gradient", "from-blue-600 to-cyan-500"),
        "courses": courses,
    }
    if user_id:
        prog = await _get_progress(db, user_id)
        summary = _track_summary(prog, track_id)
        result["user_xp"] = summary.get("xp", 0)
        result["user_level"] = summary.get("level", 1)
        completed = set(summary.get("completed_courses", []))
        unlocked = set(prog.get("unlocked_courses", []))
        for c in courses:
            c["is_completed"] = c["id"] in completed
            c["is_unlocked_by_user"] = c["id"] in unlocked
            # A level is playable if it's free (or unlocked) AND previous level completed (or level 1)
            prev_completed = c["level"] == 1 or any(
                other["id"] in completed for other in courses if other["level"] == c["level"] - 1
            )
            c["is_locked_by_progress"] = not prev_completed and not c["is_completed"]
            c["requires_purchase"] = not c.get("is_free", False) and c["id"] not in unlocked
        result["can_create_course"] = summary.get("level", 1) >= 10
    return result


@router.get("/courses/{course_id}")
async def get_course_detail(course_id: str, user_id: Optional[str] = None):
    db = get_db()
    c = await db.courses.find_one({"id": course_id}, {"_id": 0})
    if not c:
        raise HTTPException(status_code=404, detail="Course not found")
    if user_id:
        prog = await _get_progress(db, user_id)
        summary = _track_summary(prog, c["track_id"])
        completed = set(summary.get("completed_courses", []))
        unlocked = set(prog.get("unlocked_courses", []))
        c["is_completed"] = c["id"] in completed
        c["is_unlocked_by_user"] = c["id"] in unlocked
        c["requires_purchase"] = not c.get("is_free", False) and c["id"] not in unlocked
    return c


@router.post("/courses/{course_id}/complete")
async def complete_course(course_id: str, payload: Dict[str, str]):
    db = get_db()
    user_id = payload.get("user_id", "user-faathir")
    c = await db.courses.find_one({"id": course_id}, {"_id": 0})
    if not c:
        raise HTTPException(status_code=404, detail="Course not found")
    prog = await _get_progress(db, user_id)
    tracks = prog.get("tracks", {})
    tid = c["track_id"]
    t = tracks.get(tid, {"xp": 0, "level": 1, "completed_courses": []})
    if c["id"] in t.get("completed_courses", []):
        return {"already_completed": True, "progress": prog}
    # Require unlock if paid
    if not c.get("is_free", False) and c["id"] not in prog.get("unlocked_courses", []):
        raise HTTPException(status_code=403, detail="Course must be unlocked before completion")
    t["completed_courses"] = t.get("completed_courses", []) + [c["id"]]
    t["xp"] = t.get("xp", 0) + int(c.get("xp_reward", 100))
    t["level"] = _user_level_from_xp(t["xp"])
    tracks[tid] = t
    await db.learn_progress.update_one(
        {"user_id": user_id},
        {"$set": {"tracks": tracks, "updated_at": now_iso()}},
        upsert=True,
    )
    updated = await db.learn_progress.find_one({"user_id": user_id}, {"_id": 0})
    return {"progress": updated, "gained_xp": c.get("xp_reward", 100), "new_level": t["level"]}


@router.get("/progress/{user_id}")
async def get_user_progress(user_id: str):
    db = get_db()
    return await _get_progress(db, user_id)


# Community-created courses (level 10 unlock)

@router.post("/courses")
async def create_custom_course(payload: Dict[str, Any]):
    db = get_db()
    creator_id = payload.get("creator_id", "user-faathir")
    track_id = payload.get("track_id")
    if not track_id:
        raise HTTPException(status_code=400, detail="track_id is required")
    title = (payload.get("title") or "").strip()
    description = (payload.get("description") or "").strip()
    if not title:
        raise HTTPException(status_code=400, detail="Course title is required")
    if not description:
        raise HTTPException(status_code=400, detail="Course description is required")

    prog = await _get_progress(db, creator_id)
    summary = _track_summary(prog, track_id)
    if summary.get("level", 1) < 10:
        raise HTTPException(
            status_code=403,
            detail=f"Must reach Level 10 in this track to create a course. Current level: {summary.get('level', 1)}"
        )

    monetization = payload.get("monetization", "free")  # free / paid / donation
    if monetization not in ("free", "paid", "donation"):
        raise HTTPException(status_code=400, detail="Invalid monetization option")
    price = float(payload.get("price_usd", 0)) if monetization == "paid" else 0
    if monetization == "paid" and price <= 0:
        raise HTTPException(status_code=400, detail="Paid courses must have price_usd > 0")
    donation_enabled = monetization == "donation"
    is_free = monetization != "paid"

    user = await db.users.find_one({"id": creator_id}, {"_id": 0})
    course_id = f"course-user-{uuid.uuid4().hex[:8]}"

    # Find next level for this creator's community track
    existing_creator_courses = await db.courses.count_documents(
        {"track_id": track_id, "creator_id": creator_id}
    )
    community_level = 11 + existing_creator_courses  # levels 11+ for community
    # Get gradient from existing track
    existing = await db.courses.find_one({"track_id": track_id}, {"_id": 0})

    course = {
        "id": course_id,
        "track_id": track_id,
        "category": existing["category"] if existing else track_id.title(),
        "level": community_level,
        "title": payload.get("title", "Community Course"),
        "title_id": payload.get("title", "Community Course"),
        "description": payload.get("description", ""),
        "description_id": payload.get("description", ""),
        "duration_minutes": int(payload.get("duration_minutes", 60)),
        "xp_reward": 200,
        "is_free": is_free,
        "price_usd": price,
        "gradient": existing.get("gradient", "from-blue-600 to-cyan-500") if existing else "from-blue-600 to-cyan-500",
        "modules": payload.get("modules", [
            {"id": f"mod-{course_id}-1", "title": "Intro", "duration": 10, "type": "video"},
            {"id": f"mod-{course_id}-2", "title": "Deep Dive", "duration": 20, "type": "article"},
            {"id": f"mod-{course_id}-3", "title": "Hands-on Practice", "duration": 30, "type": "lab"},
        ]),
        "creator_id": creator_id,
        "creator_name": user.get("name", "Builder") if user else "Builder",
        "creator_avatar": user.get("avatar", "") if user else "",
        "monetization": monetization,
        "donation_enabled": donation_enabled,
        "created_at": now_iso(),
        "enrolled_count": 0,
    }
    await db.courses.insert_one(dict(course))
    return course


@router.get("/leaderboard")
async def leaderboard(limit: int = 10):
    db = get_db()
    all_prog = await db.learn_progress.find({}, {"_id": 0}).to_list(500)
    results = []
    for p in all_prog:
        total_xp = sum(t.get("xp", 0) for t in p.get("tracks", {}).values())
        max_level = max((t.get("level", 1) for t in p.get("tracks", {}).values()), default=1)
        user = await db.users.find_one({"id": p["user_id"]}, {"_id": 0})
        if user:
            results.append({
                "user_id": p["user_id"],
                "name": user.get("name"),
                "avatar": user.get("avatar"),
                "role": user.get("current_role"),
                "total_xp": total_xp,
                "max_level": max_level,
                "tracks_active": len(p.get("tracks", {})),
            })
    results.sort(key=lambda x: x["total_xp"], reverse=True)
    return results[:limit]

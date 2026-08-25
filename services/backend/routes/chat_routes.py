from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from typing import Dict, Any, List
from models import ChatRequest
from ai_service import stream_jarvint_assistant
from datetime import datetime, timezone
import json
import uuid
import asyncio

router = APIRouter(prefix="/chat", tags=["Jarvint Intelligence Persistent Copilot"])

def get_db():
    from server import db
    return db

@router.get("/history/{user_id}")
async def get_chat_history(user_id: str):
    db = get_db()
    messages = await db.chat_history.find({"user_id": user_id}, {"_id": 0}).sort("created_at", 1).to_list(100)
    return messages

@router.post("/message")
async def post_chat_message(payload: ChatRequest):
    db = get_db()
    user = await db.users.find_one({"id": payload.user_id}, {"_id": 0})
    if not user:
        user = await db.users.find_one({"id": "user-faathir"}, {"_id": 0})
        
    # Save user message
    user_msg = {
        "id": f"msg-{uuid.uuid4().hex[:8]}",
        "user_id": payload.user_id,
        "sender": "user",
        "content": payload.message,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.chat_history.insert_one(user_msg)
    
    # Collect contextual entities
    all_users = await db.users.find({}, {"_id": 0}).to_list(20)
    all_projects = await db.projects.find({}, {"_id": 0}).to_list(20)
    all_jobs = await db.opportunities.find({}, {"_id": 0}).to_list(20)
    all_comms = await db.communities.find({}, {"_id": 0}).to_list(20)
    
    # Accumulate response
    full_response = ""
    async for chunk in stream_jarvint_assistant(
        message=payload.message,
        user=user,
        users_list=all_users,
        projects_list=all_projects,
        jobs_list=all_jobs,
        communities_list=all_comms,
        language=payload.language
    ):
        full_response += chunk
        
    ai_msg = {
        "id": f"msg-{uuid.uuid4().hex[:8]}",
        "user_id": payload.user_id,
        "sender": "jarvint",
        "content": full_response,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.chat_history.insert_one(dict(ai_msg))
    
    return {
        "id": ai_msg["id"],
        "user_id": ai_msg["user_id"],
        "sender": ai_msg["sender"],
        "content": ai_msg["content"],
        "created_at": ai_msg["created_at"],
    }

@router.post("/stream")
async def stream_chat_endpoint(payload: ChatRequest):
    db = get_db()
    user = await db.users.find_one({"id": payload.user_id}, {"_id": 0})
    if not user:
        user = await db.users.find_one({"id": "user-faathir"}, {"_id": 0})
        
    # Save user message
    user_msg_id = f"msg-{uuid.uuid4().hex[:8]}"
    user_msg = {
        "id": user_msg_id,
        "user_id": payload.user_id,
        "sender": "user",
        "content": payload.message,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.chat_history.insert_one(user_msg)
    
    all_users = await db.users.find({}, {"_id": 0}).to_list(20)
    all_projects = await db.projects.find({}, {"_id": 0}).to_list(20)
    all_jobs = await db.opportunities.find({}, {"_id": 0}).to_list(20)
    all_comms = await db.communities.find({}, {"_id": 0}).to_list(20)
    
    async def event_generator():
        accumulated_text = ""
        try:
            async for chunk in stream_jarvint_assistant(
                message=payload.message,
                user=user,
                users_list=all_users,
                projects_list=all_projects,
                jobs_list=all_jobs,
                communities_list=all_comms,
                language=payload.language
            ):
                accumulated_text += chunk
                yield f"data: {json.dumps({'type': 'delta', 'content': chunk})}\n\n"
                await asyncio.sleep(0.01)
                
            # Save completed AI response
            ai_msg_id = f"msg-{uuid.uuid4().hex[:8]}"
            ai_msg = {
                "id": ai_msg_id,
                "user_id": payload.user_id,
                "sender": "jarvint",
                "content": accumulated_text,
                "created_at": datetime.now(timezone.utc).isoformat()
            }
            await db.chat_history.insert_one(ai_msg)
            
            yield f"data: {json.dumps({'type': 'done', 'full_message': accumulated_text})}\n\n"
        except Exception as e:
            yield f"data: {json.dumps({'type': 'error', 'error': str(e)})}\n\n"

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
            "Connection": "keep-alive"
        }
    )
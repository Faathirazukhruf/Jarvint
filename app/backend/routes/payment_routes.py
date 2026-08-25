"""
Payment routes (Stripe Flow B via emergentintegrations).
Handles: course unlock purchases + donations to course creators.
"""
from fastapi import APIRouter, HTTPException, Request
from typing import Dict, Any, Optional
from pydantic import BaseModel, Field
from datetime import datetime, timezone
import os
import logging

from emergentintegrations.payments.stripe.checkout import (
    StripeCheckout,
    CheckoutSessionRequest,
    CheckoutStatusResponse,
)

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/payments", tags=["Payments — Stripe"])
webhook_router = APIRouter(tags=["Stripe Webhook"])

STRIPE_API_KEY = os.environ.get("STRIPE_API_KEY", "sk_test_emergent")


def get_db():
    from server import db
    return db


def now():
    return datetime.now(timezone.utc)


def now_iso():
    return now().isoformat()


class UnlockCourseRequest(BaseModel):
    course_id: str
    user_id: str
    origin_url: str


class DonationRequest(BaseModel):
    course_id: str
    user_id: str
    amount_usd: float = Field(..., gt=0, le=500)
    origin_url: str


def _get_checkout(request: Request) -> StripeCheckout:
    host_url = str(request.base_url)
    if not host_url.endswith("/"):
        host_url += "/"
    webhook_url = f"{host_url}api/webhook/stripe"
    return StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)


@router.post("/unlock-course")
async def unlock_course(req: Request, payload: UnlockCourseRequest):
    """Create Stripe checkout session to unlock a paid course."""
    db = get_db()
    course = await db.courses.find_one({"id": payload.course_id}, {"_id": 0})
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    if course.get("is_free", False):
        raise HTTPException(status_code=400, detail="This course is free — no purchase required")
    amount = float(course.get("price_usd", 0))
    if amount <= 0:
        raise HTTPException(status_code=400, detail="Course has no valid price")

    success_url = f"{payload.origin_url}/payment/success?session_id={{CHECKOUT_SESSION_ID}}"
    cancel_url = f"{payload.origin_url}/payment/cancel"

    checkout = _get_checkout(req)
    session_req = CheckoutSessionRequest(
        amount=amount,
        currency="usd",
        success_url=success_url,
        cancel_url=cancel_url,
        metadata={
            "purpose": "course_unlock",
            "course_id": payload.course_id,
            "user_id": payload.user_id,
        },
    )
    session = await checkout.create_checkout_session(session_req)

    await db.payment_transactions.insert_one({
        "session_id": session.session_id,
        "user_id": payload.user_id,
        "purpose": "course_unlock",
        "course_id": payload.course_id,
        "amount": amount,
        "currency": "usd",
        "status": "initiated",
        "payment_status": "pending",
        "created_at": now(),
        "updated_at": now(),
    })
    return {"checkout_url": session.url, "session_id": session.session_id}


@router.post("/donate-course")
async def donate_to_course(req: Request, payload: DonationRequest):
    """Create Stripe checkout session to donate to a course creator."""
    db = get_db()
    course = await db.courses.find_one({"id": payload.course_id}, {"_id": 0})
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    if not course.get("donation_enabled", False):
        raise HTTPException(status_code=400, detail="Course does not accept donations")

    success_url = f"{payload.origin_url}/payment/success?session_id={{CHECKOUT_SESSION_ID}}"
    cancel_url = f"{payload.origin_url}/payment/cancel"

    checkout = _get_checkout(req)
    session_req = CheckoutSessionRequest(
        amount=float(payload.amount_usd),
        currency="usd",
        success_url=success_url,
        cancel_url=cancel_url,
        metadata={
            "purpose": "donation",
            "course_id": payload.course_id,
            "user_id": payload.user_id,
            "creator_id": course.get("creator_id", ""),
        },
    )
    session = await checkout.create_checkout_session(session_req)

    await db.payment_transactions.insert_one({
        "session_id": session.session_id,
        "user_id": payload.user_id,
        "purpose": "donation",
        "course_id": payload.course_id,
        "creator_id": course.get("creator_id"),
        "amount": float(payload.amount_usd),
        "currency": "usd",
        "status": "initiated",
        "payment_status": "pending",
        "created_at": now(),
        "updated_at": now(),
    })
    return {"checkout_url": session.url, "session_id": session.session_id}


async def _apply_paid_transaction(db, record):
    """Idempotently apply the effects of a paid transaction."""
    purpose = record.get("purpose")
    if purpose == "course_unlock":
        await db.learn_progress.update_one(
            {"user_id": record["user_id"]},
            {"$addToSet": {"unlocked_courses": record["course_id"]}, "$set": {"updated_at": now_iso()}},
            upsert=True,
        )
    elif purpose == "donation":
        await db.courses.update_one(
            {"id": record["course_id"]},
            {"$inc": {"total_donations_usd": float(record.get("amount", 0))}},
        )


@router.get("/status/{session_id}")
async def get_status(req: Request, session_id: str):
    db = get_db()
    record = await db.payment_transactions.find_one({"session_id": session_id}, {"_id": 0})
    if not record:
        raise HTTPException(status_code=404, detail="Transaction not found")
    if record.get("payment_status") != "paid":
        # Poll Stripe directly as webhook fallback
        try:
            checkout = _get_checkout(req)
            status: CheckoutStatusResponse = await checkout.get_checkout_status(session_id)
            if status.payment_status == "paid" or status.status == "complete":
                res = await db.payment_transactions.update_one(
                    {"session_id": session_id, "payment_status": {"$ne": "paid"}},
                    {"$set": {
                        "status": "completed",
                        "payment_status": "paid",
                        "updated_at": now(),
                    }},
                )
                if res.modified_count > 0:
                    updated_record = await db.payment_transactions.find_one({"session_id": session_id}, {"_id": 0})
                    await _apply_paid_transaction(db, updated_record)
                record = await db.payment_transactions.find_one({"session_id": session_id}, {"_id": 0})
        except Exception as e:
            logger.warning(f"Status poll error: {e}")
    return {
        "session_id": record["session_id"],
        "status": record["status"],
        "payment_status": record["payment_status"],
        "purpose": record.get("purpose"),
        "course_id": record.get("course_id"),
        "amount": record.get("amount"),
    }


@webhook_router.post("/webhook/stripe")
async def stripe_webhook(request: Request):
    db = get_db()
    body = await request.body()
    sig = request.headers.get("Stripe-Signature", "")
    try:
        checkout = _get_checkout(request)
        result = await checkout.handle_webhook(body, sig)
    except Exception as e:
        logger.warning(f"Webhook verify error: {e}")
        raise HTTPException(status_code=400, detail="Webhook error")

    session_id = getattr(result, "session_id", None)
    payment_status = getattr(result, "payment_status", None)
    if session_id and payment_status == "paid":
        res = await db.payment_transactions.update_one(
            {"session_id": session_id, "payment_status": {"$ne": "paid"}},
            {"$set": {"status": "completed", "payment_status": "paid", "updated_at": now()}},
        )
        if res.modified_count > 0:
            record = await db.payment_transactions.find_one({"session_id": session_id}, {"_id": 0})
            if record:
                await _apply_paid_transaction(db, record)
    return {"status": "ok"}

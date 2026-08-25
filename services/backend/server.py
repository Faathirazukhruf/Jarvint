from fastapi import FastAPI, APIRouter
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ.get('DB_NAME', 'jarvint_db')]

app = FastAPI(title="JARVINT API — The AI-Native Network for Builders")

api_router = APIRouter(prefix="/api")

@api_router.get("/")
async def root():
    return {
        "status": "online",
        "service": "JARVINT AI-Native Network API",
        "tagline": "Connect. Learn. Build. Become.",
        "version": "1.0.0"
    }

from routes.auth_routes import router as auth_router
from routes.profile_routes import router as profile_router
from routes.intelligence_routes import router as intelligence_router
from routes.opportunity_routes import router as opportunity_router
from routes.community_routes import router as community_router
from routes.project_routes import router as project_router
from routes.chat_routes import router as chat_router
from routes.feed_routes import router as feed_router
from routes.learn_routes import router as learn_router
from routes.payment_routes import router as payment_router, webhook_router as stripe_webhook_router
from seed_data import SEED_USERS, SEED_COMMUNITIES, SEED_PROJECTS, SEED_OPPORTUNITIES, SEED_DISCUSSIONS
from seed_learn_feed import SEED_FEED_POSTS, SEED_COURSES

api_router.include_router(auth_router)
api_router.include_router(profile_router)
api_router.include_router(intelligence_router)
api_router.include_router(opportunity_router)
api_router.include_router(community_router)
api_router.include_router(project_router)
api_router.include_router(chat_router)
api_router.include_router(feed_router)
api_router.include_router(learn_router)
api_router.include_router(payment_router)
api_router.include_router(stripe_webhook_router)

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup_db_seed():
    logger.info("Initializing Jarvint database seeds...")
    for u in SEED_USERS:
        await db.users.update_one({"id": u["id"]}, {"$set": u}, upsert=True)
    for c in SEED_COMMUNITIES:
        await db.communities.update_one({"id": c["id"]}, {"$set": c}, upsert=True)
    for p in SEED_PROJECTS:
        await db.projects.update_one({"id": p["id"]}, {"$set": p}, upsert=True)
    for o in SEED_OPPORTUNITIES:
        await db.opportunities.update_one({"id": o["id"]}, {"$set": o}, upsert=True)
    for d in SEED_DISCUSSIONS:
        await db.discussions.update_one({"id": d["id"]}, {"$set": d}, upsert=True)
    for post in SEED_FEED_POSTS:
        await db.feed_posts.update_one({"id": post["id"]}, {"$set": post}, upsert=True)
    for course in SEED_COURSES:
        await db.courses.update_one({"id": course["id"]}, {"$set": course}, upsert=True)
    # Seed demo progress for Faathir: level 10 in AI Engineering + level 3 in Cybersecurity
    faathir_progress = {
        "user_id": "user-faathir",
        "tracks": {
            "ai-engineering": {
                "xp": 5500,  # >= _xp_for_level(10) = 4500
                "level": 10,
                "completed_courses": [f"course-ai-engineering-l{i}" for i in range(1, 11)]
            },
            "cybersecurity": {
                "xp": 600,
                "level": 3,
                "completed_courses": ["course-cybersecurity-l1", "course-cybersecurity-l2", "course-cybersecurity-l3"]
            }
        },
        "unlocked_courses": ["course-ai-engineering-l4", "course-ai-engineering-l5", "course-ai-engineering-l6",
                             "course-ai-engineering-l7", "course-ai-engineering-l8", "course-ai-engineering-l9",
                             "course-ai-engineering-l10"],
        "updated_at": "2026-02-10T00:00:00Z"
    }
    await db.learn_progress.update_one(
        {"user_id": "user-faathir"},
        {"$set": faathir_progress},
        upsert=True
    )
    logger.info("Jarvint database ready with full seed data.")

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
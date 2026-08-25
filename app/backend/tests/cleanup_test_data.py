"""One-off cleanup of TEST_ prefixed data created during QA runs."""
import asyncio
import os
from pathlib import Path

from dotenv import load_dotenv
from motor.motor_asyncio import AsyncIOMotorClient

load_dotenv(Path(__file__).resolve().parents[1] / ".env")


async def main():
    client = AsyncIOMotorClient(os.environ["MONGO_URL"])
    db = client[os.environ["DB_NAME"]]
    r1 = await db.projects.delete_many({"title": {"$regex": "^TEST_"}})
    r2 = await db.discussions.delete_many({"title": {"$regex": "^TEST_"}})
    r3 = await db.projects.delete_many({"tagline": {"$regex": "^TEST_UI"}})
    # remove UI-created default project from blank form submit
    r4 = await db.projects.delete_many({"id": {"$regex": "^proj-"}, "description": {"$regex": "^TEST_UI"}})
    # pull TEST_ comments and join requests
    await db.discussions.update_many({}, {"$pull": {"comments": {"content": {"$regex": "^TEST_"}}}})
    await db.projects.update_many({}, {"$pull": {"join_requests": {"pitch_message": {"$regex": "^TEST_"}}}})
    # restore faathir membership in cybersecurity community
    await db.communities.update_one({"id": "comm-cybersecurity"}, {"$addToSet": {"members": "user-faathir"}})
    print("deleted projects:", r1.deleted_count + r3.deleted_count + r4.deleted_count, "discussions:", r2.deleted_count)
    remaining = await db.projects.count_documents({})
    print("projects remaining:", remaining)
    client.close()


asyncio.run(main())

"""Iteration 2 backend tests: Feed, Learn (gamified tracks/courses/XP), Payments (Stripe Flow B)."""
import os
import pytest
import requests
from dotenv import dotenv_values

frontend_env = dotenv_values("/app/frontend/.env")
base_url = os.environ.get("REACT_APP_BACKEND_URL") or frontend_env.get("REACT_APP_BACKEND_URL")
if not base_url:
    raise RuntimeError("REACT_APP_BACKEND_URL missing")
BASE = base_url.rstrip("/") + "/api"
ORIGIN = base_url.rstrip("/")

FAATHIR = "user-faathir"
# separate user for mutating progress tests so Faathir's seeded demo state stays intact
PROGRESS_USER = "user-rian"


@pytest.fixture(scope="session")
def client():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


@pytest.fixture(scope="module")
def created_post_ids():
    return []


@pytest.fixture(scope="module")
def created_course_ids():
    return []


@pytest.fixture(scope="module", autouse=True)
def cleanup(client, created_post_ids, created_course_ids):
    yield
    for pid in created_post_ids:
        client.delete(f"{BASE}/feed/{pid}", params={"user_id": FAATHIR}, timeout=30)
    # direct db cleanup for community courses + progress pollution
    try:
        from pymongo import MongoClient
        env = dotenv_values("/app/backend/.env")
        mc = MongoClient(env.get("MONGO_URL"))
        db = mc[env.get("DB_NAME")]
        if created_course_ids:
            db.courses.delete_many({"id": {"$in": created_course_ids}})
        db.learn_progress.delete_one({"user_id": PROGRESS_USER})
        mc.close()
    except Exception as e:
        print(f"cleanup warning: {e}")


# ---------------- Feed ----------------
class TestFeed:
    def test_list_feed_seeded(self, client):
        r = client.get(f"{BASE}/feed", params={"user_id": FAATHIR}, timeout=30)
        assert r.status_code == 200, r.text
        posts = r.json()
        assert isinstance(posts, list)
        assert len(posts) >= 4, f"expected >=4 seeded posts, got {len(posts)}"
        for p in posts:
            assert "_id" not in p
            assert p["author_name"]
            assert "is_liked" in p
            assert isinstance(p.get("tags", []), list)
            assert isinstance(p.get("likes", 0), int)

    def test_create_post(self, client, created_post_ids):
        payload = {"author_id": FAATHIR, "content": "TEST_ post from pytest", "tags": "AI, Web3"}
        r = client.post(f"{BASE}/feed", json=payload, timeout=30)
        assert r.status_code == 200, r.text
        d = r.json()
        assert d["id"].startswith("post-")
        created_post_ids.append(d["id"])
        assert d["content"] == "TEST_ post from pytest"
        assert d["tags"] == ["AI", "Web3"]
        assert d["author_name"]
        # verify persistence
        lst = client.get(f"{BASE}/feed", params={"user_id": FAATHIR}, timeout=30).json()
        assert any(p["id"] == d["id"] for p in lst)

    def test_create_post_empty_content_400(self, client):
        r = client.post(f"{BASE}/feed", json={"author_id": FAATHIR, "content": "   "}, timeout=30)
        assert r.status_code == 400, f"expected 400, got {r.status_code} {r.text}"

    def test_create_post_unknown_user_404(self, client):
        r = client.post(f"{BASE}/feed", json={"author_id": "no-such-user", "content": "x"}, timeout=30)
        assert r.status_code == 404

    def test_like_toggle_idempotent(self, client):
        r0 = client.get(f"{BASE}/feed", params={"user_id": FAATHIR}, timeout=30).json()
        post = next(p for p in r0 if p["id"] == "post-1")
        start_likes, start_liked = post["likes"], post["is_liked"]

        r1 = client.post(f"{BASE}/feed/post-1/like", json={"user_id": FAATHIR}, timeout=30)
        assert r1.status_code == 200, r1.text
        d1 = r1.json()
        assert d1["is_liked"] == (not start_liked)
        assert d1["likes"] == start_likes + (1 if not start_liked else -1)

        r2 = client.post(f"{BASE}/feed/post-1/like", json={"user_id": FAATHIR}, timeout=30)
        d2 = r2.json()
        assert d2["is_liked"] == start_liked
        assert d2["likes"] == start_likes, "like toggle not symmetric"

    def test_like_missing_post_404(self, client):
        r = client.post(f"{BASE}/feed/post-nope/like", json={"user_id": FAATHIR}, timeout=30)
        assert r.status_code == 404

    def test_add_comment(self, client):
        before = client.get(f"{BASE}/feed", params={"user_id": FAATHIR}, timeout=30).json()
        p_before = next(p for p in before if p["id"] == "post-1")
        cnt = p_before.get("comments_count", 0)
        r = client.post(f"{BASE}/feed/post-1/comment",
                        json={"author_id": FAATHIR, "content": "TEST_ comment"}, timeout=30)
        assert r.status_code == 200, r.text
        d = r.json()
        assert d["comments_count"] == cnt + 1
        assert d["comments"][-1]["content"] == "TEST_ comment"
        assert d["comments"][-1]["author_name"]

    def test_delete_post_non_owner_403_and_owner_204(self, client):
        r = client.post(f"{BASE}/feed", json={"author_id": FAATHIR, "content": "TEST_ delete me"}, timeout=30)
        pid = r.json()["id"]
        r403 = client.delete(f"{BASE}/feed/{pid}", params={"user_id": "user-sarah"}, timeout=30)
        assert r403.status_code == 403, f"expected 403 got {r403.status_code}"
        rdel = client.delete(f"{BASE}/feed/{pid}", params={"user_id": FAATHIR}, timeout=30)
        assert rdel.status_code == 200
        lst = client.get(f"{BASE}/feed", params={"user_id": FAATHIR}, timeout=30).json()
        assert not any(p["id"] == pid for p in lst)


# ---------------- Learn ----------------
class TestLearnTracks:
    def test_list_tracks(self, client):
        r = client.get(f"{BASE}/learn/tracks", params={"user_id": FAATHIR}, timeout=30)
        assert r.status_code == 200, r.text
        tracks = r.json()
        assert len(tracks) == 6, f"expected 6 tracks, got {len(tracks)}"
        ai = next(t for t in tracks if t["track_id"] == "ai-engineering")
        assert ai["user_level"] == 10
        assert ai["user_xp"] == 5500
        assert ai["can_create_course"] is True
        assert ai["total_levels"] == 10
        assert "recommendation_score" in ai
        cyber = next(t for t in tracks if t["track_id"] == "cybersecurity")
        assert cyber["user_level"] == 3
        assert cyber["can_create_course"] is False
        assert any(t.get("is_top_recommendation") for t in tracks)

    def test_ai_engineering_detail(self, client):
        r = client.get(f"{BASE}/learn/tracks/ai-engineering", params={"user_id": FAATHIR}, timeout=30)
        assert r.status_code == 200, r.text
        d = r.json()
        courses = [c for c in d["courses"] if c["level"] <= 10]
        assert len(courses) == 10
        assert d["can_create_course"] is True
        for c in courses:
            assert c["is_completed"] is True, f"{c['id']} not completed"
            assert c["requires_purchase"] is False, f"{c['id']} still requires purchase"
            assert c["is_locked_by_progress"] is False

    def test_data_science_locking(self, client):
        r = client.get(f"{BASE}/learn/tracks/data-science", params={"user_id": FAATHIR}, timeout=30)
        assert r.status_code == 200, r.text
        d = r.json()
        by_lvl = {c["level"]: c for c in d["courses"]}
        assert by_lvl[1]["is_locked_by_progress"] is False
        assert by_lvl[1]["requires_purchase"] is False
        assert by_lvl[2]["is_locked_by_progress"] is True
        for lvl in range(4, 11):
            assert by_lvl[lvl]["requires_purchase"] is True, f"level {lvl} should be paid"
            assert by_lvl[lvl]["price_usd"] > 0
        assert d["can_create_course"] is False

    def test_unknown_track_404(self, client):
        r = client.get(f"{BASE}/learn/tracks/nope", timeout=30)
        assert r.status_code == 404

    def test_course_detail(self, client):
        r = client.get(f"{BASE}/learn/courses/course-data-science-l1", params={"user_id": FAATHIR}, timeout=30)
        assert r.status_code == 200, r.text
        c = r.json()
        assert c["id"] == "course-data-science-l1"
        assert c["is_free"] is True
        assert isinstance(c["modules"], list) and len(c["modules"]) > 0


class TestLearnProgress:
    def test_complete_free_course_awards_xp(self, client):
        r = client.post(f"{BASE}/learn/courses/course-data-science-l1/complete",
                        json={"user_id": PROGRESS_USER}, timeout=30)
        assert r.status_code == 200, r.text
        d = r.json()
        assert d["gained_xp"] > 0
        assert d["new_level"] >= 1
        track = d["progress"]["tracks"]["data-science"]
        assert "course-data-science-l1" in track["completed_courses"]
        xp = track["xp"]
        # verify persisted via GET
        g = client.get(f"{BASE}/learn/progress/{PROGRESS_USER}", timeout=30)
        assert g.status_code == 200
        assert g.json()["tracks"]["data-science"]["xp"] == xp

    def test_complete_idempotent(self, client):
        r = client.post(f"{BASE}/learn/courses/course-data-science-l1/complete",
                        json={"user_id": PROGRESS_USER}, timeout=30)
        assert r.status_code == 200
        assert r.json().get("already_completed") is True

    def test_next_level_unlocked_after_completion(self, client):
        d = client.get(f"{BASE}/learn/tracks/data-science", params={"user_id": PROGRESS_USER}, timeout=30).json()
        by_lvl = {c["level"]: c for c in d["courses"]}
        assert by_lvl[2]["is_locked_by_progress"] is False

    def test_complete_paid_course_without_unlock_403(self, client):
        r = client.post(f"{BASE}/learn/courses/course-data-science-l4/complete",
                        json={"user_id": PROGRESS_USER}, timeout=30)
        assert r.status_code == 403, f"expected 403 got {r.status_code} {r.text}"

    def test_complete_unknown_course_404(self, client):
        r = client.post(f"{BASE}/learn/courses/nope/complete", json={"user_id": PROGRESS_USER}, timeout=30)
        assert r.status_code == 404


class TestCommunityCourses:
    def test_create_course_level10_ok(self, client, created_course_ids):
        payload = {"creator_id": FAATHIR, "track_id": "ai-engineering",
                   "title": "TEST_ Agentic RAG Masterclass",
                   "description": "TEST_ community course", "monetization": "free"}
        r = client.post(f"{BASE}/learn/courses", json=payload, timeout=30)
        assert r.status_code == 200, r.text
        c = r.json()
        created_course_ids.append(c["id"])
        assert c["level"] >= 11
        assert c["creator_id"] == FAATHIR
        assert c["is_free"] is True
        assert c["monetization"] == "free"
        assert len(c["modules"]) >= 3
        # verify it shows in track detail
        d = client.get(f"{BASE}/learn/tracks/ai-engineering", params={"user_id": FAATHIR}, timeout=30).json()
        assert any(x["id"] == c["id"] for x in d["courses"])

    def test_create_paid_course(self, client, created_course_ids):
        payload = {"creator_id": FAATHIR, "track_id": "ai-engineering", "title": "TEST_ Paid Course",
                   "description": "d", "monetization": "paid", "price_usd": 12.5}
        r = client.post(f"{BASE}/learn/courses", json=payload, timeout=30)
        assert r.status_code == 200, r.text
        c = r.json()
        created_course_ids.append(c["id"])
        assert c["is_free"] is False
        assert c["price_usd"] == 12.5

    def test_create_donation_course(self, client, created_course_ids):
        payload = {"creator_id": FAATHIR, "track_id": "ai-engineering", "title": "TEST_ Donation Course",
                   "description": "d", "monetization": "donation"}
        r = client.post(f"{BASE}/learn/courses", json=payload, timeout=30)
        assert r.status_code == 200, r.text
        c = r.json()
        created_course_ids.append(c["id"])
        assert c["donation_enabled"] is True
        assert c["is_free"] is True

    def test_create_course_wrong_track_403(self, client):
        payload = {"creator_id": FAATHIR, "track_id": "web3", "title": "TEST_ Nope", "description": "d"}
        r = client.post(f"{BASE}/learn/courses", json=payload, timeout=30)
        assert r.status_code == 403, f"expected 403 got {r.status_code} {r.text}"

    def test_create_course_missing_track_400(self, client):
        r = client.post(f"{BASE}/learn/courses", json={"creator_id": FAATHIR, "title": "x"}, timeout=30)
        assert r.status_code == 400

    def test_leaderboard(self, client):
        r = client.get(f"{BASE}/learn/leaderboard", timeout=30)
        assert r.status_code == 200, r.text
        lb = r.json()
        assert isinstance(lb, list) and len(lb) >= 1
        f = next((u for u in lb if u["user_id"] == FAATHIR), None)
        assert f, "Faathir missing from leaderboard"
        assert f["total_xp"] == 6100, f"expected 5500+600, got {f['total_xp']}"
        assert f["max_level"] == 10
        xps = [u["total_xp"] for u in lb]
        assert xps == sorted(xps, reverse=True), "leaderboard not sorted desc"


# ---------------- Payments ----------------
class TestPayments:
    session_id = None

    def test_unlock_paid_course_returns_checkout_url(self, client):
        r = client.post(f"{BASE}/payments/unlock-course", json={
            "course_id": "course-data-science-l4", "user_id": FAATHIR, "origin_url": ORIGIN}, timeout=60)
        assert r.status_code == 200, r.text
        d = r.json()
        assert d["checkout_url"].startswith("https://"), d
        assert "stripe.com" in d["checkout_url"], d["checkout_url"]
        assert d["session_id"]
        TestPayments.session_id = d["session_id"]

    def test_status_returns_pending_record(self, client):
        assert TestPayments.session_id, "no session from previous test"
        r = client.get(f"{BASE}/payments/status/{TestPayments.session_id}", timeout=60)
        assert r.status_code == 200, r.text
        d = r.json()
        assert d["session_id"] == TestPayments.session_id
        assert d["payment_status"] in ("pending", "unpaid", "paid")
        assert d["purpose"] == "course_unlock"
        assert d["course_id"] == "course-data-science-l4"

    def test_status_unknown_session_404(self, client):
        r = client.get(f"{BASE}/payments/status/sess_does_not_exist", timeout=30)
        assert r.status_code == 404

    def test_unlock_free_course_400(self, client):
        r = client.post(f"{BASE}/payments/unlock-course", json={
            "course_id": "course-data-science-l1", "user_id": FAATHIR, "origin_url": ORIGIN}, timeout=30)
        assert r.status_code == 400, f"expected 400 got {r.status_code} {r.text}"

    def test_unlock_unknown_course_404(self, client):
        r = client.post(f"{BASE}/payments/unlock-course", json={
            "course_id": "nope", "user_id": FAATHIR, "origin_url": ORIGIN}, timeout=30)
        assert r.status_code == 404

    def test_donate_non_donation_course_400(self, client):
        r = client.post(f"{BASE}/payments/donate-course", json={
            "course_id": "course-data-science-l1", "user_id": FAATHIR,
            "amount_usd": 5, "origin_url": ORIGIN}, timeout=30)
        assert r.status_code == 400, f"expected 400 got {r.status_code} {r.text}"

    def test_donate_invalid_amount_422(self, client):
        r = client.post(f"{BASE}/payments/donate-course", json={
            "course_id": "course-data-science-l1", "user_id": FAATHIR,
            "amount_usd": 0, "origin_url": ORIGIN}, timeout=30)
        assert r.status_code == 422

    def test_donate_on_donation_enabled_course(self, client, created_course_ids):
        # create a donation-enabled community course then donate
        c = client.post(f"{BASE}/learn/courses", json={
            "creator_id": FAATHIR, "track_id": "ai-engineering", "title": "TEST_ Donate Target",
            "description": "d", "monetization": "donation"}, timeout=30).json()
        created_course_ids.append(c["id"])
        r = client.post(f"{BASE}/payments/donate-course", json={
            "course_id": c["id"], "user_id": FAATHIR, "amount_usd": 7.5, "origin_url": ORIGIN}, timeout=60)
        assert r.status_code == 200, r.text
        d = r.json()
        assert "stripe.com" in d["checkout_url"]
        st = client.get(f"{BASE}/payments/status/{d['session_id']}", timeout=60).json()
        assert st["purpose"] == "donation"
        assert st["amount"] == 7.5

"""
Seed data for Feed posts and Course catalog.
"""

SEED_FEED_POSTS = [
    {
        "id": "post-1",
        "author_id": "user-sarah",
        "author_name": "Sarah Chen",
        "author_avatar": "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?crop=entropy&cs=srgb&fm=jpg&w=240&h=240&fit=crop&q=80",
        "author_role": "Senior Fullstack & AI Systems Builder",
        "content": "Just shipped a new agent orchestration pattern using LangGraph — got sub-100ms decision loops on a 3-agent stack. Anyone else exploring conditional edges for security workflows? 🚀",
        "image_url": "",
        "tags": ["LangGraph", "AI Agents", "Backend"],
        "likes": 24,
        "liked_by": ["user-faathir", "user-alex"],
        "comments_count": 2,
        "comments": [
            {
                "id": "post-comm-1",
                "author_id": "user-faathir",
                "author_name": "Faathir Azukhruf",
                "author_avatar": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?crop=entropy&cs=srgb&fm=jpg&w=240&h=240&fit=crop&q=80",
                "content": "Curious about the memory sharing strategy — do you use vector store or explicit context handoff?",
                "created_at": "2026-02-10T08:20:00Z"
            }
        ],
        "created_at": "2026-02-10T07:00:00Z"
    },
    {
        "id": "post-2",
        "author_id": "user-budi",
        "author_name": "Budi Santoso",
        "author_avatar": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?crop=entropy&cs=srgb&fm=jpg&w=240&h=240&fit=crop&q=80",
        "author_role": "Distributed Systems & Web3 Protocol Developer",
        "content": "Rust mempool listener now handles 12k tx/sec with <8ms detection latency. Open sourced the flash-loan simulator. Feedback welcome!",
        "image_url": "https://images.unsplash.com/photo-1642104704074-907c0698cbd9?crop=entropy&cs=srgb&fm=jpg&w=800&h=400&fit=crop&q=80",
        "tags": ["Rust", "Web3", "Security"],
        "likes": 31,
        "liked_by": ["user-faathir", "user-sarah", "user-rian"],
        "comments_count": 0,
        "comments": [],
        "created_at": "2026-02-09T14:30:00Z"
    },
    {
        "id": "post-3",
        "author_id": "user-maya",
        "author_name": "Maya Putri",
        "author_avatar": "https://images.unsplash.com/photo-1544005313-94ddf0286df2?crop=entropy&cs=srgb&fm=jpg&w=240&h=240&fit=crop&q=80",
        "author_role": "Principal AI UX Designer",
        "content": "Design tip: high-density dashboards need at least 3x the whitespace you think. Users will thank you when they can actually parse info at speed. ✨",
        "image_url": "",
        "tags": ["UX", "Design", "Dashboards"],
        "likes": 18,
        "liked_by": ["user-sarah"],
        "comments_count": 0,
        "comments": [],
        "created_at": "2026-02-09T09:00:00Z"
    },
    {
        "id": "post-4",
        "author_id": "user-rian",
        "author_name": "Rian Pratama",
        "author_avatar": "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?crop=entropy&cs=srgb&fm=jpg&w=240&h=240&fit=crop&q=80",
        "author_role": "Cloud & Application Security Engineer",
        "content": "Found an interesting prompt-injection vector in a popular RAG pipeline. Filed responsible disclosure. If you're building anything with untrusted docs → sanitize before context injection. Always.",
        "image_url": "",
        "tags": ["Security", "Prompt Injection", "LLM"],
        "likes": 41,
        "liked_by": ["user-faathir", "user-sarah", "user-budi", "user-alex"],
        "comments_count": 0,
        "comments": [],
        "created_at": "2026-02-08T16:45:00Z"
    }
]

# Course catalog — categories with 10 levels each; some free, some premium
SEED_COURSES = []

def _make_track(track_id, category, title_prefix, title_prefix_id, description_prefix, description_prefix_id, gradient):
    """Generate 10-level course track for a category."""
    levels = []
    for lvl in range(1, 11):
        is_free = lvl <= 3
        price = 0 if is_free else (5 if lvl <= 6 else 9 if lvl <= 8 else 14)
        levels.append({
            "id": f"course-{track_id}-l{lvl}",
            "track_id": track_id,
            "category": category,
            "level": lvl,
            "title": f"{title_prefix} — Level {lvl}",
            "title_id": f"{title_prefix_id} — Level {lvl}",
            "description": f"{description_prefix} Deep dive on level {lvl} concepts with hands-on lab exercises and a capstone challenge.",
            "description_id": f"{description_prefix_id} Materi mendalam level {lvl} lengkap dengan lab dan tantangan capstone.",
            "duration_minutes": 30 + lvl * 15,
            "xp_reward": 100 * lvl,
            "is_free": is_free,
            "price_usd": price,
            "gradient": gradient,
            "modules": [
                {"id": f"mod-{track_id}-{lvl}-1", "title": f"Intro to Level {lvl}", "duration": 8, "type": "video"},
                {"id": f"mod-{track_id}-{lvl}-2", "title": "Core Concepts & Patterns", "duration": 15, "type": "article"},
                {"id": f"mod-{track_id}-{lvl}-3", "title": "Hands-on Lab", "duration": 20, "type": "lab"},
                {"id": f"mod-{track_id}-{lvl}-4", "title": "Capstone Challenge", "duration": 25, "type": "challenge"},
            ],
            "creator_id": "jarvint-official",
            "creator_name": "Jarvint Academy",
            "creator_avatar": "",
            "monetization": "official",
            "donation_enabled": False,
            "created_at": "2026-01-01T00:00:00Z",
            "enrolled_count": 100 + (11 - lvl) * 40,
        })
    return levels


TRACKS = [
    {
        "track_id": "ai-engineering",
        "category": "AI Engineering",
        "title_prefix": "AI Engineering Path",
        "title_prefix_id": "Jalur AI Engineering",
        "description_prefix": "Master modern AI engineering from foundational models to production agent systems.",
        "description_prefix_id": "Kuasai AI engineering modern dari model fondasi hingga sistem agen produksi.",
        "gradient": "from-blue-600 via-indigo-600 to-cyan-500",
    },
    {
        "track_id": "cybersecurity",
        "category": "Cybersecurity",
        "title_prefix": "Cybersecurity Path",
        "title_prefix_id": "Jalur Cybersecurity",
        "description_prefix": "From offensive security fundamentals to autonomous red teaming with AI agents.",
        "description_prefix_id": "Dari dasar keamanan ofensif hingga red teaming otonom berbasis AI.",
        "gradient": "from-emerald-600 via-teal-600 to-cyan-600",
    },
    {
        "track_id": "web3",
        "category": "Web3",
        "title_prefix": "Web3 Path",
        "title_prefix_id": "Jalur Web3",
        "description_prefix": "Learn Solidity, EVM internals, smart contract security, and decentralized architecture.",
        "description_prefix_id": "Pelajari Solidity, EVM internal, keamanan smart contract, dan arsitektur terdesentralisasi.",
        "gradient": "from-purple-600 via-pink-600 to-indigo-600",
    },
    {
        "track_id": "fullstack",
        "category": "Fullstack",
        "title_prefix": "Fullstack Path",
        "title_prefix_id": "Jalur Fullstack",
        "description_prefix": "Build modern web platforms end-to-end with React, FastAPI, and production-grade patterns.",
        "description_prefix_id": "Bangun platform web modern end-to-end dengan React, FastAPI, dan pola siap produksi.",
        "gradient": "from-amber-600 via-orange-600 to-red-600",
    },
    {
        "track_id": "data-science",
        "category": "Data Science",
        "title_prefix": "Data Science Path",
        "title_prefix_id": "Jalur Data Science",
        "description_prefix": "Master ML fundamentals, MLOps pipelines, and quantitative research methodology.",
        "description_prefix_id": "Kuasai fondasi ML, pipeline MLOps, dan metodologi riset kuantitatif.",
        "gradient": "from-cyan-600 via-blue-600 to-teal-500",
    },
    {
        "track_id": "design",
        "category": "Design",
        "title_prefix": "AI UX Design Path",
        "title_prefix_id": "Jalur AI UX Design",
        "description_prefix": "Design intelligent interfaces for AI-native products, dashboards, and dev tools.",
        "description_prefix_id": "Rancang antarmuka cerdas untuk produk AI-native, dashboard, dan dev tools.",
        "gradient": "from-pink-600 via-fuchsia-600 to-purple-600",
    },
]

for t in TRACKS:
    SEED_COURSES.extend(_make_track(
        t["track_id"], t["category"], t["title_prefix"], t["title_prefix_id"],
        t["description_prefix"], t["description_prefix_id"], t["gradient"]
    ))

import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";
import { v4 as uuidv4 } from 'uuid';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const creator_id = body.creator_id || "user-faathir";
    const track_id = body.track_id;

    if (!track_id) return NextResponse.json({ error: "track_id is required" }, { status: 400 });
    
    const title = (body.title || "").trim();
    const description = (body.description || "").trim();
    if (!title || !description) return NextResponse.json({ error: "Title and description required" }, { status: 400 });

    const client = await clientPromise;
    const db = client.db("jarvint");

    const prog = await db.collection("learn_progress").findOne({ user_id: creator_id }, { projection: { _id: 0 } }) || {};
    const t = (prog.tracks || {})[track_id] || { level: 1 };
    
    if (t.level < 10) {
      return NextResponse.json({ error: `Must reach Level 10 to create a course.` }, { status: 403 });
    }

    const monetization = body.monetization || "free";
    const price = monetization === "paid" ? parseFloat(body.price_usd || 0) : 0;
    if (monetization === "paid" && price <= 0) {
      return NextResponse.json({ error: "Paid courses must have price_usd > 0" }, { status: 400 });
    }

    const user = await db.collection("users").findOne({ id: creator_id }, { projection: { _id: 0 } });
    const course_id = `course-user-${uuidv4().substring(0, 8)}`;

    const existing_count = await db.collection("courses").countDocuments({ track_id, creator_id });
    const community_level = 11 + existing_count;

    const existing = await db.collection("courses").findOne({ track_id }, { projection: { _id: 0 } });

    const course = {
      id: course_id,
      track_id,
      category: existing?.category || track_id,
      level: community_level,
      title: body.title,
      title_id: body.title,
      description: body.description,
      description_id: body.description,
      duration_minutes: parseInt(body.duration_minutes || "60", 10),
      xp_reward: 200,
      is_free: monetization !== "paid",
      price_usd: price,
      gradient: existing?.gradient || "from-blue-600 to-cyan-500",
      modules: body.modules || [
        { id: `mod-${course_id}-1`, title: "Intro", duration: 10, type: "video" },
        { id: `mod-${course_id}-2`, title: "Deep Dive", duration: 20, type: "article" },
        { id: `mod-${course_id}-3`, title: "Hands-on Practice", duration: 30, type: "lab" },
      ],
      creator_id,
      creator_name: user?.name || "Builder",
      creator_avatar: user?.avatar || "",
      monetization,
      donation_enabled: monetization === "donation",
      created_at: new Date().toISOString(),
      enrolled_count: 0,
    };

    await db.collection("courses").insertOne(course);
    
    return NextResponse.json(course);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to create custom course" }, { status: 500 });
  }
}

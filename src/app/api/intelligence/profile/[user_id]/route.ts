import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ user_id: string }> }
) {
  const { user_id } = await params;
  const { searchParams } = new URL(request.url);
  const language = searchParams.get("language") || "id";

  try {
    const client = await clientPromise;
    const db = client.db("jarvint");

    const user = await db.collection("users").findOne({ id: user_id }, { projection: { _id: 0 } });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const cached = await db.collection("profile_intelligence").findOne(
      { user_id, language },
      { projection: { _id: 0 } }
    );
    if (cached) {
      return NextResponse.json(cached);
    }

    // Mock analysis
    const analysis = {
      positioning_statement: language === "id" 
        ? "Posisi Anda kuat di ranah rekayasa backend, namun kurang pada pemahaman produk ujung-ke-ujung."
        : "Your position is strong in backend engineering, but lacks end-to-end product understanding.",
      strengths: ["Architecture", "System Design", "Backend"],
      skill_gaps: ["UI/UX", "Frontend", "Product Management"],
      recommended_next_skills: ["React", "Tailwind CSS", "User Research"],
      overall_alignment_score: 92
    };

    const all_users = await db.collection("users").find({ id: { $ne: user_id } }, { projection: { _id: 0 } }).limit(3).toArray();
    const all_jobs = await db.collection("opportunities").find({}, { projection: { _id: 0 } }).limit(3).toArray();
    const all_communities = await db.collection("communities").find({}, { projection: { _id: 0 } }).limit(3).toArray();
    const all_projects = await db.collection("projects").find({}, { projection: { _id: 0 } }).limit(3).toArray();

    const payload = {
      user_id,
      language,
      ...analysis,
      recommended_projects: all_projects,
      recommended_communities: all_communities,
      recommended_people: all_users,
      recommended_jobs: all_jobs,
    };

    await db.collection("profile_intelligence").updateOne(
      { user_id, language },
      { $set: payload },
      { upsert: true }
    );

    return NextResponse.json(payload);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to fetch profile intelligence" }, { status: 500 });
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ user_id: string }> }
) {
  const { user_id } = await params;
  const { searchParams } = new URL(request.url);
  const language = searchParams.get("language") || "id";

  try {
    const client = await clientPromise;
    const db = client.db("jarvint");

    const user = await db.collection("users").findOne({ id: user_id }, { projection: { _id: 0 } });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Mock analysis re-run
    const analysis = {
      positioning_statement: language === "id" 
        ? "Posisi Anda kuat di ranah rekayasa backend, namun kurang pada pemahaman produk ujung-ke-ujung."
        : "Your position is strong in backend engineering, but lacks end-to-end product understanding.",
      strengths: ["Architecture", "System Design", "Backend"],
      skill_gaps: ["UI/UX", "Frontend", "Product Management"],
      recommended_next_skills: ["React", "Tailwind CSS", "User Research"],
      overall_alignment_score: 94
    };

    const all_users = await db.collection("users").find({ id: { $ne: user_id } }, { projection: { _id: 0 } }).limit(3).toArray();
    const all_jobs = await db.collection("opportunities").find({}, { projection: { _id: 0 } }).limit(3).toArray();
    const all_communities = await db.collection("communities").find({}, { projection: { _id: 0 } }).limit(3).toArray();
    const all_projects = await db.collection("projects").find({}, { projection: { _id: 0 } }).limit(3).toArray();

    const payload = {
      user_id,
      language,
      ...analysis,
      recommended_projects: all_projects,
      recommended_communities: all_communities,
      recommended_people: all_users,
      recommended_jobs: all_jobs,
    };

    await db.collection("profile_intelligence").updateOne(
      { user_id, language },
      { $set: payload },
      { upsert: true }
    );

    return NextResponse.json(payload);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to reanalyze profile intelligence" }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const user_id = searchParams.get("user_id") || "user-faathir";
  const language = searchParams.get("language") || "id";

  try {
    const client = await clientPromise;
    const db = client.db("jarvint");

    let user = await db.collection("users").findOne({ id: user_id }, { projection: { _id: 0 } });
    if (!user) {
      user = await db.collection("users").findOne({ id: "user-faathir" }, { projection: { _id: 0 } });
    }

    const projects_count = await db.collection("projects").countDocuments({});
    const communities_count = (user?.communities || []).length || 4;
    const jobs_count = await db.collection("opportunities").countDocuments({});
    const builders_count = await db.collection("users").countDocuments({ id: { $ne: user_id } });

    const insight_id = (
      "Aktivitas dan keahlian Anda menunjukkan keselarasan sangat kuat dengan AI Security & Autonomous Agents. " +
      "Pertimbangkan untuk meluncurkan satu proyek terbuka yang mendemonstrasikan pengujian celah otomatis dengan agen AI."
    );
    const insight_en = (
      "Your recent building activity strongly aligns with AI Security & Autonomous Agents. " +
      "Consider publishing one public project demonstrating dynamic vulnerability detection with sandboxed AI agents."
    );

    return NextResponse.json({
      user,
      profile_strength: user?.profile_strength || 92,
      career_direction: user?.current_role || "AI Security Engineer",
      skills: (user?.skills || ["AI Agents", "Python", "Cybersecurity", "Backend", "Web3"]).slice(0, 6),
      research_insights_count: 12,
      active_projects_count: projects_count,
      joined_communities_count: communities_count,
      matched_jobs_count: jobs_count,
      potential_collaborators_count: builders_count,
      jarvint_insight: language === "id" ? insight_id : insight_en
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to fetch dashboard summary" }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

function calculateJobMatch(job: any, user: any) {
  const reqSkills = job.skills_required || [];
  const userSkills = user.skills || [];
  
  const matched = reqSkills.filter((s: string) => userSkills.includes(s));
  const missing = reqSkills.filter((s: string) => !userSkills.includes(s));
  
  let score = 50;
  if (matched.length > 0) score += (matched.length / reqSkills.length) * 40;
  
  const reasons = [];
  if (matched.length > 0) reasons.push(`Cocok dengan skill: ${matched.join(", ")}`);
  if (missing.length > 0) reasons.push(`Kurang skill: ${missing.join(", ")}`);
  
  return {
    match_score: Math.min(99, Math.round(score)),
    matched_skills: matched,
    missing_skills: missing,
    reasons
  };
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const user_id = searchParams.get("user_id") || "user-faathir";
  const search = searchParams.get("search");
  const workplace = searchParams.get("workplace");
  const experience = searchParams.get("experience");

  try {
    const client = await clientPromise;
    const db = client.db("jarvint");

    let user = await db.collection("users").findOne({ id: user_id }, { projection: { _id: 0 } });
    if (!user) {
      user = await db.collection("users").findOne({ id: "user-faathir" }, { projection: { _id: 0 } });
    }

    const jobs = await db.collection("opportunities").find(
      { $or: [{ is_active: true }, { is_active: { $exists: false } }] },
      { projection: { _id: 0 } }
    ).limit(100).toArray();

    const matchedJobs = [];
    for (const job of jobs) {
      if (search) {
        const sLower = search.toLowerCase();
        const searchable = `${job.title || ""} ${job.company || ""} ${job.description || ""} ${(job.skills_required || []).join(" ")}`.toLowerCase();
        if (!searchable.includes(sLower)) continue;
      }
      
      if (workplace && workplace !== "All") {
        if ((job.workplace_type || "").toLowerCase() !== workplace.toLowerCase()) continue;
      }
      
      if (experience && experience !== "All") {
        if (!(job.experience_level || "").toLowerCase().includes(experience.toLowerCase())) continue;
      }

      const matchData = user ? calculateJobMatch(job, user) : { match_score: 80, reasons: [] };
      matchedJobs.push({
        ...job,
        match_score: matchData.match_score,
        match_reasons: matchData.reasons,
        matched_skills: (matchData as any).matched_skills || [],
        missing_skills: (matchData as any).missing_skills || []
      });
    }

    matchedJobs.sort((a, b) => b.match_score - a.match_score);
    return NextResponse.json(matchedJobs);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to fetch opportunities" }, { status: 500 });
  }
}

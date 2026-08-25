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

export async function GET(
  request: Request,
  { params }: { params: Promise<{ job_id: string }> }
) {
  const { job_id } = await params;
  const { searchParams } = new URL(request.url);
  const user_id = searchParams.get("user_id") || "user-faathir";

  try {
    const client = await clientPromise;
    const db = client.db("jarvint");

    const job = await db.collection("opportunities").findOne({ id: job_id }, { projection: { _id: 0 } });
    if (!job) {
      return NextResponse.json({ error: "Opportunity not found" }, { status: 404 });
    }

    const user = await db.collection("users").findOne({ id: user_id }, { projection: { _id: 0 } });
    
    const matchData = user ? calculateJobMatch(job, user) : { match_score: 85, reasons: [] };
    
    return NextResponse.json({
      ...job,
      match_score: matchData.match_score,
      match_reasons: matchData.reasons,
      matched_skills: (matchData as any).matched_skills || [],
      missing_skills: (matchData as any).missing_skills || []
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to fetch opportunity detail" }, { status: 500 });
  }
}

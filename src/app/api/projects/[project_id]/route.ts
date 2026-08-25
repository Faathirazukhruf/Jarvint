import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

function calculateMatch(project: any, user: any) {
  const projSkills = project.skills_needed || [];
  const userSkills = user.skills || [];
  
  const matched = userSkills.filter((s: string) => projSkills.includes(s));
  
  let baseScore = 60;
  if (matched.length > 0) baseScore += 10 + (matched.length * 5);
  
  const lookingFor = project.looking_for_roles || [];
  if (lookingFor.includes(user.current_role)) {
    baseScore += 15;
  }
  
  const matchScore = Math.min(99, baseScore);
  return {
    match_score: matchScore,
    matched_skills: matched,
    reason: `Matching profile with ${matched.length} overlap skills.`
  };
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ project_id: string }> }
) {
  const { project_id } = await params;

  try {
    const client = await clientPromise;
    const db = client.db("jarvint");

    const project = await db.collection("projects").findOne({ id: project_id }, { projection: { _id: 0 } });
    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    const allUsers = await db.collection("users").find({ id: { $ne: project.creator_id } }, { projection: { _id: 0 } }).limit(20).toArray();
    const recommended = allUsers.map(u => {
      const match = calculateMatch(project, u);
      return {
        ...u,
        match_score: match.match_score,
        match_reason: match.reason,
        matched_skills: match.matched_skills,
      };
    }).sort((a, b) => b.match_score - a.match_score);

    return NextResponse.json({
      ...project,
      recommended_builders: recommended.slice(0, 4)
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to fetch project" }, { status: 500 });
  }
}

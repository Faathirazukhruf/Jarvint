import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";
import { v4 as uuidv4 } from 'uuid';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");
  const status = searchParams.get("status");
  const search = searchParams.get("search");

  try {
    const client = await clientPromise;
    const db = client.db("jarvint");

    const query: any = {};
    if (category && category !== "All") query.category = category;
    if (status && status !== "All") query.status = status;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { tagline: { $regex: search, $options: "i" } },
        { skills_needed: { $regex: search, $options: "i" } },
      ];
    }

    const projects = await db
      .collection("projects")
      .find(query, { projection: { _id: 0 } })
      .sort({ created_at: -1 })
      .limit(100)
      .toArray();

    return NextResponse.json(projects);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to fetch projects" }, { status: 500 });
  }
}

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

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const creator_id = body.creator_id || "user-faathir";

    const client = await clientPromise;
    const db = client.db("jarvint");

    const user = await db.collection("users").findOne({ id: creator_id }, { projection: { _id: 0 } });
    const project_id = `proj-${uuidv4().substring(0, 8)}`;

    let skills = body.skills_needed || [];
    if (skills.length === 0) {
      const titleLower = (body.title || "").toLowerCase();
      if (titleLower.includes("security") || titleLower.includes("cyber")) {
        skills = ["Python", "AI Agents", "Cybersecurity", "FastAPI", "React"];
      } else if (titleLower.includes("finance") || titleLower.includes("quant")) {
        skills = ["Python", "PyTorch", "NLP", "TypeScript", "FastAPI"];
      } else {
        skills = ["Python", "React", "FastAPI", "Docker"];
      }
    }

    const lookingFor = body.looking_for_roles || ["AI Engineer", "Security Researcher", "Frontend Engineer"];

    const newProj = {
      id: project_id,
      title: body.title || "AI Cyber Defense",
      tagline: body.tagline || "Autonomous vulnerability detection & real-time threat platform",
      description: body.description || "Building next-generation autonomous AI security agent infrastructure.",
      creator_id,
      creator_name: user?.name || "Faathir Azukhruf",
      creator_avatar: user?.avatar || "",
      creator_role: user?.current_role || "AI Security Engineer",
      category: body.category || "AI Security",
      status: body.status || "Building",
      team_current: 1,
      team_max: body.team_max || 4,
      looking_for_roles: lookingFor,
      skills_needed: skills,
      members: [
        {
          user_id: creator_id,
          name: user?.name || "Creator",
          avatar: user?.avatar || "",
          role: user?.current_role || "Lead Architect",
          joined_at: new Date().toISOString(),
        }
      ],
      join_requests: [],
      repo_url: body.repo_url || "https://github.com/jarvint-demo/ai-cyber-defense",
      demo_url: body.demo_url || "",
      created_at: new Date().toISOString(),
    };

    await db.collection("projects").insertOne(newProj);
    const created = await db.collection("projects").findOne({ id: project_id }, { projection: { _id: 0 } });

    // Calculate recommended candidates
    const allUsers = await db.collection("users").find({ id: { $ne: creator_id } }, { projection: { _id: 0 } }).limit(20).toArray();
    const recommended = allUsers.map(u => {
      const match = calculateMatch(newProj, u);
      return {
        ...u,
        match_score: match.match_score,
        match_reason: match.reason,
        matched_skills: match.matched_skills,
      };
    }).sort((a, b) => b.match_score - a.match_score);

    return NextResponse.json({
      ...created,
      recommended_builders: recommended.slice(0, 4)
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to create project" }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

function calculateCompatibility(activeUser: any, targetUser: any, language: string) {
  if (activeUser.id === targetUser.id) return { compatibility_score: 100, reasons: [] };

  let score = 50;
  const reasons = [];

  const aSkills = activeUser.skills || [];
  const tSkills = targetUser.skills || [];
  const overlap = aSkills.filter((s: string) => tSkills.includes(s));

  if (overlap.length > 0) {
    score += overlap.length * 10;
    reasons.push(language === "id" ? `Keahlian yang sama: ${overlap.join(", ")}` : `Shared skills: ${overlap.join(", ")}`);
  } else {
    score += 15;
    reasons.push(language === "id" ? "Keahlian saling melengkapi" : "Complementary skills");
  }

  return {
    compatibility_score: Math.min(99, score),
    reasons
  };
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const current_user_id = searchParams.get("current_user_id");
  const search = searchParams.get("search");
  const skill = searchParams.get("skill");
  const role = searchParams.get("role");
  const language = searchParams.get("language") || "id";

  try {
    const client = await clientPromise;
    const db = client.db("jarvint");

    const users = await db.collection("users").find({}, { projection: { _id: 0 } }).limit(100).toArray();

    let activeUser = users.find(u => u.id === current_user_id);
    if (!activeUser && users.length > 0) activeUser = users[0];

    const results = [];
    for (const u of users) {
      if (search) {
        const sLower = search.toLowerCase();
        const searchable = `${u.name || ""} ${u.headline || ""} ${u.bio || ""} ${u.currently_building || ""} ${(u.skills || []).join(" ")}`.toLowerCase();
        if (!searchable.includes(sLower)) continue;
      }
      
      if (skill) {
        if (!(u.skills || []).some((s: string) => s.toLowerCase().includes(skill.toLowerCase()))) continue;
      }
      
      if (role) {
        const rSearchable = `${u.current_role || ""} ${u.headline || ""}`.toLowerCase();
        if (!rSearchable.includes(role.toLowerCase())) continue;
      }

      const compat = activeUser ? calculateCompatibility(activeUser, u, language) : { compatibility_score: 85, reasons: [] };
      results.push({ ...u, compatibility: compat });
    }

    results.sort((a, b) => b.compatibility.compatibility_score - a.compatibility.compatibility_score);

    return NextResponse.json(results);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to fetch builders" }, { status: 500 });
  }
}

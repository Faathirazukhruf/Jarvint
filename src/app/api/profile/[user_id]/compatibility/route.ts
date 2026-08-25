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

export async function GET(
  request: Request,
  { params }: { params: Promise<{ user_id: string }> }
) {
  const { user_id } = await params;
  const { searchParams } = new URL(request.url);
  const target_id = searchParams.get("target_id");
  const language = searchParams.get("language") || "id";

  if (!target_id) {
    return NextResponse.json({ error: "target_id is required" }, { status: 400 });
  }

  try {
    const client = await clientPromise;
    const db = client.db("jarvint");

    const user_a = await db.collection("users").findOne({ id: user_id }, { projection: { _id: 0 } });
    const user_b = await db.collection("users").findOne({ id: target_id }, { projection: { _id: 0 } });
    
    if (!user_a || !user_b) {
      return NextResponse.json({ error: "One or both users not found" }, { status: 404 });
    }

    const compat = calculateCompatibility(user_a, user_b, language);
    return NextResponse.json(compat);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to calculate compatibility" }, { status: 500 });
  }
}

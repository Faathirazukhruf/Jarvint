import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // In a real app we'd verify the JWT. Here we just take the ID from body or assume demo user.
    const userId = body.user_id || "user-faathir";

    const updatePayload: Record<string, any> = {
      current_role: body.target_role,
      headline: `${body.target_role} · Builder`,
      research_interests: body.interests,
      learning_interests: body.interests,
      currently_building: body.currently_building,
      skills: body.skills,
      availability: body.availability,
      updated_at: new Date().toISOString(),
    };

    if (body.name) updatePayload.name = body.name;
    if (body.bio) updatePayload.bio = body.bio;

    const client = await clientPromise;
    const db = client.db("jarvint");
    await db.collection("users").updateOne(
      { id: userId },
      { $set: updatePayload },
      { upsert: true }
    );

    const updatedUser = await db.collection("users").findOne({ id: userId }, { projection: { _id: 0 } });

    return NextResponse.json({ message: "Onboarding saved", user: updatedUser });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to complete onboarding" }, { status: 500 });
  }
}

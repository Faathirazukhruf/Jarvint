import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get("user_id") || "user-faathir";

  try {
    const client = await clientPromise;
    const db = client.db("jarvint");
    const user = await db.collection("users").findOne({ id: userId }, { projection: { _id: 0 } });

    if (!user) {
      // Return a fallback demo user if not found
      return NextResponse.json({
        id: "user-faathir",
        email: "faathir@jarvint.network",
        name: "Faathir Azukhruf",
        avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?crop=entropy&cs=srgb&fm=jpg&w=240&h=240&fit=crop&q=80",
        headline: "AI Security Researcher",
        bio: "Exploring and building with JARVINT AI.",
        location: "Indonesia",
        current_role: "Security Researcher",
        skills: ["Python", "AI", "Cybersecurity"],
        is_demo_user: true,
      });
    }

    return NextResponse.json(user);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to fetch user" }, { status: 500 });
  }
}

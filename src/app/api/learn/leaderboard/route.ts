import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const limit = parseInt(searchParams.get("limit") || "10", 10);

  try {
    const client = await clientPromise;
    const db = client.db("jarvint");

    const allProg = await db.collection("learn_progress").find({}, { projection: { _id: 0 } }).limit(500).toArray();
    
    const results = [];
    for (const p of allProg) {
      let totalXp = 0;
      let maxLevel = 1;
      
      const tracks = Object.values(p.tracks || {}) as any[];
      tracks.forEach(t => {
        totalXp += t.xp || 0;
        if (t.level > maxLevel) maxLevel = t.level;
      });

      const user = await db.collection("users").findOne({ id: p.user_id }, { projection: { _id: 0 } });
      if (user) {
        results.push({
          user_id: p.user_id,
          name: user.name,
          avatar: user.avatar,
          role: user.current_role,
          total_xp: totalXp,
          max_level: maxLevel,
          tracks_active: tracks.length,
        });
      }
    }

    results.sort((a, b) => b.total_xp - a.total_xp);

    return NextResponse.json(results.slice(0, limit));
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to fetch leaderboard" }, { status: 500 });
  }
}

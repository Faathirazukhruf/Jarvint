import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const user_id = searchParams.get("user_id");

  try {
    const client = await clientPromise;
    const db = client.db("jarvint");

    const tracks = await db.collection("tracks").find({}, { projection: { _id: 0 } }).sort({ order: 1 }).toArray();

    if (user_id) {
      const prog = await db.collection("learn_progress").findOne({ user_id }, { projection: { _id: 0 } });
      const tracksProg = prog?.tracks || {};

      for (const t of tracks) {
        const trackProg = tracksProg[t.id] || { xp: 0, level: 1 };
        t.user_xp = trackProg.xp;
        t.user_level = trackProg.level;
      }
    }

    return NextResponse.json(tracks);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to fetch tracks" }, { status: 500 });
  }
}

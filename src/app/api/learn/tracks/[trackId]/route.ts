import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ trackId: string }> }
) {
  const { trackId } = await params;
  const { searchParams } = new URL(request.url);
  const user_id = searchParams.get("user_id");

  try {
    const client = await clientPromise;
    const db = client.db("jarvint");

    const courses = await db.collection("courses")
      .find({ track_id: trackId }, { projection: { _id: 0 } })
      .sort({ level: 1 })
      .limit(100)
      .toArray();

    if (courses.length === 0) {
      return NextResponse.json({ error: "Track not found" }, { status: 404 });
    }

    const result: any = {
      track_id: trackId,
      category: courses[0].category,
      gradient: courses[0].gradient || "from-blue-600 to-cyan-500",
      courses,
    };

    if (user_id) {
      const prog = await db.collection("learn_progress").findOne({ user_id }, { projection: { _id: 0 } }) || {};
      const t = (prog.tracks || {})[trackId] || { xp: 0, level: 1, completed_courses: [] };
      const completed = t.completed_courses || [];
      const unlocked = prog.unlocked_courses || [];

      result.user_xp = t.xp || 0;
      result.user_level = t.level || 1;

      courses.forEach(c => {
        c.is_completed = completed.includes(c.id);
        c.is_unlocked_by_user = unlocked.includes(c.id);
        
        const prevCompleted = c.level === 1 || courses.some(other => other.level === c.level - 1 && completed.includes(other.id));
        c.is_locked_by_progress = !prevCompleted && !c.is_completed;
        c.requires_purchase = !c.is_free && !unlocked.includes(c.id);
      });

      result.can_create_course = (t.level || 1) >= 10;
    }

    return NextResponse.json(result);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to fetch track details" }, { status: 500 });
  }
}

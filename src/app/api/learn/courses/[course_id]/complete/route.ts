import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

function xpForLevel(targetLevel: number) {
  let sum = 0;
  for (let lvl = 1; lvl < targetLevel; lvl++) {
    sum += 100 * lvl;
  }
  return sum;
}

function userLevelFromXp(xp: number) {
  let level = 1;
  for (let target = 2; target <= 11; target++) {
    if (xp >= xpForLevel(target)) {
      level = target;
    } else {
      break;
    }
  }
  return Math.min(level, 10);
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ course_id: string }> }
) {
  const { course_id } = await params;

  try {
    const body = await request.json();
    const user_id = body.user_id || "user-faathir";

    const client = await clientPromise;
    const db = client.db("jarvint");

    const course = await db.collection("courses").findOne({ id: course_id }, { projection: { _id: 0 } });
    if (!course) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    let prog = await db.collection("learn_progress").findOne({ user_id }, { projection: { _id: 0 } });
    if (!prog) {
      prog = {
        user_id,
        tracks: {},
        unlocked_courses: [],
        created_at: new Date().toISOString(),
      };
      await db.collection("learn_progress").insertOne({ ...prog });
    }

    const tid = course.track_id;
    const tracks = prog.tracks || {};
    const t = tracks[tid] || { xp: 0, level: 1, completed_courses: [] };

    if ((t.completed_courses || []).includes(course.id)) {
      return NextResponse.json({ already_completed: true, progress: prog });
    }

    if (!course.is_free && !(prog.unlocked_courses || []).includes(course.id)) {
      return NextResponse.json({ error: "Course must be unlocked before completion" }, { status: 403 });
    }

    t.completed_courses = [...(t.completed_courses || []), course.id];
    t.xp = (t.xp || 0) + (course.xp_reward || 100);
    t.level = userLevelFromXp(t.xp);
    tracks[tid] = t;

    await db.collection("learn_progress").updateOne(
      { user_id },
      { 
        $set: { 
          tracks: tracks,
          updated_at: new Date().toISOString()
        } 
      },
      { upsert: true }
    );

    const updated = await db.collection("learn_progress").findOne({ user_id }, { projection: { _id: 0 } });

    return NextResponse.json({ progress: updated, gained_xp: course.xp_reward || 100, new_level: t.level });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to complete course" }, { status: 500 });
  }
}

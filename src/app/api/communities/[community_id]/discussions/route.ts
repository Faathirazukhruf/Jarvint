import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";
import { v4 as uuidv4 } from 'uuid';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ community_id: string }> }
) {
  const { community_id } = await params;

  try {
    const body = await request.json();
    const user_id = body.author_id || "user-faathir";

    const client = await clientPromise;
    const db = client.db("jarvint");

    const user = await db.collection("users").findOne({ id: user_id }, { projection: { _id: 0 } });
    const community = await db.collection("communities").findOne({ id: community_id }, { projection: { _id: 0 } });
    
    if (!community) {
      return NextResponse.json({ error: "Community not found" }, { status: 404 });
    }

    const title = body.title || "Technical Question";
    const content = body.content || "";

    const disc_id = `disc-${uuidv4().substring(0, 8)}`;
    const disc_obj = {
      id: disc_id,
      community_id,
      author_id: user_id,
      author_name: user?.name || "Builder",
      author_avatar: user?.avatar || "",
      author_role: user?.current_role || "Engineer",
      title,
      content,
      tags: body.tags || ["AI", "Architecture"],
      upvotes: 1,
      upvoted_by: [user_id],
      comments_count: 0,
      comments: [],
      is_ai_answered: false,
      ai_answer: null,
      created_at: new Date().toISOString()
    };

    await db.collection("discussions").insertOne(disc_obj);
    const saved = await db.collection("discussions").findOne({ id: disc_id }, { projection: { _id: 0 } });
    
    return NextResponse.json(saved);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to create discussion" }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";
import { v4 as uuidv4 } from 'uuid';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ discussion_id: string }> }
) {
  const { discussion_id } = await params;

  try {
    const body = await request.json();
    const user_id = body.author_id || "user-faathir";

    const client = await clientPromise;
    const db = client.db("jarvint");

    const user = await db.collection("users").findOne({ id: user_id }, { projection: { _id: 0 } });
    const existing = await db.collection("discussions").findOne({ id: discussion_id }, { projection: { _id: 0 } });
    
    if (!existing) {
      return NextResponse.json({ error: "Discussion not found" }, { status: 404 });
    }

    const comment = {
      id: `comm-c-${uuidv4().substring(0, 6)}`,
      author_id: user_id,
      author_name: user?.name || "Builder",
      author_avatar: user?.avatar || "",
      author_role: user?.current_role || "Engineer",
      content: body.content || "",
      created_at: new Date().toISOString(),
      upvotes: 0,
      upvoted_by: []
    };

    await db.collection("discussions").updateOne(
      { id: discussion_id },
      { 
        $push: { comments: comment },
        $inc: { comments_count: 1 }
      } as any
    );

    const updated = await db.collection("discussions").findOne({ id: discussion_id }, { projection: { _id: 0 } });
    return NextResponse.json(updated);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to add comment" }, { status: 500 });
  }
}

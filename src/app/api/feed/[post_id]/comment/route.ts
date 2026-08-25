import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";
import { v4 as uuidv4 } from 'uuid';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ post_id: string }> }
) {
  const { post_id } = await params;

  try {
    const body = await request.json();
    const user_id = body.author_id || "user-faathir";
    const content = (body.content || "").trim();

    if (!content) {
      return NextResponse.json({ error: "Comment content is required" }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db("jarvint");

    const user = await db.collection("users").findOne({ id: user_id }, { projection: { _id: 0 } });
    const post = await db.collection("feed_posts").findOne({ id: post_id }, { projection: { _id: 0 } });
    
    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    const comment = {
      id: `cmnt-${uuidv4().substring(0, 6)}`,
      author_id: user_id,
      author_name: user?.name || "Builder",
      author_avatar: user?.avatar || "",
      content,
      created_at: new Date().toISOString(),
    };

    await db.collection("feed_posts").updateOne(
      { id: post_id },
      { 
        $push: { comments: comment },
        $inc: { comments_count: 1 }
      } as any
    );

    const updated = await db.collection("feed_posts").findOne({ id: post_id }, { projection: { _id: 0 } });
    
    return NextResponse.json(updated);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to add comment" }, { status: 500 });
  }
}

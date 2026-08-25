import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ post_id: string }> }
) {
  const { post_id } = await params;

  try {
    const body = await request.json();
    const user_id = body.user_id || "user-faathir";

    const client = await clientPromise;
    const db = client.db("jarvint");

    const post = await db.collection("feed_posts").findOne({ id: post_id }, { projection: { _id: 0 } });
    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    const liked_by = post.liked_by || [];
    let delta = 0;
    
    if (liked_by.includes(user_id)) {
      const idx = liked_by.indexOf(user_id);
      liked_by.splice(idx, 1);
      delta = -1;
    } else {
      liked_by.push(user_id);
      delta = 1;
    }

    await db.collection("feed_posts").updateOne(
      { id: post_id },
      { 
        $set: { liked_by: liked_by },
        $inc: { likes: delta }
      } as any
    );

    const updated = await db.collection("feed_posts").findOne({ id: post_id }, { projection: { _id: 0 } });
    if (updated) {
      updated.is_liked = liked_by.includes(user_id);
    }
    
    return NextResponse.json(updated);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to toggle like" }, { status: 500 });
  }
}

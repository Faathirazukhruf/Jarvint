import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ post_id: string }> }
) {
  const { post_id } = await params;
  const { searchParams } = new URL(request.url);
  const user_id = searchParams.get("user_id");

  if (!user_id) {
    return NextResponse.json({ error: "user_id is required" }, { status: 400 });
  }

  try {
    const client = await clientPromise;
    const db = client.db("jarvint");

    const post = await db.collection("feed_posts").findOne({ id: post_id }, { projection: { _id: 0 } });
    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    if (post.author_id !== user_id) {
      return NextResponse.json({ error: "Only author can delete" }, { status: 403 });
    }

    await db.collection("feed_posts").deleteOne({ id: post_id });
    
    return NextResponse.json({ message: "deleted" });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to delete post" }, { status: 500 });
  }
}

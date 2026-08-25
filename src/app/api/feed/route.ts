import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";
import { v4 as uuidv4 } from 'uuid';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const user_id = searchParams.get("user_id");
  const limit = parseInt(searchParams.get("limit") || "30", 10);

  try {
    const client = await clientPromise;
    const db = client.db("jarvint");

    const posts = await db
      .collection("feed_posts")
      .find({}, { projection: { _id: 0 } })
      .sort({ created_at: -1 })
      .limit(limit)
      .toArray();

    if (user_id) {
      posts.forEach(p => {
        p.is_liked = (p.liked_by || []).includes(user_id);
      });
    }

    return NextResponse.json(posts);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to fetch feed" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const author_id = body.author_id || "user-faathir";

    const client = await clientPromise;
    const db = client.db("jarvint");

    const user = await db.collection("users").findOne({ id: author_id }, { projection: { _id: 0 } });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const content = (body.content || "").trim();
    if (!content) {
      return NextResponse.json({ error: "Post content is required" }, { status: 400 });
    }

    const post_id = `post-${uuidv4().substring(0, 8)}`;
    
    let tags_input = body.tags || [];
    if (typeof tags_input === "string") {
      tags_input = tags_input.split(",").map(t => t.trim()).filter(Boolean);
    }

    const post = {
      id: post_id,
      author_id,
      author_name: user.name || "Builder",
      author_avatar: user.avatar || "",
      author_role: user.current_role || "Engineer",
      content,
      image_url: body.image_url || "",
      tags: tags_input,
      likes: 0,
      liked_by: [],
      comments_count: 0,
      comments: [],
      created_at: new Date().toISOString(),
    };

    await db.collection("feed_posts").insertOne(post);

    return NextResponse.json(post);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to create post" }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ discussion_id: string }> }
) {
  const { discussion_id } = await params;

  try {
    const body = await request.json();
    const user_id = body.user_id || "user-faathir";

    const client = await clientPromise;
    const db = client.db("jarvint");

    const disc = await db.collection("discussions").findOne({ id: discussion_id }, { projection: { _id: 0 } });
    
    if (!disc) {
      return NextResponse.json({ error: "Discussion not found" }, { status: 404 });
    }

    const upvoted = disc.upvoted_by || [];
    let delta = 0;
    
    if (upvoted.includes(user_id)) {
      const idx = upvoted.indexOf(user_id);
      upvoted.splice(idx, 1);
      delta = -1;
    } else {
      upvoted.push(user_id);
      delta = 1;
    }

    await db.collection("discussions").updateOne(
      { id: discussion_id },
      { 
        $set: { upvoted_by: upvoted },
        $inc: { upvotes: delta }
      } as any
    );

    const updated = await db.collection("discussions").findOne({ id: discussion_id }, { projection: { _id: 0 } });
    return NextResponse.json(updated);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to upvote discussion" }, { status: 500 });
  }
}

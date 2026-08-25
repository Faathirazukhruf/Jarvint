import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ community_id: string }> }
) {
  const { community_id } = await params;

  try {
    const body = await request.json();
    const user_id = body.user_id || "user-faathir";

    const client = await clientPromise;
    const db = client.db("jarvint");

    const community = await db.collection("communities").findOne({ id: community_id }, { projection: { _id: 0 } });
    
    if (!community) {
      return NextResponse.json({ error: "Community not found" }, { status: 404 });
    }

    const members = community.members || [];
    let countDelta = 0;
    
    if (members.includes(user_id)) {
      const idx = members.indexOf(user_id);
      members.splice(idx, 1);
      countDelta = -1;
    } else {
      members.push(user_id);
      countDelta = 1;
    }

    await db.collection("communities").updateOne(
      { id: community_id },
      { 
        $set: { members: members },
        $inc: { member_count: countDelta }
      } as any
    );

    // Update user's communities
    const user = await db.collection("users").findOne({ id: user_id }, { projection: { _id: 0 } });
    if (user) {
      const uComms = user.communities || [];
      if (members.includes(user_id) && !uComms.includes(community_id)) {
        uComms.push(community_id);
        await db.collection("users").updateOne({ id: user_id }, { $set: { communities: uComms } });
      } else if (!members.includes(user_id) && uComms.includes(community_id)) {
        const cIdx = uComms.indexOf(community_id);
        uComms.splice(cIdx, 1);
        await db.collection("users").updateOne({ id: user_id }, { $set: { communities: uComms } });
      }
    }

    return NextResponse.json({ message: "Join toggled", members, is_member: members.includes(user_id) });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to toggle join" }, { status: 500 });
  }
}

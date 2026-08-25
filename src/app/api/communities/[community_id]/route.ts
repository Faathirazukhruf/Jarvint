import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ community_id: string }> }
) {
  const { community_id } = await params;

  try {
    const client = await clientPromise;
    const db = client.db("jarvint");

    const community = await db.collection("communities").findOne(
      { $or: [{ id: community_id }, { slug: community_id }] },
      { projection: { _id: 0 } }
    );

    if (!community) {
      return NextResponse.json({ error: "Community not found" }, { status: 404 });
    }

    const discussions = await db
      .collection("discussions")
      .find({ community_id: community.id }, { projection: { _id: 0 } })
      .sort({ created_at: -1 })
      .limit(50)
      .toArray();

    return NextResponse.json({
      ...community,
      discussions
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to fetch community detail" }, { status: 500 });
  }
}

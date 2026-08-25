import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ user_id: string }> }
) {
  const { user_id } = await params;

  try {
    const client = await clientPromise;
    const db = client.db("jarvint");

    const user = await db.collection("users").findOne({ id: user_id }, { projection: { _id: 0 } });
    if (!user) {
      return NextResponse.json({ error: "User profile not found" }, { status: 404 });
    }

    return NextResponse.json(user);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to fetch user profile" }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ user_id: string }> }
) {
  const { user_id } = await params;

  try {
    const body = await request.json();
    const client = await clientPromise;
    const db = client.db("jarvint");

    const updateDict = { ...body, updated_at: new Date().toISOString() };
    
    // Remove _id if it's there
    delete updateDict._id;

    const res = await db.collection("users").updateOne({ id: user_id }, { $set: updateDict });
    if (res.matchedCount === 0) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const updated = await db.collection("users").findOne({ id: user_id }, { projection: { _id: 0 } });
    return NextResponse.json(updated);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to update user profile" }, { status: 500 });
  }
}

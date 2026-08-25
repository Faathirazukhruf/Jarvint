import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db("jarvint");
    const users = await db.collection("users").find({}, { projection: { _id: 0 } }).limit(5).toArray();
    return NextResponse.json({ users });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to fetch demo users" }, { status: 500 });
  }
}

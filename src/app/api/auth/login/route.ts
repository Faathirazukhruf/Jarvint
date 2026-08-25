import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email } = body;

    const client = await clientPromise;
    const db = client.db("jarvint");
    let user = await db.collection("users").findOne({ email }, { projection: { _id: 0 } });

    if (!user) {
      // Fallback for smooth demo
      user = await db.collection("users").findOne({ id: "user-faathir" }, { projection: { _id: 0 } });
    }

    return NextResponse.json({ token: "demo-jwt-token-jarvint", user });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to login" }, { status: 500 });
  }
}

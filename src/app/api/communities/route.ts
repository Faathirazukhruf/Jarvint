import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");

  try {
    const client = await clientPromise;
    const db = client.db("jarvint");

    const query: any = {};
    if (category && category !== "All") query.category = category;

    const communities = await db
      .collection("communities")
      .find(query, { projection: { _id: 0 } })
      .toArray();

    return NextResponse.json(communities);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to fetch communities" }, { status: 500 });
  }
}

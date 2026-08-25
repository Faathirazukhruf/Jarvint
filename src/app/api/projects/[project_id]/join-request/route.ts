import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";
import { v4 as uuidv4 } from 'uuid';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ project_id: string }> }
) {
  const { project_id } = await params;

  try {
    const body = await request.json();
    const user_id = body.user_id || "user-faathir";
    
    const client = await clientPromise;
    const db = client.db("jarvint");

    const user = await db.collection("users").findOne({ id: user_id }, { projection: { _id: 0 } });
    const project = await db.collection("projects").findOne({ id: project_id }, { projection: { _id: 0 } });

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    const req_id = `req-${uuidv4().substring(0, 6)}`;
    const joinReq = {
      id: req_id,
      user_id,
      name: user?.name || "Builder",
      avatar: user?.avatar || "",
      role: user?.current_role || "Engineer",
      pitch_message: body.pitch_message || "I would love to contribute to this project and build together!",
      status: "pending",
      created_at: new Date().toISOString()
    };

    await db.collection("projects").updateOne(
      { id: project_id },
      { $push: { join_requests: joinReq } } as any
    );

    const updated = await db.collection("projects").findOne({ id: project_id }, { projection: { _id: 0 } });
    return NextResponse.json({ message: "Join request submitted", project: updated });

  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to request to join project" }, { status: 500 });
  }
}

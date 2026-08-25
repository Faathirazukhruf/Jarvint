import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ project_id: string, request_id: string }> }
) {
  const { project_id, request_id } = await params;

  try {
    const body = await request.json();
    const action = body.action || "accept";

    const client = await clientPromise;
    const db = client.db("jarvint");

    const project = await db.collection("projects").findOne({ id: project_id }, { projection: { _id: 0 } });
    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    const join_requests = project.join_requests || [];
    const targetReq = join_requests.find((r: any) => r.id === request_id);
    if (!targetReq) {
      return NextResponse.json({ error: "Request not found" }, { status: 404 });
    }

    targetReq.status = action === "accept" ? "accepted" : "rejected";

    if (action === "accept") {
      const newMember = {
        user_id: targetReq.user_id,
        name: targetReq.name,
        avatar: targetReq.avatar,
        role: targetReq.role,
        joined_at: new Date().toISOString()
      };
      
      await db.collection("projects").updateOne(
        { id: project_id },
        { 
          $set: { join_requests: join_requests },
          $push: { members: newMember },
          $inc: { team_current: 1 }
        } as any
      );
    } else {
      await db.collection("projects").updateOne(
        { id: project_id },
        { $set: { join_requests: join_requests } }
      );
    }

    const updated = await db.collection("projects").findOne({ id: project_id }, { projection: { _id: 0 } });
    return NextResponse.json({ message: `Request ${action}ed`, project: updated });

  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to action join request" }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ session_id: string }> }
) {
  const { session_id } = await params;

  try {
    const client = await clientPromise;
    const db = client.db("jarvint");

    const record = await db.collection("payment_transactions").findOne({ session_id }, { projection: { _id: 0 } });
    if (!record) {
      return NextResponse.json({ error: "Transaction not found" }, { status: 404 });
    }

    // Since we mocked Stripe and redirected immediately, we will mark it as paid on the first status check
    if (record.payment_status !== "paid") {
      await db.collection("payment_transactions").updateOne(
        { session_id },
        { 
          $set: { 
            status: "completed", 
            payment_status: "paid", 
            updated_at: new Date().toISOString() 
          } 
        }
      );

      // Apply the transaction effects
      if (record.purpose === "course_unlock") {
        await db.collection("learn_progress").updateOne(
          { user_id: record.user_id },
          { 
            $addToSet: { unlocked_courses: record.course_id }, 
            $set: { updated_at: new Date().toISOString() } 
          } as any,
          { upsert: true }
        );
      } else if (record.purpose === "donation") {
        await db.collection("courses").updateOne(
          { id: record.course_id },
          { $inc: { total_donations_usd: parseFloat(record.amount) } } as any
        );
      }
      
      record.status = "completed";
      record.payment_status = "paid";
    }

    return NextResponse.json({
      session_id: record.session_id,
      status: record.status,
      payment_status: record.payment_status,
      purpose: record.purpose,
      course_id: record.course_id,
      amount: record.amount,
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to fetch status" }, { status: 500 });
  }
}

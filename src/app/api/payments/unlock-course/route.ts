import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";
import { v4 as uuidv4 } from 'uuid';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { course_id, user_id, origin_url } = body;

    const client = await clientPromise;
    const db = client.db("jarvint");

    const course = await db.collection("courses").findOne({ id: course_id }, { projection: { _id: 0 } });
    if (!course) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }
    if (course.is_free) {
      return NextResponse.json({ error: "This course is free" }, { status: 400 });
    }

    const amount = parseFloat(course.price_usd || 0);
    if (amount <= 0) {
      return NextResponse.json({ error: "Course has no valid price" }, { status: 400 });
    }

    const session_id = `cs_test_${uuidv4().replace(/-/g, '')}`;

    await db.collection("payment_transactions").insertOne({
      session_id,
      user_id,
      purpose: "course_unlock",
      course_id,
      amount,
      currency: "usd",
      status: "initiated",
      payment_status: "pending",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });

    // Mocking Stripe: just redirect directly to success url for demo
    const success_url = `/payment/success?session_id=${session_id}`;
    
    return NextResponse.json({ checkout_url: success_url, session_id });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to create checkout session" }, { status: 500 });
  }
}

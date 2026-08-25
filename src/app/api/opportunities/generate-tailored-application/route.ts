import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { job_id, user_id, custom_notes, language } = body;

    const client = await clientPromise;
    const db = client.db("jarvint");

    const job = await db.collection("opportunities").findOne({ id: job_id }, { projection: { _id: 0 } });
    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    let user = await db.collection("users").findOne({ id: user_id }, { projection: { _id: 0 } });
    if (!user) {
      user = await db.collection("users").findOne({ id: "user-faathir" }, { projection: { _id: 0 } });
    }

    const isId = language === "id";
    const tailored = {
      cover_letter: isId 
        ? `Yth. Tim Perekrutan ${job.company},\n\nSaya tertarik dengan posisi ${job.title}. Pengalaman saya sangat sesuai dengan apa yang Anda cari.`
        : `Dear ${job.company} Hiring Team,\n\nI am writing to express my interest in the ${job.title} role. My background aligns well with your requirements.`,
      resume_tweaks: [
        isId ? `Soroti pengalaman Anda dengan ${job.skills_required?.[0] || 'teknologi inti'}.` : `Highlight your experience with ${job.skills_required?.[0] || 'core technologies'}.`,
        isId ? `Sesuaikan headline profil agar cocok dengan ${job.title}.` : `Align your profile headline to match ${job.title}.`
      ],
      interview_prep: [
        isId ? `Bersiaplah untuk ditanya tentang pengalaman Anda di bidang ${job.company_type || 'industri ini'}.` : `Prepare to be asked about your experience in ${job.company_type || 'this industry'}.`,
        isId ? `Bagaimana Anda akan menyelesaikan tantangan ini: ${job.description?.substring(0, 50)}...?` : `How would you solve this challenge: ${job.description?.substring(0, 50)}...?`
      ]
    };

    return NextResponse.json({
      job_id,
      job_title: job.title,
      company: job.company,
      user_name: user?.name,
      application: tailored
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to generate tailored application" }, { status: 500 });
  }
}

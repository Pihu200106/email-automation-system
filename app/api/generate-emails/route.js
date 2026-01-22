import { NextResponse } from "next/server";
import db from "@/lib/db";
import { analyzeResume } from "../../../lib/resumeAnalyzer";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

/* --------- Extract text from uploaded resume --------- */
async function extractResumeText(file) {
  if (!file) return "";
  const buffer = Buffer.from(await file.arrayBuffer());
  return buffer.toString("utf-8");
}

export async function POST(req) {
  try {
    /* ---------- AUTH SESSION ---------- */
    const session = await getServerSession(authOptions);

    if (!session?.user?.name) {
      return NextResponse.json(
        { error: "User not authenticated" },
        { status: 401 }
      );
    }

    // ✅ THIS IS THE CORRECT NAME
    const senderName = session.user.name;

    const formData = await req.formData();

    const resumeFile = formData.get("resume");
    const jobRole = formData.get("jobRole");
    const tone = formData.get("tone") || "formal";
    const count = Number(formData.get("count")) || 2;
    const companySize = formData.get("companySize");

    if (!resumeFile || !jobRole || !companySize) {
      return NextResponse.json(
        { error: "resume, jobRole and companySize are required" },
        { status: 400 }
      );
    }

    /* ---------- RESUME → TEXT ---------- */
    const resumeText = await extractResumeText(resumeFile);

    /* ---------- ANALYZE RESUME ---------- */
    const { skills, experience } = analyzeResume(resumeText);

    /* ---------- MAP COMPANY SIZE ---------- */
    let min = 0;
    let max = 0;

    switch (companySize) {
      case "startup":
        min = 1;
        max = 50;
        break;
      case "small":
        min = 51;
        max = 200;
        break;
      case "medium":
        min = 201;
        max = 1000;
        break;
      case "large":
        min = 1000;
        max = 100000;
        break;
      default:
        return NextResponse.json(
          { error: "Invalid company size" },
          { status: 400 }
        );
    }

    /* ---------- FETCH HR EMAILS ---------- */
    const [rows] = await db.query(
      `
      SELECT company_name, hr_email
      FROM companies
      WHERE hr_email IS NOT NULL
        AND min_size <= ?
        AND max_size >= ?
      LIMIT ?
      `,
      [max, min, count]
    );

    if (!rows.length) {
      return NextResponse.json(
        { error: "No companies found" },
        { status: 404 }
      );
    }

    const isTestMode = process.env.TEST_MODE === "true";

    /* ---------- GENERATE EMAILS ---------- */
    const emails = rows.map((row) => ({
      company: row.company_name,
      hrEmail: isTestMode
        ? process.env.TEST_EMAIL
        : row.hr_email,
      subject: `Application for ${jobRole} position at ${row.company_name}`,
      body: generateEmailBody({
        name: senderName, // ✅ REGISTERED GOOGLE NAME
        jobRole,
        company: row.company_name,
        skills,
        experience,
        tone,
      }),
    }));

    return NextResponse.json({ emails });
  } catch (error) {
    console.error("Generate emails error:", error);
    return NextResponse.json(
      { error: "Failed to generate emails" },
      { status: 500 }
    );
  }
}

/* =====================================================
   PERFECT, REAL COLD EMAIL
===================================================== */
function generateEmailBody({
  name,
  jobRole,
  company,
  skills,
  experience,
  tone,
}) {
  const roleLine =
    experience.length > 0
      ? `I have prior experience as a ${experience[0]}.`
      : "";

  const skillsLine =
    skills.length > 0
      ? `I have hands-on exposure to ${skills.join(", ")}.`
      : "";

  /* ---------- FORMAL (DEFAULT & BEST) ---------- */
  if (tone === "formal") {
    return `Dear Hiring Manager,

I hope you are doing well. I am writing to express my interest in the ${jobRole} position at ${company}.

${roleLine}
${skillsLine}

I am keen to apply my learning in a professional environment and contribute meaningfully to the team while continuing to grow.

Please find my resume attached for your review. I would appreciate the opportunity to be considered if my profile aligns with your requirements.

Thank you for your time and consideration.

Sincerely,  
${name}`;
  }

  /* ---------- FRIENDLY ---------- */
  if (tone === "friendly") {
    return `Hello Hiring Team at ${company},

I hope you’re doing well. I wanted to reach out regarding the ${jobRole} role.

${roleLine}
${skillsLine}

I’m motivated to learn, contribute, and grow in a professional environment. I’ve attached my resume for reference and would be happy to connect.

Best regards,  
${name}`;
  }

  /* ---------- CONFIDENT ---------- */
  return `Dear Hiring Manager,

I am applying for the ${jobRole} position at ${company}.

${roleLine}
${skillsLine}

I am confident in my ability to contribute responsibly while continuing to develop professionally.

My resume is attached for your review.

Kind regards,  
${name}`;
}

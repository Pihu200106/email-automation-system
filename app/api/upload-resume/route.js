import { NextResponse } from "next/server";
import { extractText } from "unpdf";
import { normalizeResume } from "@/lib/normalizeResume";

export const runtime = "nodejs";

export async function POST(req) {
  try {
    const formData = await req.formData();
    const file = formData.get("resume");

    if (!file) {
      return NextResponse.json(
        { success: false, error: "No resume uploaded" },
        { status: 400 }
      );
    }

    // PDF → ArrayBuffer
    const arrayBuffer = await file.arrayBuffer();

    // Extract raw text
    const { text } = await extractText(new Uint8Array(arrayBuffer));
    const rawResumeText = Array.isArray(text) ? text.join("\n") : text;

    // Normalize resume (ATS-grade)
    const resumeText = normalizeResume(rawResumeText);

    return NextResponse.json({
      success: true,
      resumeText, // ✅ USE THIS EVERYWHERE (AI, preview, emails)
    });
  } catch (error) {
    console.error("Resume parsing failed:", error);
    return NextResponse.json(
      { success: false, error: "Failed to parse resume PDF" },
      { status: 500 }
    );
  }
}

import { google } from "googleapis";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";

export async function POST(req) {
  try {
    // 🔐 Get user session
    const session = await getServerSession(authOptions);

    if (!session || !session.accessToken) {
      return new Response("Unauthorized", { status: 401 });
    }

    // ✅ READ AS FORMDATA (NOT JSON)
    const formData = await req.formData();

    const emailsRaw = formData.get("emails");
    const resumeFile = formData.get("resume");

    if (!emailsRaw || !resumeFile) {
      return new Response("Missing emails or resume", { status: 400 });
    }

    // ✅ SAFE JSON PARSE
    let emails;
    try {
      emails = JSON.parse(emailsRaw);
    } catch {
      return new Response("Invalid emails JSON", { status: 400 });
    }

    // 🔹 Convert resume to buffer
    const arrayBuffer = await resumeFile.arrayBuffer();
    const resumeBuffer = Buffer.from(arrayBuffer);

    // 🔐 Gmail OAuth
    const auth = new google.auth.OAuth2();
    auth.setCredentials({
      access_token: session.accessToken,
    });

    const gmail = google.gmail({ version: "v1", auth });

    const isTestMode = process.env.TEST_MODE === "true";

    for (const email of emails) {
      const to = isTestMode
        ? process.env.TEST_EMAIL
        : email.hrEmail;

      const rawMessage = createRawEmail({
        to,
        subject: email.subject,
        body: email.body,
        resumeBuffer,
        resumeName: resumeFile.name || "Resume.pdf",
      });

      await gmail.users.messages.send({
        userId: "me",
        requestBody: { raw: rawMessage },
      });

      // ⏱ rate limit
      await new Promise((r) => setTimeout(r, 3000));
    }

    return new Response(
      JSON.stringify({ success: true }),
      { status: 200 }
    );
  } catch (error) {
    console.error("Gmail send error:", error);
    return new Response("Failed to send emails", { status: 500 });
  }
}

/* =========================
   MIME EMAIL BUILDER
========================= */
function createRawEmail({ to, subject, body, resumeBuffer, resumeName }) {
  const boundary = "----=_NextPart_000_001";

  const message = [
    `To: ${to}`,
    `Subject: ${subject}`,
    "MIME-Version: 1.0",
    `Content-Type: multipart/mixed; boundary="${boundary}"`,
    "",
    `--${boundary}`,
    "Content-Type: text/plain; charset=UTF-8",
    "",
    body,
    "",
    `--${boundary}`,
    "Content-Type: application/pdf",
    "Content-Transfer-Encoding: base64",
    `Content-Disposition: attachment; filename="${resumeName}"`,
    "",
    resumeBuffer.toString("base64"),
    "",
    `--${boundary}--`,
  ].join("\n");

  return Buffer.from(message)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

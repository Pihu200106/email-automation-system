"use client";

export default function EmailPreview({ emails, setEmails, resumeFile }) {
  console.log("📧 EmailPreview rendered. Emails:", emails);

  function updateEmail(index, field, value) {
    const updated = [...emails];
    updated[index][field] = value;
    setEmails(updated);
  }

  async function sendEmails() {
  if (!resumeFile) {
    alert("Resume missing");
    return;
  }

  const formData = new FormData();
  formData.append("resume", resumeFile);
  formData.append("emails", JSON.stringify(emails));

  const res = await fetch("/api/send-emails", {
    method: "POST",
    body: formData,
  });

  if (res.ok) {
    alert("Emails sent successfully!");
  } else {
    alert("Failed to send emails");
  }
}


  // 🔴 IMPORTANT: EMPTY STATE
  if (!emails || emails.length === 0) {
    return (
      <div className="border rounded p-4 text-center text-gray-500">
        No emails generated yet. Click <b>Generate Emails</b>.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="font-semibold text-lg">Email Preview</h2>

      {emails.map((email, index) => (
        <div
          key={index}
          className="border rounded p-4 space-y-2 bg-gray-50"
        >
          <p className="font-semibold">
            {email.company} — <span className="text-sm text-gray-600">{email.hrEmail}</span>
          </p>

          <input
            className="w-full border p-2 rounded"
            value={email.subject}
            onChange={(e) =>
              updateEmail(index, "subject", e.target.value)
            }
          />

          <textarea
            rows={8}
            className="w-full border p-2 rounded"
            value={email.body}
            onChange={(e) =>
              updateEmail(index, "body", e.target.value)
            }
          />
        </div>
      ))}

      <button
        onClick={sendEmails}
        className="bg-green-600 text-white px-4 py-2 rounded w-full"
      >
        Send Emails via Gmail
      </button>
    </div>
  );
}

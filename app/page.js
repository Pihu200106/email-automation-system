"use client";

import { useState } from "react";
import ResumeUpload from "./components/ResumeUpload";
import EmailForm from "./components/EmailForm";
import EmailPreview from "./components/EmailPreview";
import UserInfo from "./components/UserInfo";

export default function HomePage() {
  const [resumeFile, setResumeFile] = useState(null);
  const [jobRole, setJobRole] = useState("");
  const [tone, setTone] = useState("formal");
  const [companySize, setCompanySize] = useState(""); // ✅ NEW
  const [count, setCount] = useState(2);
  const [emails, setEmails] = useState([]);
  const [loading, setLoading] = useState(false);

  async function generateEmails() {
    if (!jobRole || !companySize) {
      alert("Please enter job role and select company size");
      return;
    }

    setLoading(true);

    const formData = new FormData();
    formData.append("resume", resumeFile || "dummy");
    formData.append("jobRole", jobRole);
    formData.append("tone", tone);
    formData.append("companySize", companySize); // ✅ SEND TO API
    formData.append("count", count);

    try {
      const res = await fetch("/api/generate-emails", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      console.log("Generated emails:", data);

      setEmails(data.emails || []);
    } catch (err) {
      console.error("Generate emails failed", err);
      alert("Failed to generate emails");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="max-w-3xl mx-auto p-6 space-y-6">
      <h1 className="text-3xl font-bold text-center">
        Cold Email Automation
      </h1>

      {/* 🔐 LOGIN / LOGOUT */}
      <UserInfo />

      {/* 📄 RESUME UPLOAD */}
      <ResumeUpload onResumeSelect={setResumeFile} />

      {/* ✉️ EMAIL SETTINGS */}
      <EmailForm
        jobRole={jobRole}
        setJobRole={setJobRole}
        tone={tone}
        setTone={setTone}
        companySize={companySize}          // ✅ PASS DOWN
        setCompanySize={setCompanySize}    // ✅ PASS DOWN
        count={count}
        setCount={setCount}
        onGenerate={generateEmails}
        loading={loading}
      />

      {/* 👀 EMAIL PREVIEW + SEND */}
      <EmailPreview
        emails={emails}
        setEmails={setEmails}
        resumeFile={resumeFile}
      />
    </main>
  );
}

"use client";

import { useState } from "react";

export default function ResumeUpload({ onResumeSelect }) {
  const [fileName, setFileName] = useState("");

  function handleFileChange(e) {
    const file = e.target.files[0];

    if (!file) return;

    if (file.type !== "application/pdf") {
      alert("Please upload a PDF file only");
      return;
    }

    setFileName(file.name);
    onResumeSelect(file);
  }

  return (
    <div className="border rounded p-4 space-y-2">
      <label className="font-semibold block">
        Upload Resume (PDF)
      </label>

      <input
        type="file"
        accept="application/pdf"
        onChange={handleFileChange}
      />

      {fileName && (
        <p className="text-sm text-green-600">
          Selected: {fileName}
        </p>
      )}
    </div>
  );
}

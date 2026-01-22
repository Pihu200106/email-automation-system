"use client";

export default function EmailForm({
  jobRole,
  setJobRole,
  tone,
  setTone,
  count,
  setCount,
  companySize,
  setCompanySize,
  onGenerate,
  loading,
}) {
  return (
    <div className="border rounded p-4 space-y-4">
      <h2 className="font-semibold text-lg">Email Settings</h2>

      <input
        className="w-full border p-2 rounded"
        placeholder="Job Role (e.g. Frontend Developer)"
        value={jobRole}
        onChange={(e) => setJobRole(e.target.value)}
      />

      <select
        className="w-full border p-2 rounded"
        value={tone}
        onChange={(e) => setTone(e.target.value)}
      >
        <option value="formal">Formal</option>
        <option value="friendly">Friendly</option>
        <option value="confident">Confident</option>
      </select>

      {/* ✅ NEW: COMPANY SIZE */}
      <select
        className="w-full border p-2 rounded"
        value={companySize}
        onChange={(e) => setCompanySize(e.target.value)}
      >
        <option value="">Select Company Size</option>
        <option value="startup">Startup (1–50)</option>
        <option value="small">Small (51–200)</option>
        <option value="medium">Medium (201–1000)</option>
        <option value="large">Large (1000+)</option>
      </select>

      <input
        type="number"
        min="1"
        max="10"
        className="w-full border p-2 rounded"
        placeholder="Number of companies"
        value={count}
        onChange={(e) => setCount(e.target.value)}
      />

      <button
        onClick={onGenerate}
        disabled={loading}
        className="bg-black text-white px-4 py-2 rounded w-full"
      >
        {loading ? "Generating..." : "Generate Emails"}
      </button>
    </div>
  );
}

export function analyzeResume(resumeText) {
  if (!resumeText || typeof resumeText !== "string") {
    return {
      name: "Candidate",
      skills: [],
      experience: [],
    };
  }

  const lines = resumeText
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(Boolean);

  /* ==================================================
     NAME EXTRACTION (PDF-SAFE, NO %PDF)
  ================================================== */
  let name = "Candidate";

  for (const line of lines) {
    // ❌ Skip PDF binary/header garbage
    if (
      line.startsWith("%PDF") ||
      line.includes("obj") ||
      line.includes("stream") ||
      line.includes("endobj") ||
      line.includes("xref") ||
      line.length < 3
    ) {
      continue;
    }

    // ✅ Accept clean human-like names only
    if (/^[A-Za-z][A-Za-z\s]{2,40}$/.test(line)) {
      name = line.replace(/\s+/g, " ").trim();
      break;
    }
  }

  /* ==================================================
     SKILLS EXTRACTION (STRICT & SAFE)
  ================================================== */
  const skillKeywords = [
    "HTML",
    "CSS",
    "JavaScript",
    "Python",
    "SQL",
    "React",
    "Node",
    "Java",
    "C++",
    "UI",
    "UX",
    "Design",
    "Figma",
    "Adobe",
    "Testing",
    "Analytics",
  ];

  const skills = [];
  const experience = [];

  for (const line of lines) {
    const lower = line.toLowerCase();

    /* ---------- SKILLS ---------- */
    for (const skill of skillKeywords) {
      if (lower.includes(skill.toLowerCase())) {
        skills.push(skill);
      }
    }

    /* ---------- EXPERIENCE / ROLE ---------- */
    if (isValidRole(line, name)) {
      experience.push(cleanRole(line));
    }
  }

  return {
    name,
    skills: [...new Set(skills)].slice(0, 5),
    experience: [...new Set(experience)].slice(0, 1), // max 1 role
  };
}

/* ==================================================
   HELPERS
================================================== */

function cleanRole(line) {
  return line
    .replace(/[,|-].*/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function isValidRole(line, name) {
  const lower = line.toLowerCase();

  // Must contain a real role keyword
  const hasRoleKeyword =
    /(designer|engineer|developer|analyst|intern|associate|manager|trainee)/i.test(
      line
    );

  // Reject descriptive / fluffy sentences
  const rejectWords = [
    "experienced",
    "expertise",
    "skills",
    "knowledge",
    "hands-on",
    "responsible",
    "worked",
    "with",
  ];

  // ❌ Reject if name appears in the line
  if (name && lower.includes(name.toLowerCase())) return false;

  // ❌ Reject if contains fluff
  if (rejectWords.some(word => lower.includes(word))) return false;

  // ❌ Reject long sentences (likely descriptions)
  if (line.split(" ").length > 4) return false;

  return hasRoleKeyword;
}

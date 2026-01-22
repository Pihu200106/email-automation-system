export function normalizeResume(resumeText) {
  const sections = {
    header: [],
    summary: [],
    skills: [],
    experience: [],
    education: [],
    projects: [],
    certifications: [],
    achievements: [],
  };

  const lines = resumeText
    .split("\n")
    .map(l => l.trim())
    .filter(Boolean);

  let current = "header";

  const normalize = str => str.replace(/\s+/g, "").toUpperCase();

  for (const line of lines) {
    const upper = line.toUpperCase();
    const compact = normalize(line);

    // ❌ remove resume template junk
    if (/MAKE THIS RESUME|RESUME TEMPLATES|BUILD THIS RESUME/i.test(line)) {
      continue;
    }

    /* ================= HEADER ================= */
    if (
      current === "header" &&
      (/@|\+?\d{6,}|EMAIL|LINKEDIN|GITHUB/.test(upper) ||
        upper.split(" ").length <= 5)
    ) {
      sections.header.push(line);
      continue;
    }

    /* ================= SUMMARY ================= */
    if (compact.startsWith("PROFILE")) {
      current = "summary";
      const content = line
        .replace(/P\s*R\s*O\s*F\s*I\s*L\s*E/i, "")
        .trim();
      if (content) sections.summary.push(content);
      continue;
    }

    if (compact === "PROFESSIONALSUMMARY") {
      current = "summary";
      continue;
    }

    /* ================= SKILLS ================= */
    if (compact.startsWith("SKILLS")) {
      current = "skills";

      // remove "S K I L L S" (spaced or normal)
      const content = line
        .replace(/S\s*K\s*I\s*L\s*L\s*S/i, "")
        .trim();

      if (content) sections.skills.push(content);
      continue;
    }

    if (compact === "TECHNICALSKILLS") {
      current = "skills";
      continue;
    }

    /* ================= EXPERIENCE ================= */
    if (
      compact === "EMPLOYMENTHISTORY" ||
      compact === "EXPERIENCE"
    ) {
      current = "experience";
      continue;
    }

    /* ================= EDUCATION ================= */
    if (compact === "EDUCATION") {
      current = "education";
      continue;
    }

    /* ================= PROJECTS ================= */
    if (compact === "PROJECTS") {
      current = "projects";
      continue;
    }

    /* ================= CERTIFICATIONS ================= */
    if (compact === "CERTIFICATIONS") {
      current = "certifications";
      continue;
    }

    /* ================= ACHIEVEMENTS ================= */
    if (compact === "ACHIEVEMENTS") {
      current = "achievements";
      continue;
    }

    /* ================= CONTENT ================= */
    sections[current].push(line);
  }

  return `
${sections.header.join("\n")}

PROFESSIONAL SUMMARY
${sections.summary.join("\n")}

TECHNICAL SKILLS
${sections.skills.join("\n")}

EXPERIENCE
${sections.experience.join("\n")}

PROJECTS
${sections.projects.join("\n")}

EDUCATION
${sections.education.join("\n")}

CERTIFICATIONS
${sections.certifications.join("\n")}

ACHIEVEMENTS
${sections.achievements.join("\n")}
`.trim();
}

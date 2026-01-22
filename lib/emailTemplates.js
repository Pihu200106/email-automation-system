export function generateEmail({
  name,
  role,
  company,
  industry,
  skills,
  experience,
}) {
  const skillLine =
    skills.length > 0
      ? skills.join(", ")
      : "relevant technical and design skills";

  const experienceLine =
    experience[0]
      ? `In my previous role as ${experience[0]}, I worked on real-world projects and collaborated closely with cross-functional teams.`
      : `I have experience contributing to team-based projects and practical implementations.`;

  return {
    subject: `Application for ${role} at ${company}`,
    body: `
Dear Hiring Team at ${company},

I am writing to express my interest in the ${role} role at ${company}. I have hands-on experience in ${skillLine}, along with practical exposure to professional projects in the ${industry} domain.

${experienceLine}

I would welcome the opportunity to discuss how my background and skills could add value to your team. Please find my resume attached for your review.

Kind regards,
${name}
`.trim(),
  };
}

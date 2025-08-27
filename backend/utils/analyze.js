const { SKILL_LEXICON } = require("./skills");

function uniq(arr) {
  return [...new Set(arr)];
}

function tokenize(text) {
  return text
    .toLowerCase()
    .split(/[^a-z0-9\+\.#]/)
    .filter(Boolean);
}

function extractSkills(text) {
  const tokens = tokenize(text);
  return uniq(SKILL_LEXICON.filter((skill) => tokens.includes(skill.toLowerCase())));
}

function extractContact(text) {
  const emailMatch = text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
  const phoneMatch = text.match(/\+?\d[\d\s().-]{7,}/);
  return {
    email: emailMatch?.[0] || null,
    phone: phoneMatch?.[0] || null,
  };
}

function guessExperienceYears(text) {
  const expMatch = text.match(/(\d+)\+?\s*(years|yrs)/i);
  return expMatch ? parseInt(expMatch[1], 10) : null;
}

function jaccard(a, b) {
  const A = new Set(a);
  const B = new Set(b);
  const intersection = [...A].filter((x) => B.has(x)).length;
  const union = new Set([...A, ...B]).size || 1;
  return intersection / union;
}

function analyzeResumeAgainstJD(resumeText, jdText, meta = {}) {
  const contact = extractContact(resumeText);
  const expYears = guessExperienceYears(resumeText);

  const resumeSkills = extractSkills(resumeText);
  const jdSkills = extractSkills(jdText);

  const matchedSkills = resumeSkills.filter((s) => jdSkills.includes(s));
  const missingSkills = jdSkills.filter((s) => !resumeSkills.includes(s));
  const extraSkills = resumeSkills.filter((s) => !jdSkills.includes(s));

  const coverage = jdSkills.length ? matchedSkills.length / jdSkills.length : 0;
  const relevance = jaccard(
    tokenize(resumeText).slice(0, 300),
    tokenize(jdText).slice(0, 300)
  );
  const essentials = [contact.email, contact.phone].filter(Boolean).length / 2;

  const score = (coverage * 0.6 + relevance * 0.3 + essentials * 0.1) * 100;

  let predictedRole = null;
  if (matchedSkills.includes("react") || jdText.toLowerCase().includes("frontend")) {
    predictedRole = "Frontend Developer";
  } else if (matchedSkills.includes("node") || jdText.toLowerCase().includes("backend")) {
    predictedRole = "Backend Developer";
  } else if (matchedSkills.includes("pandas") || jdText.toLowerCase().includes("data")) {
    predictedRole = "Data/ML Engineer";
  }

  const recommendations = [];
  if (missingSkills.length) {
    recommendations.push(`Add evidence of: ${missingSkills.slice(0, 8).join(", ")}`);
  }
  if (!contact.email) recommendations.push("Add a professional email address");
  if (!contact.phone) recommendations.push("Include a reachable phone number");
  if (expYears === null) recommendations.push("Quantify your experience in years for each role/project");

  if (predictedRole === "Frontend Developer" && !resumeText.toLowerCase().includes("accessibility")) {
    recommendations.push("Mention accessibility (ARIA, WCAG) practices");
  }
  if (predictedRole === "Backend Developer" && !resumeText.toLowerCase().includes("scalab")) {
    recommendations.push("Discuss scalability and performance tuning achievements");
  }

  const suggestedKeywords = uniq(tokenize(jdText))
    .filter((t) => !tokenize(resumeText).includes(t))
    .slice(0, 20);

  return {
    meta,
    contact,
    experienceYears: expYears,
    predictedRole,
    resumeSkills,
    jdSkills,
    matchedSkills,
    missingSkills,
    extraSkills,
    coverage: Number((coverage * 100).toFixed(1)),
    relevance: Number((relevance * 100).toFixed(1)),
    score: Number(score.toFixed(1)),
    recommendations,
    suggestedKeywords,
  };
}

module.exports = { analyzeResumeAgainstJD };

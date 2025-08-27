const express = require("express");
require("dotenv").config();

const router = express.Router();

const ADZUNA_APP_ID = process.env.ADZUNA_APP_ID;
const ADZUNA_APP_KEY = process.env.ADZUNA_APP_KEY;

// ✅ Check that credentials exist
if (!ADZUNA_APP_ID || !ADZUNA_APP_KEY) {
  console.error("❌ Missing Adzuna API credentials in .env file");
}

// Helper: deduplicate jobs
const dedupeJobs = (jobs) => {
  const seen = new Set();
  return jobs.filter((job) => {
    const key = `${job.title}-${job.company}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

router.get("/", async (req, res) => {
  const { skills } = req.query;
  if (!skills) {
    return res.json({ jobs: [] });
  }

  const skillList = skills.split(",").map((s) => s.trim()).filter(Boolean);

  try {
    let allJobs = [];

    for (const skill of skillList) {
      const url = `https://api.adzuna.com/v1/api/jobs/in/search/1?app_id=${ADZUNA_APP_ID}&app_key=${ADZUNA_APP_KEY}&what=${encodeURIComponent(
        skill
      )}&results_per_page=5&sort_by=date`;

      console.log("🔎 Fetching jobs for skill:", skill, "→", url);

      const response = await fetch(url);

      // Check Adzuna response
      if (!response.ok) {
        const text = await response.text();
        console.error(`❌ Adzuna API error (${response.status}):`, text);
        continue;
      }

      const data = await response.json();

      if (!data.results) {
        console.warn(`⚠️ No results returned for skill: ${skill}`);
        continue;
      }

      const jobs = data.results.map((job) => ({
        title: job.title,
        company: job.company?.display_name || "Unknown",
        location: job.location?.display_name || "Unknown",
        url: job.redirect_url,
        created: job.created,
      }));

      allJobs = allJobs.concat(jobs);
    }

    // Deduplicate & sort newest first
    const uniqueJobs = dedupeJobs(allJobs).sort(
      (a, b) => new Date(b.created) - new Date(a.created)
    );

    res.json({ jobs: uniqueJobs });
  } catch (err) {
    console.error("❌ Error fetching jobs:", err);
    res.status(500).json({ jobs: [], error: err.message });
  }
});

module.exports = router;

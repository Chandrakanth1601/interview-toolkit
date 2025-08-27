const express = require("express");
const multer = require("multer");
const { parseBufferToText } = require("../utils/parse");
const { analyzeResumeAgainstJD } = require("../utils/analyze");

const router = express.Router();

// Configure multer (in-memory storage, 8MB limit)
const upload = multer({ 
  storage: multer.memoryStorage(), 
  limits: { fileSize: 8 * 1024 * 1024 } 
});

/**
 * POST /api/analyzer/analyze
 * Expects: multipart/form-data with fields:
 *   - resume (PDF/DOCX file)
 *   - jobDescription (string)
 */
router.post("/analyze", upload.single("resume"), async (req, res) => {
  try {
    const jobDescription = (req.body.jobDescription || "").toString().trim();

    // Validation
    if (!req.file) {
      return res.status(400).json({ message: "No resume file uploaded" });
    }
    if (!jobDescription) {
      return res.status(400).json({ message: "Job description is required" });
    }

    // Extract text from resume
    const { text, meta } = await parseBufferToText(req.file);

    // Run resume vs JD analysis
    const analysis = analyzeResumeAgainstJD(text, jobDescription, meta);

    // Return structured JSON response
    return res.json({
      success: true,
      ...analysis,
      text, // raw extracted text
    });
  } catch (err) {
    console.error("Resume analysis failed:", err);
    return res.status(500).json({
      success: false,
      message: err.message || "Failed to analyze resume",
    });
  }
});

module.exports = router;

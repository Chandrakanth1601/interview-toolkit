const pdf = require("pdf-parse");
const mammoth = require("mammoth");
/**
 * Parse uploaded resume buffer into plain text.
 * Supports PDF, DOCX, DOC, and falls back to raw UTF-8 text.
 *
 * @param {Object} file - Multer file object
 * @returns {Promise<{ text: string, meta: { filename: string, mime: string } }>}
 */
async function parseBufferToText(file) {
  const mime = file.mimetype;
  const ext = (file.originalname.split(".").pop() || "").toLowerCase();

  let rawText = "";

  try {
    // PDF
    if (mime === "application/pdf" || ext === "pdf") {
      const data = await pdf(file.buffer);
      rawText = data.text || "";
    }
    // DOCX / DOC
    else if (
      mime === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
      mime === "application/msword" ||
      ext === "docx" ||
      ext === "doc"
    ) {
      const { value } = await mammoth.extractRawText({ buffer: file.buffer });
      rawText = value || "";
    }
    // Fallback: try to decode as UTF-8
    else {
      rawText = file.buffer.toString("utf8");
    }
  } catch (err) {
    console.error("File parsing failed:", err);
    throw new Error("Unsupported or corrupted file format");
  }

  // Normalize whitespace
  const normalized = rawText
    .replace(/\r/g, "\n")        // unify newlines
    .replace(/\n{3,}/g, "\n\n")  // collapse >2 newlines
    .replace(/[\t\f]+/g, " ")    // clean tabs/formfeeds
    .trim();

  return {
    text: normalized,
    meta: {
      filename: file.originalname,
      mime,
    },
  };
}

module.exports = { parseBufferToText };


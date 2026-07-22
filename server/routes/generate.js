const express = require("express");
const router = express.Router();

const { searchWeb } = require("../services/tavily");
const { generateWithGroq } = require("../services/groq");
const { getContentType, listTypes } = require("../services/contentTypes");

const LENGTHS = {
  short: "around 400-600 words",
  medium: "around 800-1200 words",
  long: "around 1500-2000 words",
};

// GET /api/types -> list available article types (for the frontend dropdown)
router.get("/types", (req, res) => {
  res.json({ types: listTypes() });
});

// POST /api/generate
router.post("/generate", async (req, res) => {
  const { topic, type = "blog", tone = "professional", length = "medium" } = req.body;

  if (!topic || !topic.trim()) {
    return res.status(400).json({ error: "Please provide a topic." });
  }

  try {
    // Step 1: Live web research via Tavily
    const research = await searchWeb(topic);

    // Step 2: Build the prompt for Groq
    const contentType = getContentType(type);
    const lengthInstruction = LENGTHS[length] || LENGTHS.medium;

    const userPrompt = `
Topic: "${topic}"

Write this as a ${contentType.label}. Tone: ${tone}. Length: ${lengthInstruction}.

Use the following up-to-date research as factual grounding. Do not copy sentences verbatim -
synthesize the information in your own words, and stay accurate to the facts given:

${research.contextText || "No extra research context available - use your own knowledge."}

${research.answer ? `Quick research summary: ${research.answer}` : ""}

Now write the full ${contentType.label.toLowerCase()} in well-formatted markdown.
    `.trim();

    // Step 3: Generate with Groq
    const article = await generateWithGroq({
      systemPrompt: contentType.system,
      userPrompt,
    });

    // Step 4: Compute stats
    const wordCount = article.trim().split(/\s+/).filter(Boolean).length;
    const readingTimeMinutes = Math.max(1, Math.round(wordCount / 200));

    res.json({
      article,
      wordCount,
      readingTimeMinutes,
      sources: research.sources,
      type,
      topic,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || "Something went wrong." });
  }
});

module.exports = router;

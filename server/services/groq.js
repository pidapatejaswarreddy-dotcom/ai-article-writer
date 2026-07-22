const axios = require("axios");

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

/**
 * Calls Groq's chat completion endpoint (OpenAI-compatible format)
 * to generate the article text.
 */
async function generateWithGroq({ systemPrompt, userPrompt }) {
  const apiKey = process.env.GROQ_API_KEY;
  const model = process.env.GROQ_MODEL || "llama-3.3-70b-versatile";

  if (!apiKey || apiKey === "your_groq_api_key_here") {
    throw new Error("GROQ_API_KEY is missing. Add it to your .env file.");
  }

  try {
    const response = await axios.post(
      GROQ_URL,
      {
        model,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.7,
        max_tokens: 4000,
      },
      {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        timeout: 60000,
      }
    );

    const content = response.data.choices?.[0]?.message?.content;
    if (!content) throw new Error("Empty response from Groq");
    return content.trim();
  } catch (err) {
    const msg = err.response?.data?.error?.message || err.message;
    throw new Error(`Groq generation failed: ${msg}`);
  }
}

module.exports = { generateWithGroq };

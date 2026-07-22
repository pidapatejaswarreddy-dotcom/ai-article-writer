const axios = require("axios");

const TAVILY_URL = "https://api.tavily.com/search";

/**
 * Perform a live web search using Tavily API.
 * Returns a short list of sources + a combined context string
 * that will be fed to Groq as research material.
 */
async function searchWeb(topic) {
  const apiKey = process.env.TAVILY_API_KEY;

  if (!apiKey || apiKey === "your_tavily_api_key_here") {
    throw new Error(
      "TAVILY_API_KEY is missing. Add it to your .env file."
    );
  }

  try {
    const response = await axios.post(
      TAVILY_URL,
      {
        api_key: apiKey,
        query: topic,
        search_depth: "advanced",
        include_answer: true,
        max_results: 6,
      },
      { headers: { "Content-Type": "application/json" }, timeout: 20000 }
    );

    const data = response.data;

    const sources = (data.results || []).map((r) => ({
      title: r.title,
      url: r.url,
      snippet: r.content ? r.content.slice(0, 400) : "",
    }));

    const contextText = sources
      .map((s, i) => `Source ${i + 1}: ${s.title}\n${s.snippet}`)
      .join("\n\n");

    return {
      answer: data.answer || "",
      sources,
      contextText,
    };
  } catch (err) {
    const msg = err.response?.data?.error || err.message;
    throw new Error(`Tavily search failed: ${msg}`);
  }
}

module.exports = { searchWeb };

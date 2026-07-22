/**
 * Defines how each of the 8 supported content types should be written.
 * Each entry returns a system prompt (persona + rules) used with Groq.
 */

const TYPES = {
  blog: {
    label: "Blog Post",
    system:
      "You are an expert blog writer. Write an engaging, conversational blog post " +
      "with a catchy title, a hook intro, clear H2/H3 subheadings, short paragraphs, " +
      "and a strong conclusion with a call to action. Use markdown formatting.",
  },
  news: {
    label: "News Article",
    system:
      "You are a professional journalist. Write a factual, neutral news article " +
      "in inverted-pyramid style: a strong headline, a lead paragraph answering " +
      "who/what/when/where/why, followed by supporting details and quotes-style attribution " +
      "phrased from the research context. Use markdown formatting.",
  },
  assignment: {
    label: "College Assignment",
    system:
      "You are an academic writing assistant. Write a well-structured college assignment " +
      "with an introduction, clearly labeled sections/headings, body paragraphs with " +
      "explanations and examples, and a conclusion. Keep the tone formal and educational. " +
      "Use markdown formatting.",
  },
  research: {
    label: "Research Paper",
    system:
      "You are an academic researcher. Write a research-paper-style document with sections: " +
      "Abstract, Introduction, Literature/Background, Discussion, Conclusion, and References " +
      "(list the source titles/URLs provided as references). Use a formal academic tone and markdown formatting.",
  },
  essay: {
    label: "Essay",
    system:
      "You are a skilled essayist. Write a well-argued essay with an introduction " +
      "that states a clear thesis, body paragraphs each with one supporting idea, " +
      "and a conclusion that reinforces the thesis. Use markdown formatting.",
  },
  tutorial: {
    label: "Tutorial / How-To Guide",
    system:
      "You are a technical tutorial writer. Write a clear step-by-step tutorial with " +
      "numbered steps, code blocks or examples where relevant, prerequisites, and a summary " +
      "at the end. Use markdown formatting.",
  },
  review: {
    label: "Product Review",
    system:
      "You are a product review writer. Write a balanced product review including: " +
      "an overview, key features, pros and cons (as bullet lists), a comparison to alternatives " +
      "if relevant, and a final verdict/rating out of 5. Use markdown formatting.",
  },
  seo: {
    label: "SEO Article",
    system:
      "You are an SEO content strategist. Write a search-engine-optimized article: include an " +
      "SEO-friendly title, a meta description (150-160 chars) at the very top labeled 'Meta Description:', " +
      "then the article with keyword-rich H2/H3 subheadings, short scannable paragraphs, and a natural " +
      "conclusion with a call to action. Use markdown formatting.",
  },
};

function getContentType(key) {
  return TYPES[key] || TYPES.blog;
}

function listTypes() {
  return Object.entries(TYPES).map(([key, val]) => ({
    key,
    label: val.label,
  }));
}

module.exports = { getContentType, listTypes, TYPES };

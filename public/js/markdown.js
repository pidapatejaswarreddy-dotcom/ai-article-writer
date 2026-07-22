/**
 * A small, dependency-free markdown -> HTML renderer.
 * Handles: headings, bold/italic, inline code, code blocks,
 * unordered/ordered lists, and paragraphs. Enough for AI-generated
 * article formatting without pulling in a full markdown library.
 */
function renderMarkdown(md) {
  const escapeHTML = (s) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  const lines = md.replace(/\r\n/g, "\n").split("\n");
  let html = "";
  let inCodeBlock = false;
  let listBuffer = [];
  let listType = null;

  function flushList() {
    if (listBuffer.length) {
      html += `<${listType}>${listBuffer.join("")}</${listType}>`;
      listBuffer = [];
      listType = null;
    }
  }

  function inline(text) {
    let t = escapeHTML(text);
    t = t.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
    t = t.replace(/\*(.+?)\*/g, "<em>$1</em>");
    t = t.replace(/`(.+?)`/g, "<code>$1</code>");
    return t;
  }

  for (const rawLine of lines) {
    const line = rawLine;

    if (line.trim().startsWith("```")) {
      inCodeBlock = !inCodeBlock;
      html += inCodeBlock ? "<pre><code>" : "</code></pre>";
      continue;
    }
    if (inCodeBlock) {
      html += escapeHTML(line) + "\n";
      continue;
    }

    const h3 = line.match(/^### (.*)/);
    const h2 = line.match(/^## (.*)/);
    const h1 = line.match(/^# (.*)/);
    const ul = line.match(/^[-*]\s+(.*)/);
    const ol = line.match(/^\d+\.\s+(.*)/);

    if (h1) {
      flushList();
      html += `<h1>${inline(h1[1])}</h1>`;
    } else if (h2) {
      flushList();
      html += `<h2>${inline(h2[1])}</h2>`;
    } else if (h3) {
      flushList();
      html += `<h3>${inline(h3[1])}</h3>`;
    } else if (ul) {
      if (listType !== "ul") { flushList(); listType = "ul"; }
      listBuffer.push(`<li>${inline(ul[1])}</li>`);
    } else if (ol) {
      if (listType !== "ol") { flushList(); listType = "ol"; }
      listBuffer.push(`<li>${inline(ol[1])}</li>`);
    } else if (line.trim() === "") {
      flushList();
    } else {
      flushList();
      html += `<p>${inline(line)}</p>`;
    }
  }
  flushList();
  return html;
}

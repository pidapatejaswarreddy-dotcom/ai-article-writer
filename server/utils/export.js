const PDFDocument = require("pdfkit");
const { Document, Packer, Paragraph, HeadingLevel, TextRun } = require("docx");

/**
 * Very small markdown-ish line parser used to decide how a line
 * should be styled when exporting to PDF/DOCX (headings vs body text).
 */
function classifyLine(line) {
  const trimmed = line.trim();
  if (trimmed.startsWith("### ")) return { level: 3, text: trimmed.slice(4) };
  if (trimmed.startsWith("## ")) return { level: 2, text: trimmed.slice(3) };
  if (trimmed.startsWith("# ")) return { level: 1, text: trimmed.slice(2) };
  return { level: 0, text: line };
}

function stripMarkdownEmphasis(text) {
  return text.replace(/\*\*(.*?)\*\*/g, "$1").replace(/\*(.*?)\*/g, "$1");
}

async function exportToPDF(title, content) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50 });
      const chunks = [];
      doc.on("data", (chunk) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));

      doc.fontSize(20).font("Helvetica-Bold").text(title, { align: "center" });
      doc.moveDown(1.5);

      const lines = content.split("\n");
      lines.forEach((line) => {
        const { level, text } = classifyLine(line);
        const clean = stripMarkdownEmphasis(text);
        if (!clean.trim()) {
          doc.moveDown(0.5);
          return;
        }
        if (level === 1) {
          doc.fontSize(16).font("Helvetica-Bold").text(clean);
        } else if (level === 2) {
          doc.fontSize(14).font("Helvetica-Bold").text(clean);
        } else if (level === 3) {
          doc.fontSize(12).font("Helvetica-Bold").text(clean);
        } else {
          doc.fontSize(11).font("Helvetica").text(clean, { align: "left" });
        }
        doc.moveDown(0.4);
      });

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}

async function exportToDOCX(title, content) {
  const lines = content.split("\n");
  const children = [
    new Paragraph({
      text: title,
      heading: HeadingLevel.TITLE,
    }),
  ];

  lines.forEach((line) => {
    const { level, text } = classifyLine(line);
    const clean = stripMarkdownEmphasis(text);
    if (!clean.trim()) return;

    if (level === 1) {
      children.push(new Paragraph({ text: clean, heading: HeadingLevel.HEADING_1 }));
    } else if (level === 2) {
      children.push(new Paragraph({ text: clean, heading: HeadingLevel.HEADING_2 }));
    } else if (level === 3) {
      children.push(new Paragraph({ text: clean, heading: HeadingLevel.HEADING_3 }));
    } else {
      children.push(
        new Paragraph({
          children: [new TextRun(clean)],
          spacing: { after: 150 },
        })
      );
    }
  });

  const doc = new Document({ sections: [{ children }] });
  return Packer.toBuffer(doc);
}

function exportToTXT(title, content) {
  return Buffer.from(`${title}\n\n${content}`, "utf-8");
}

module.exports = { exportToPDF, exportToDOCX, exportToTXT };

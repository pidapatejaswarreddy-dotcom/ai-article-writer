const express = require("express");
const router = express.Router();
const { exportToPDF, exportToDOCX, exportToTXT } = require("../utils/export");

function safeFilename(title) {
  return (title || "article").replace(/[^a-z0-9_\-]/gi, "_").slice(0, 60) || "article";
}

router.post("/download/pdf", async (req, res) => {
  try {
    const { title = "Untitled Article", content = "" } = req.body;
    const buffer = await exportToPDF(title, content);
    const filename = `${safeFilename(title)}.pdf`;
    res.set({
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
    });
    res.send(buffer);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to generate PDF." });
  }
});

router.post("/download/docx", async (req, res) => {
  try {
    const { title = "Untitled Article", content = "" } = req.body;
    const buffer = await exportToDOCX(title, content);
    const filename = `${safeFilename(title)}.docx`;
    res.set({
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "Content-Disposition": `attachment; filename="${filename}"`,
    });
    res.send(buffer);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to generate DOCX." });
  }
});

router.post("/download/txt", (req, res) => {
  try {
    const { title = "Untitled Article", content = "" } = req.body;
    const buffer = exportToTXT(title, content);
    const filename = `${safeFilename(title)}.txt`;
    res.set({
      "Content-Type": "text/plain",
      "Content-Disposition": `attachment; filename="${filename}"`,
    });
    res.send(buffer);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to generate TXT." });
  }
});

module.exports = router;

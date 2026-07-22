require("dotenv").config();
console.log("Tavily Key:", process.env.TAVILY_API_KEY);
const path = require("path");
const express = require("express");
const cors = require("cors");

const generateRoutes = require("./routes/generate");
const downloadRoutes = require("./routes/download");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: "2mb" }));

// Serve the frontend (public folder = HTML/CSS/JS)
app.use(express.static(path.join(__dirname, "..", "public")));

// API routes
app.use("/api", generateRoutes);
app.use("/api", downloadRoutes);

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// Fallback -> serve index.html for any non-API route
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`\n🚀 AI Article Writer running at http://localhost:${PORT}\n`);
});

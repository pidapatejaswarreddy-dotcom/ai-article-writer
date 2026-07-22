# Wireline — Automatic AI Article Writer

An AI-powered article writing desk built with **Node.js + Express**, **Groq**
(fast LLM generation) and **Tavily** (live web research). Generate blogs, news
articles, college assignments, research papers, essays, tutorials, product
reviews, and SEO articles — grounded in real, up-to-date web sources.

## ✨ Features

**Phase 1 — Project Setup**
- Clean folder structure (`server/` for backend, `public/` for frontend)
- Plain HTML, CSS, JavaScript frontend (no build step needed)
- Node.js + Express backend with modular API routes

**Phase 2 — AI Integration**
- Groq API for fast article generation (`llama-3.3-70b-versatile`)
- Tavily API for live web search, used as factual grounding for every article
- Sources are shown under each generated article

**Phase 3 — Content Types**
- Blog · News · College Assignment · Research Paper · Essay · Tutorial ·
  Product Review · SEO Article

**Phase 4 — Premium Features**
- Live word count & estimated reading time
- One-click copy to clipboard
- Download as **PDF**, **DOCX**, or **TXT**
- Dark mode / light mode toggle
- Fully mobile responsive layout
- Typewriter-style loading animation
- History drawer (stored locally in your browser)
- Settings drawer (default tone/length, theme)

**Phase 5 — Final**
- This README
- `.env.example` template
- Deployment guide (see `DEPLOYMENT.md`)

## 🗂 Folder Structure

```
ai-article-writer/
├── server/
│   ├── server.js              # Express app entry point
│   ├── routes/
│   │   ├── generate.js        # POST /api/generate, GET /api/types
│   │   └── download.js        # POST /api/download/pdf|docx|txt
│   ├── services/
│   │   ├── groq.js            # Groq chat completion wrapper
│   │   ├── tavily.js          # Tavily live web search wrapper
│   │   └── contentTypes.js    # Prompt templates for the 8 article types
│   └── utils/
│       └── export.js          # PDF / DOCX / TXT generation
├── public/
│   ├── index.html
│   ├── css/style.css
│   └── js/
│       ├── app.js             # Frontend logic
│       └── markdown.js        # Tiny markdown -> HTML renderer
├── .env.example
├── package.json
└── README.md
```

## 🔑 Getting your API keys (both are free)

1. **Groq** → https://console.groq.com/keys
2. **Tavily** → https://app.tavily.com

## 🚀 Local Setup

```bash
# 1. Install dependencies
npm install

# 2. Copy the environment template and add your keys
cp .env.example .env
# then open .env and paste your GROQ_API_KEY and TAVILY_API_KEY

# 3. Start the server
npm start
# or, for auto-reload during development:
npm run dev

# 4. Open the app
# http://localhost:5000
```

## 🔒 Security note

Your API keys stay on the **server** inside `.env` — they are never sent to
or stored in the browser. The frontend only ever talks to your own
`/api/...` routes.

## 🧭 How it works

1. You enter a topic and pick an article type (+ tone/length).
2. The server calls **Tavily** to pull live, current sources about that topic.
3. That research is passed to **Groq** as grounding context, along with a
   type-specific system prompt (e.g. "write like a journalist" vs
   "write like an academic researcher").
4. Groq returns a formatted article, which is rendered in the browser,
   with word count / reading time computed automatically.
5. You can copy it, or download it as PDF, DOCX, or TXT.

## 🛠 Tech Stack

- Backend: Node.js, Express
- AI: Groq (LLM), Tavily (web search)
- Export: `pdfkit` (PDF), `docx` (Word), plain text
- Frontend: vanilla HTML/CSS/JS — no framework, no build tools

## 📦 Deployment

See [`DEPLOYMENT.md`](./DEPLOYMENT.md) for step-by-step guides for Render,
Railway, and a traditional VPS.

---

Built as a phase-by-phase project: setup → AI integration → content types →
premium features → final polish.

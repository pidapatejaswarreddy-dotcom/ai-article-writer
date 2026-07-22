# Deployment Guide

This is a standard Node.js + Express app (it serves its own frontend from
`public/`), so it deploys the same way almost anywhere Node is supported.

## Before deploying, anywhere

1. Push the project to a GitHub repository (make sure `.env` is in
   `.gitignore` — it already is — so your real keys never get committed).
2. Confirm `package.json` has:
   - `"start": "node server/server.js"`
3. Have your `GROQ_API_KEY` and `TAVILY_API_KEY` ready to paste into the
   host's environment variable settings.

---

## Option A — Render (simplest, free tier available)

1. Go to https://render.com → **New +** → **Web Service**.
2. Connect your GitHub repo.
3. Settings:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
4. Under **Environment**, add:
   - `GROQ_API_KEY`
   - `TAVILY_API_KEY`
   - `GROQ_MODEL` = `llama-3.3-70b-versatile`
   - `PORT` = `10000` (Render auto-detects, but you can be explicit)
5. Click **Create Web Service**. Render will build and deploy automatically
   on every push.

## Option B — Railway

1. Go to https://railway.app → **New Project** → **Deploy from GitHub repo**.
2. Railway auto-detects Node.js and runs `npm install && npm start`.
3. Go to the **Variables** tab and add `GROQ_API_KEY`, `TAVILY_API_KEY`,
   `GROQ_MODEL`.
4. Railway will assign a public URL automatically under **Settings → Networking**.

## Option C — A traditional VPS (Ubuntu/Debian)

```bash
# On the server
sudo apt update && sudo apt install -y nodejs npm
git clone <your-repo-url>
cd ai-article-writer
npm install --production
cp .env.example .env
nano .env   # paste your real API keys, save and exit

# Run it permanently with pm2
sudo npm install -g pm2
pm2 start server/server.js --name wireline
pm2 save
pm2 startup   # follow the printed instructions to enable on reboot
```

Put Nginx in front of it as a reverse proxy if you want a domain + HTTPS:

```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

Then run `sudo certbot --nginx -d yourdomain.com` for a free SSL certificate.

## Option D — Vercel / Netlify

These platforms are built for static sites and serverless functions, not
long-running Express servers. If you want to use them, you'd need to convert
`server/routes/*.js` into serverless functions (e.g. under `api/`). For a
project like this with a persistent Express server, **Render or Railway are
recommended instead** — they need no code changes.

---

## Environment variables checklist

| Variable         | Required | Example                        |
|------------------|----------|---------------------------------|
| `GROQ_API_KEY`   | ✅       | `gsk_...`                       |
| `TAVILY_API_KEY` | ✅       | `tvly-...`                      |
| `GROQ_MODEL`     | optional | `llama-3.3-70b-versatile`       |
| `PORT`           | optional | `5000`                          |

## Final testing checklist before going live

- [ ] `npm install` runs with no errors
- [ ] `.env` has real (not placeholder) API keys
- [ ] `npm start` boots without errors and prints the local URL
- [ ] Generating each of the 8 article types works
- [ ] PDF / DOCX / TXT downloads all open correctly
- [ ] Dark mode and light mode both look correct
- [ ] Layout works on a mobile-width browser window
- [ ] History and Settings drawers open, save, and persist after refresh

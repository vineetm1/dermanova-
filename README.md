# DERMA-NOVA | CeraVe Skin & Nutrition Intelligence

**Created & Engineered by Team TechPhantom**  
**Lead Architect:** Vineet Mishra ([mishravineet4145@gmail.com](mailto:mishravineet4145@gmail.com))

---

## Overview

**DERMA-NOVA** is a futuristic, responsive skincare intelligence web platform built with pure **HTML5**, **CSS3**, and **Vanilla ES6+ JavaScript**, paired with a secure **Vercel Node.js Serverless Function** (`api/chat.js`) for **Phantom AI**.

### Core Features

- **Tabbed SPA Experience:** Smooth fade-and-slide view switching across **Home**, **Face Scan AI**, **Issues & Solutions**, **Vitamins & Serums**, **Skin Diet & Foods**, and **Face Yoga & Exercises**.
- **Living Hexagonal DERMA Emblem:** Interactive 3D-tilt hexagonal emblem with neon sonar rings, micro-hotspots (`EOP`, `NP`, `AP`, `MVE`), and a **3 Essential Ceramides Live Telemetry Card**.
- **Real-Time Skin Weather Bar:** Fetches local UV Index, Humidity, and Temperature via Open-Meteo API (with smart fallback) to deliver plain-language skin tips.
- **Smart Face Scan AI + Fitzpatrick Types I–VI:**
  - Interactive **Fitzpatrick Skin Tone Selector (Types I–VI)** with **"Auto-Detect from Scan"** mode.
  - Hybrid detection using **MediaPipe Tasks Vision** (CDN), native browser `FaceDetector` when supported, and a **center-weighted YCbCr + HSV skin-cluster detector** designed to work reliably on portraits with large backgrounds while rejecting non-face/scenery/blank images.
  - Generates a **4-Pillar Output**: Skin & Melanin Profile, Complete Morning (AM) & Night (PM) CeraVe Routine, Personalized "What to Eat & Avoid" Diet Card, and Matched 5-Minute Face Yoga Routine.
- **Face Yoga & Skin Exercises:** 6 targeted poses (`Kapalbhati & Pranayama`, `Lion Pose`, `Fish Face`, `Forehead Smoother`, `Lymphatic Glide`, `Viparita Karani`) with glowing SVG posture diagrams and interactive **60-second guided timers**.
- **5-Language Instant Switcher:** Live translation across **English**, **हिन्दी (Hindi)**, **भोजपुरी (Bhojpuri)**, **Español**, and **Français**.
- **Phantom AI Assistant:** Calls `/api/chat` securely without exposing any API key in frontend files, with an automatic local skincare fallback when opened without a backend.

---

## Folder Structure

```text
derma-nova/
├── api/
│   └── chat.js          # Vercel Node.js serverless function for Phantom AI
├── index.html           # Main SPA HTML5 layout
├── style.css            # Obsidian, Sapphire & Electric Cyan design system
├── app.js               # Client-side AI, face detector, yoga timers, i18n & chat
├── vercel.json          # Vercel routing & API cache headers
├── .env.example         # Environment variable template (never commit real secrets)
├── .gitignore           # Excludes .env, .env.local, node_modules/, .DS_Store
└── README.md            # Setup & deployment guide
```

---

## Local Development

### Option A: Static Preview (Uses Phantom AI Local Fallback)

Open the `derma-nova` folder in VS Code and launch with **Live Server**, or run a quick local Node static server. When `/api/chat` is not running, Phantom AI automatically falls back to its built-in rule-based skincare engine.

### Option B: Full Stack with Live LLM (`vercel dev`)

1. Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
2. Add your Groq (or OpenAI-compatible) API key in `.env.local`:
   ```env
   AI_API_KEY=your_real_api_key_here
   AI_API_URL=https://api.groq.com/openai/v1/chat/completions
   AI_MODEL=llama-3.3-70b-versatile
   ```
3. Start Vercel locally:
   ```bash
   npx vercel dev
   ```

---

## Deploying to GitHub & Vercel

1. **Push `derma-nova/` contents to GitHub:**
   ```bash
   cd derma-nova
   git init
   git add .
   git commit -m "Deploy DERMA-NOVA by Team TechPhantom"
   git branch -M main
   git remote add origin <your-github-repo-url>
   git push -u origin main
   ```
   *(Verify `.env` and `.env.local` are never committed—`.gitignore` blocks them automatically.)*

2. **Deploy on Vercel:**
   - Import your GitHub repository in the Vercel Dashboard (Framework Preset: **Other** / static root with `api/chat.js`).
   - Under **Project Settings → Environment Variables**, add:
     - `AI_API_KEY` = `<your_groq_api_key>`
     - `AI_API_URL` = `https://api.groq.com/openai/v1/chat/completions`
     - `AI_MODEL` = `llama-3.3-70b-versatile`
   - Click **Deploy**. Your site and `/api/chat` endpoint will go live together on HTTPS.

---

## Medical Disclaimer

DERMA-NOVA provides everyday skincare guidance, nutrition tips, and product education. It does not diagnose medical conditions or replace advice from a certified dermatologist or doctor.

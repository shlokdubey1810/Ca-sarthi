# CA Sarthi — ICAI CA Foundation AI Examiner & Study Desk

Production React + Vite + Tailwind CSS + Netlify Serverless Functions web app built strictly for **CA Foundation (ICAI New Scheme)**.

## Deploy on Netlify (Zero-Laptop Setup)
1. Upload all files inside this folder to a new **GitHub Repository** (make sure `package.json`, `netlify.toml`, `index.html`, `src/`, `public/`, and `netlify/` are in the repo root).
2. Log in to **Netlify** → **Add new site** → **Import an existing project** → select your GitHub repo.
3. Build settings (auto-detected from `netlify.toml`):
   - Build command: `npm run build`
   - Publish directory: `dist`
4. No AI key is needed: the AI features use **Netlify AI Gateway**, which bills usage to your Netlify credits and starts working after the first production deploy.
5. Click **Trigger deploy → Deploy site**. Open on Android/iOS Chrome and tap **Add to Home Screen** for native app feel!

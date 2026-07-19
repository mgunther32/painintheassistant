# 🏋️ FitForge

Your personal fitness trainer in your pocket — **workouts, progress tracking, nutrition, and supplements** in one clean, iPhone-first web app. It's a fully offline-capable **PWA**: install it to your home screen and it works like a native app. All your data lives **only on your device** (browser storage) — there's no account and no backend.

> Built to be used primarily on iPhone (Add to Home Screen), but it works great in any modern browser.

---

## ✨ Features

| Area | What it does |
| --- | --- |
| 🏠 **Dashboard** | Daily greeting, streak, weekly volume, today's suggested workout, live macro + water rings, recent activity |
| 🧭 **Onboarding** | A quick wizard captures your stats, goal, experience, schedule & equipment and instantly builds a program + nutrition targets |
| 💪 **Workout Generator** | Creates a full training split (Full Body / PPL / Upper-Lower) tuned to your goal, days/week, equipment and priority muscles |
| ▶️ **Active Workout** | Log sets, reps & weight with a built-in **rest timer**, previous-set hints, add/remove exercises on the fly, RPE + notes, and a completion celebration |
| 🧱 **Workout Builder** | Create and edit your own custom routines from a 60+ exercise library |
| 📚 **Exercise Library** | Searchable, filterable exercises with muscles worked, equipment, and step-by-step instructions |
| 📈 **Progress** | Trend charts (body weight & weekly volume), body-measurement logging, estimated 1RM personal records, and full workout history |
| 🥗 **Nutrition** | Science-based BMR/TDEE + macro targets, food logging (built-in foods + custom), day-by-day history, and a water tracker |
| 💊 **Supplements** | Evidence-graded recommendations tailored to your goal, with dosing & timing |
| 🏆 **Achievements** | Streaks & milestone badges to keep you motivated |
| 🎨 **Polish** | Dark/light themes, safe-area handling for the notch & home indicator, smooth animations, JSON backup export/import |

---

## 🧪 Tech Stack

- **React 19** + **TypeScript** + **Vite 6**
- **Tailwind CSS v4** for styling (theme-aware, mobile-first)
- **Zustand** (with `persist`) for state saved to `localStorage`
- **React Router** (HashRouter — no server config needed on GitHub Pages)
- **vite-plugin-pwa** for offline support & installability
- Custom dependency-free **SVG charts** (small bundle, consistent styling)

No backend. No tracking. Your data never leaves your device (unless you export a backup file yourself).

---

## 🚀 Getting Started (local development)

```bash
npm install
npm run dev        # start the dev server
npm run build      # type-check + production build to dist/
npm run preview    # preview the production build
```

The dev server prints a local URL. On the built/preview site the app is served under the `/painintheassistant/` base path (see below).

---

## 📱 Install on your iPhone

1. Open the deployed site in **Safari**.
2. Tap the **Share** button → **Add to Home Screen**.
3. Launch **FitForge** from your home screen — it runs full-screen, offline, like a native app.

---

## 🌐 Deployment (GitHub Pages)

This repo ships with a GitHub Actions workflow (`.github/workflows/deploy.yml`) that builds the app and deploys it to GitHub Pages on every push to `main` (and the development branch).

**One-time setup:** in your repository, go to **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**. After that, each push builds and publishes automatically.

Your app will be live at:

```
https://mgunther32.github.io/painintheassistant/
```

> The Vite `base` is set to `/painintheassistant/` to match the GitHub Pages project URL. If you rename the repo or use a custom domain, update `base` in `vite.config.ts` (or set the `BASE_PATH` env var at build time).

---

## 💾 Your Data & Backups

Everything is stored locally in your browser. To move devices or keep a safe copy:

- **More → Export Backup** downloads a `.json` file of everything.
- **More → Import Backup** restores it on any device.

---

## ⚠️ Disclaimer

FitForge provides general fitness and nutrition information for educational purposes only. It is **not medical advice**. Consult a qualified professional before starting any exercise, nutrition, or supplement program — especially if you have a health condition, are pregnant, or take medication.

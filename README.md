# Kitchen Journal — Meal Planner, Grocery Budgeter & Macro Tracker

Mobile-first React + Vite + Tailwind app for a Bengaluru weekly rotation (Week A · Egg / Week B · Chicken), ₹700/week cap.

```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # production build to dist/
npm run verify-data  # checks both default weeks: allowed ingredients, budget, kcal
```

- `src/data/` — `ingredients.json` (macros, ₹ pack sizes), `recipes.json` (14 recipes), `weeklyPlans.json` (Mon–Sun for A & B)
- `src/lib/calc.js` — macros, plan resolution, pack-size optimiser, grocery list
- `src/lib/prep.js` — Sunday / Wednesday batch-prep aggregation
- `src/lib/store.js` — state + localStorage persistence (key `kitchen-journal:v1`)
- Tabs: Week · Prep · Groceries · Recipes · Train · Profile. Reset lives in the ⋯ menu.
- `src/lib/health.js` — BMI (WHO + Asia-Pacific cut-offs), Mifflin–St Jeor BMR/maintenance, waist ratios
- `src/lib/workout.js` — 8-week home strength block (backpack, 1 L bottles, chair, stairs) that repeats heavier
- PWA: `public/manifest.json`, icons, and a small network-first service worker (production only).

## Live app

Deployed to GitHub Pages on every push to `main`: https://meownster1302.github.io/kitchen-journal/
Open it on your phone and use "Add to Home Screen" to install it.

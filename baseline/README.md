# Baseline

A training and food log. Record sets, reps, and load, log meals with calories and macros, track body weight, and ask the coach about progress, exercises, and muscle groups.

This app lives in `baseline/` beside the portfolio site. Run it from this folder.

## Run locally

```bash
cd baseline
npm install
env -u DATABASE_URL npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Local development stores data in `.pglite/`. A published deploy uses Postgres through `DATABASE_URL`.

## Optional keys

- `USDA_FDC_API_KEY` — live food search from [USDA FoodData Central](https://fdc.nal.usda.gov/api-key-signup/). Without it, search uses the built-in food list.
- `OPENAI_API_KEY` — lets the coach write answers from the log summary. Without it, the coach still answers from the logs and exercise library.

## What it tracks

- Workouts: exercise, sets, reps, weight
- Food: grams, calories, protein, carbohydrates, fat
- Body weight
- A 14-day chart that puts protein, calories, training volume, and body weight together

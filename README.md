# 🪙 KoinCLICK — Budget Manager

A clean, full-stack personal budget manager. Track income and expenses,
set monthly budgets per category, and visualise where your money goes.

## Features

- **Landing page** at `/` with marketing hero, features, and call-to-action.
- **Auth** — email/password **signup & login powered by Supabase**. The app at
  `/app` is gated behind a valid session; each user gets their own private data.
- **Dashboard** — all-time balance, monthly income/expense/net, doughnut chart
  of spending by category, and a 6-month income-vs-expense trend.
- **Transactions** — add, edit, delete, and filter by month / type / category.
- **Budgets** — set a monthly limit per category with live progress bars
  (turns amber near the limit, red when over).
- **Categories** — create your own categories with custom icon and color.
- **Settings** — name your budget and choose currency code + symbol.
- **Export** — download a full JSON backup of your data.

## Tech

- **Backend:** Node.js + Express, REST API, JSON file storage
  (`data/db.json`) — no native dependencies, runs anywhere Node runs.
- **Frontend:** vanilla JS single-page app + Chart.js (via CDN). No build step.

## Setup

### 1. Create a Supabase project

1. Go to <https://supabase.com>, create a free project.
2. In **Project Settings → API**, copy the **Project URL** and the **anon public** key.
3. (Optional) In **Authentication → Providers → Email**, turn *"Confirm email"*
   off for the smoothest local testing, or leave it on to require confirmation.

### 2. Add your keys

Open `supabase.config.json` in the project root and paste your values:

```json
{
  "url": "https://YOUR-PROJECT.supabase.co",
  "anonKey": "YOUR-ANON-PUBLIC-KEY"
}
```

You can also use environment variables instead: `SUPABASE_URL` and
`SUPABASE_ANON_KEY` take precedence over the file. `supabase.config.json` is git-ignored.

### 3. Run it

```bash
cd KoinCLICK
npm install
npm start
```

Then open <http://localhost:4000>:

- `/` — landing page
- `/signup` — create an account
- `/login` — log in
- `/app` — the budget manager (requires login)

Use `npm run dev` for auto-reload during development.
Set a custom port with `$env:PORT=5000; npm start` (PowerShell) or `PORT=5000 npm start`.

> The anon key is safe to expose to the browser — it only grants what your
> Supabase Row Level Security policies allow. KoinCLICK uses Supabase purely
> for authentication; budget data is stored server-side per user id.

## Data

All data lives in `data/db.json`, created automatically on first run and
seeded with a useful set of default categories. Delete that file to reset.

## API

| Method | Endpoint                  | Description                       |
|--------|---------------------------|-----------------------------------|
| GET    | `/api/summary?month=YYYY-MM` | Totals + spend by category     |
| GET/POST | `/api/transactions`     | List / create transactions        |
| PUT/DELETE | `/api/transactions/:id` | Update / delete a transaction   |
| GET/POST | `/api/categories`       | List / create categories          |
| PUT/DELETE | `/api/categories/:id` | Update / delete a category       |
| GET/PUT | `/api/budgets`           | Get / set monthly budget limits   |
| GET/PUT | `/api/settings`          | Get / update settings             |
| GET    | `/api/export`             | Download JSON backup              |

## License

MIT

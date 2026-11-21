# Harindren WealthOS

Personal AI Financial Operating System — track all your money in one place,
understand your spending, monitor investments and loans, and get AI
financial insights. Built with [Next.js](https://nextjs.org) 16, React 19
and Tailwind CSS 4. Black theme, RM currency.

## What it has

- **Mission Control dashboard** — net worth, monthly income/expenses/
  cashflow/savings rate, 6-month cashflow chart, top spending, upcoming
  bills, recent transactions
- **Money** — bank accounts and e-wallets (Maybank, CIMB, Touch 'n Go and
  more), add/edit/delete, search/filter/sort
- **Transactions** — income, expense and transfers, with automatic balance
  updates; search/filter/sort
- **Bills** — recurring bills with due-day countdowns; mark-paid posts the
  expense to the linked account
- **Portfolio** — investments with gain/loss, loans with record-payment
- **Plan** — monthly budgets with live progress, savings goals
- **Atlas AI** — spending insights, budget suggestions and a
  "Can I afford this?" check, computed locally from your data (no API key)
- **Documents** — upload statements, salary slips and financial documents

Your data is stored in the browser's localStorage, so it survives refreshes
and works offline.

## Accounts & cloud sync (optional)

By default WealthOS works without an account — data stays on the device
you use it on. Sign up for a free account and your money syncs across the
website, the Windows app and the Android app, because they all load the
same site.

It uses [Supabase](https://supabase.com) (free tier) for sign up, login,
forgot password and sync. One row per user, protected by Row Level
Security so a user can only ever read or write their own data.

**Set it up (about 5 minutes):**

1. Create a free project at [supabase.com](https://supabase.com) — pick
   the Singapore region (closest to Malaysia) and any name, e.g.
   `wealthos`.
2. In the Supabase dashboard, open **SQL Editor**, paste the contents of
   [`supabase/schema.sql`](supabase/schema.sql) and press **Run**. This
   creates the `user_data` table and its security policies.
3. Go to **Project Settings → API** and copy the **Project URL** and the
   **anon public key** (never the `service_role` key).
4. Add them as environment variables:
   - Local dev: copy `.env.example` to `.env.local` and fill in the two
     values, then restart `npm run dev`.
   - Live site (Vercel): Project **Settings → Environment Variables**,
     add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
     then redeploy.
5. In Supabase, go to **Authentication → URL Configuration** and set the
   **Site URL** to your live site (e.g. `https://wealthos-harz3.vercel.app`)
   and add it under **Redirect URLs** too — this is what makes the
   password-reset emails link back to the app.

Without those two variables the app still builds and runs exactly as
before, in local-only mode, and the sign-in screens say so.

**How sync works:** when you sign in, the cloud copy is downloaded on a
new device (cloud wins), or your local data is uploaded first if the
cloud is empty. After that, every change is pushed automatically
(debounced). If a sync fails, your local data is never touched — the
dashboard shows the error. If a device was used by another account
before, sync pauses and asks you whether to upload this device's data or
start fresh, so two people's money is never mixed up.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see
the result. It works on desktop, Android and iPhone — on phones it uses
bottom navigation and can be added to the home screen.

## Build for production

```bash
npm run build
npm run start
```

## Deploy on Vercel

The easiest way to put it online is the [Vercel Platform](https://vercel.com/new)
from the creators of Next.js — import this repo, no extra config needed.
Check out the [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying)
for more details.

## Learn More

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

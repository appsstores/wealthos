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
and works offline. There is no account, server or cloud sync — data stays
on the device you use it on.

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

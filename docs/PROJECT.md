# Harindren WealthOS

## Version
v0.2

## Status
✅ Working standalone app — run it with `npm run dev`

---

# Vision

Build the best AI-powered personal financial operating system for my own use.

---

# Objectives

- Track all my money in one place
- Understand my spending habits
- Monitor investments
- Track loans
- Receive AI financial insights
- Forecast my future finances
- Make smarter financial decisions

---

# How to run it (no Muse needed)

```bash
npm install
npm run dev
```

Then open http://localhost:3000 in any browser — desktop, Android or
iPhone. To put it online, deploy the repo to Vercel (`vercel` or import
the repo at vercel.com) — no server or database is needed.

Your data is stored in the browser's localStorage on the device you use
it on, so it survives refreshes. There is no account or cloud sync yet.

---

# Current Progress

- [x] Development environment installed
- [x] Next.js project created
- [x] First webpage running
- [x] Project structure created
- [x] Mission Control Dashboard (net worth, monthly cashflow, 6-month
      cashflow chart, top spending, upcoming bills, recent transactions)
- [x] Money — accounts with add/edit/delete, search/filter/sort, persistent
      storage, automatic balance updates from transactions
- [x] Transactions — income/expense/transfer, edit/delete, search/filter/sort
- [x] Bills — add/edit/delete, due countdowns, mark-paid posts the expense
- [x] Portfolio — investments (gain/loss) and loans (record payment)
- [x] Plan — monthly budgets with live progress, savings goals
- [x] Atlas AI — spending insights, budget suggestions and a
      "Can I afford this?" check, all computed locally from your data
- [x] Mobile-first layout — bottom navigation on phones, sidebar on desktop

---

# Next Milestone

Bank sync and cloud sync — so balances update themselves and data
follows you across devices. Both need accounts/services Hari chooses
first.

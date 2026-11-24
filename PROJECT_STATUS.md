# WealthOS Project Status

## ✅ Completed

### Foundation
- [x] Next.js project created
- [x] Sidebar navigation (desktop) + bottom navigation with More sheet (phone)
- [x] Mobile-first responsive layout, touch-sized controls, safe-area handling
- [x] Black theme, RM formatting throughout

### Dashboard (Mission Control)
- [x] Dashboard home page
- [x] Net worth (cash + investments − loans)
- [x] Monthly income / expenses / cashflow / savings rate
- [x] 6-month cashflow chart (income vs expenses)
- [x] Top spending categories
- [x] Upcoming bills
- [x] Recent transactions
- [x] Quick actions to every section

### Money
- [x] Money page
- [x] Account cards
- [x] Money summary cards
- [x] Add Account modal
- [x] Bank dropdown (Malaysian banks + e-wallets)
- [x] Account Type dropdown
- [x] Dynamic account creation
- [x] Edit account
- [x] Delete account (with confirmation)
- [x] Persistent storage — accounts save to localStorage and survive refresh
- [x] Search accounts
- [x] Filter accounts by type
- [x] Sort accounts (name / highest / lowest balance)

### Transactions
- [x] Add transaction
- [x] Income
- [x] Expense
- [x] Transfer (moves money between two accounts)
- [x] Edit transaction
- [x] Delete transaction (with confirmation)
- [x] Transaction history
- [x] Search, filter by type, sort (newest / oldest / highest / lowest)
- [x] Automatic balance adjustments — adding, editing or deleting a
      transaction moves the linked account balance, and survives refresh

### Bills
- [x] Add / edit / delete bills
- [x] Due-day countdowns (due today / in Nd / overdue)
- [x] Mark paid — posts the expense and deducts it from the linked account
- [x] Due / paid / overdue summaries

### Investments
- [x] Stocks
- [x] Crypto
- [x] Gold
- [x] Property
- [x] Funds & other types
- [x] Invested vs current value, gain/loss in RM and %
- [x] Add / edit / delete investments

### Loans
- [x] Home loan
- [x] Car loan
- [x] Study loan
- [x] Personal & other loans
- [x] Record payment — reduces the balance and posts the expense
- [x] Add / edit / delete loans

### Plan (Budgets & Goals)
- [x] Per-category monthly budgets with live progress vs this month's spending
- [x] Savings goals with progress bars and add-savings
- [x] Add / edit / delete budgets and goals

### Atlas AI
- [x] AI financial assistant (computed locally from your own data — no API key)
- [x] Spending insights (net worth, cashflow, spending vs last month,
      biggest category and expense, bills due, budgets over limit,
      investments, loans)
- [x] Budget suggestions (3-month average + 10% buffer, one-tap apply)
- [x] Purchase affordability ("Can I afford this?" — cash, cashflow and
      3-month emergency buffer)

### Documents
- [x] Documents page — upload statements, salary slips and financial documents

---

## 📅 Planned / Not yet done

- [ ] Bank account sync (live balances from real banks — needs a banking
      aggregator and your approval; everything today is manual entry)
- [x] Recurring transactions (auto-posted income/expenses) — weekly/monthly
      rules on the Transactions page, with pause, Post now and cloud sync
      (built 2026-11-24, not yet pushed/deployed)
- [x] CSV export of transactions on the Transactions page (built 2026-11-24,
      not yet pushed/deployed)
- [ ] CSV / bank-statement import on the Transactions page
- [ ] Push notifications for bills due — Firebase project "wealthos"
      (wealthos-4dc7f) created 2026-11-24 with FCM enabled; the in-app
      notification wiring is still to build
- [ ] Native Android / iOS app (the web app is mobile-first and installable
      to the home screen; a store app needs Apple/Google developer accounts)
- [ ] Cloud sync across devices (data currently lives in the browser's
      localStorage on each device)

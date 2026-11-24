import {
  billStatus,
  calculateFinancialHealth,
  currentMonthKey,
  formatRM,
  monthlyTotals,
  netWorth,
  safeToSpendMetrics,
  spendingByCategory,
  totalCreditCardDebt,
  totalLiquidCash,
} from "../finance";
import { parseNaturalEntry, type ParsedQuickEntry } from "../naturalLanguage";
import {
  checkAffordability,
  type FinanceSnapshot,
} from "./insights";

export interface AtlasChatReply {
  text: string;
  suggestedLog?: ParsedQuickEntry;
}

/**
 * Local conversational intelligence for Atlas AI.
 * Works 100% offline with zero API keys, answering questions directly from the
 * user's live accounts, transactions, bills, budgets, investments, and loans.
 */
export function answerAtlasQuestion(
  question: string,
  data: FinanceSnapshot
): AtlasChatReply {
  const q = question.trim();
  const lower = q.toLowerCase();

  // 1. Direct log command ("log RM 18 nasi lemak Maybank" or "spent 24 grab tng")
  if (/^(log|add|record|spent|paid|received|earned)\b/i.test(lower)) {
    const parsed = parseNaturalEntry(q, data.accounts);
    if (parsed && parsed.amount) {
      const accName =
        data.accounts.find((a) => a.id === parsed.accountId)?.bank ??
        data.accounts[0]?.bank ??
        "your default account";
      return {
        text: `Ready to log a ${parsed.type.toLowerCase()} of ${formatRM(
          parsed.amount
        )} under ${parsed.category} (${accName}). Tap "Confirm & Log" below to save it immediately.`,
        suggestedLog: {
          ...parsed,
          accountId: parsed.accountId ?? data.accounts[0]?.id ?? null,
        },
      };
    }
  }

  // 2. Affordability check ("can i afford 2500" / "buy 1200 phone")
  if (/(afford|buy|purchase)/i.test(lower)) {
    const match = lower.match(/(?:rm|\$|sgd|usd)?\s*(\d+(?:,\d{3})*(?:\.\d{1,2})?)/);
    if (match) {
      const amount = Number(match[1].replace(/,/g, ""));
      if (!isNaN(amount) && amount > 0) {
        const verdict = checkAffordability(amount, data);
        return {
          text: `${verdict.headline}. ${verdict.reasons.join(" ")}`,
        };
      }
    }
  }

  const month = monthlyTotals(data.transactions, currentMonthKey());
  const worth = netWorth(data.accounts, data.investments, data.loans);
  const cash = totalLiquidCash(data.accounts);
  const cardDebt = totalCreditCardDebt(data.accounts);
  const safe = safeToSpendMetrics(data.accounts, data.bills);
  const health = calculateFinancialHealth(
    data.accounts,
    data.transactions,
    data.bills,
    data.investments,
    data.loans
  );

  // 3. Safe to spend / daily budget
  if (/(safe|today|daily|left to spend)/i.test(lower)) {
    return {
      text: `You can safely spend ${formatRM(safe.perDay)}/day for the remaining ${safe.daysRemaining} days of this month. That's based on ${formatRM(
        safe.totalCash
      )} liquid cash minus ${formatRM(safe.unpaidBillsTotal)} in unpaid bills.`,
    };
  }

  // 4. Net worth / wealth / assets
  if (/(net worth|worth|wealth|total money|how much do i have)/i.test(lower)) {
    const invested = data.investments.reduce((s, i) => s + i.currentValue, 0);
    const loansTotal = data.loans.reduce((s, l) => s + l.balance, 0);
    return {
      text: `Your Net Worth is ${formatRM(worth)} — made up of ${formatRM(
        cash
      )} liquid cash and ${formatRM(invested)} in investments, minus ${formatRM(
        loansTotal
      )} in loans${cardDebt > 0 ? ` and ${formatRM(cardDebt)} in credit card balances` : ""}.`,
    };
  }

  // 5. Specific category spending ("how much on food", "groceries", "transport", etc.)
  const byCategory = spendingByCategory(data.transactions, currentMonthKey());
  const matchedCat = byCategory.find((c) =>
    lower.includes(c.category.toLowerCase())
  );
  if (matchedCat) {
    const share =
      month.expenses > 0
        ? Math.round((matchedCat.amount / month.expenses) * 100)
        : 0;
    return {
      text: `You've spent ${formatRM(matchedCat.amount)} on ${
        matchedCat.category
      } this month — that's ${share}% of your total monthly spending (${formatRM(
        month.expenses
      )}).`,
    };
  }

  // 6. Bills / due
  if (/(bill|due|overdue|utilities)/i.test(lower)) {
    const unpaid = data.bills.filter((b) => billStatus(b) !== "paid");
    if (unpaid.length === 0) {
      return {
        text: "All of your recurring bills for this month are already paid. Nice work!",
      };
    }
    const list = unpaid
      .map((b) => `${b.name} (${formatRM(b.amount)}, day ${b.dueDay})`)
      .join(", ");
    return {
      text: `You have ${unpaid.length} unpaid bill${
        unpaid.length === 1 ? "" : "s"
      } totalling ${formatRM(safe.unpaidBillsTotal)}: ${list}.`,
    };
  }

  // 7. Debt / credit card / loans
  if (/(debt|loan|credit card|owe)/i.test(lower)) {
    const loansTotal = data.loans.reduce((s, l) => s + l.balance, 0);
    const monthlyLoan = data.loans.reduce((s, l) => s + l.monthlyPayment, 0);
    if (loansTotal === 0 && cardDebt === 0) {
      return {
        text: "You currently have zero recorded loans or credit card balances. You're debt-free!",
      };
    }
    return {
      text: `Total debt is ${formatRM(loansTotal + cardDebt)} (${formatRM(
        loansTotal
      )} in loans at ${formatRM(monthlyLoan)}/mo${
        cardDebt > 0 ? ` + ${formatRM(cardDebt)} on credit cards` : ""
      }). Check the Debt Payoff Simulator on the Portfolio page to compare Snowball vs Avalanche.`,
    };
  }

  // 8. Save more / health score / advice
  if (/(save|score|health|advice|tip|improve|spend)/i.test(lower)) {
    const top = byCategory[0];
    return {
      text: `Your Financial Health Score is ${health.score}/100 (${health.grade}). Savings rate this month is ${month.savingsRate.toFixed(
        0
      )}% with ${health.emergencyMonths.toFixed(1)} months of cash runway.${
        top
          ? ` Your top expense is ${top.category} (${formatRM(
              top.amount
            )}) — trimming it by 15% would save ${formatRM(
              top.amount * 0.15
            )}/month.`
          : ""
      } ${health.summary}`,
    };
  }

  // Default overview reply
  return {
    text: `Here's your live snapshot: Net Worth ${formatRM(
      worth
    )}, monthly cashflow ${formatRM(month.cashflow)} (${month.savingsRate.toFixed(
      0
    )}% savings rate), and ${formatRM(
      safe.perDay
    )}/day safe to spend. Try asking "Can I afford RM 1500?", "Which bills are due?", or "Log RM 18 nasi lemak Maybank".`,
  };
}

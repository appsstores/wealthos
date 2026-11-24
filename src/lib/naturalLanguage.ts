import type { Account } from "../types/account";
import type { TransactionType } from "../types/transaction";
import type { TaxReliefCategory } from "../types/malaysia";

export interface ParsedQuickEntry {
  type: TransactionType;
  amount: number | null;
  category: string;
  accountId: string | null;
  note: string;
  taxReliefTag?: TaxReliefCategory;
}

const EXPENSE_KEYWORDS: { category: string; words: string[]; tax?: TaxReliefCategory }[] = [
  {
    category: "Food",
    words: [
      "food", "lunch", "dinner", "breakfast", "nasi", "mamak", "kopi", "coffee",
      "cafe", "starbucks", "zus", "tealive", "mcd", "kfc", "burger", "pizza",
      "makan", "restaurant", "grabfood", "foodpanda", "roti", "tea", "snack",
    ],
  },
  {
    category: "Groceries",
    words: ["grocery", "groceries", "jaya grocer", "mydin", "lotus", "aeon", "99 speedmart", "speedmart", "village grocer", "supermarket", "market"],
  },
  {
    category: "Fuel",
    words: ["fuel", "petrol", "petronas", "shell", "setel", "bhp", "caltex", "diesel", "ron95", "ron97"],
  },
  {
    category: "Transport",
    words: ["grab", "uber", "taxi", "mrt", "lrt", "ktm", "toll", "tng", "parking", "bus", "train", "rapidkl", "airasia", "flight"],
  },
  {
    category: "Bills",
    words: ["tnb", "electric", "electricity", "water", "syabas", "air selangor", "unifi", "time", "maxis", "celcom", "digi", "umobile", "rent", "sewa", "indah water", "bill", "wifi"],
  },
  {
    category: "Shopping",
    words: ["shopee", "lazada", "uniqlo", "zara", "h&m", "shopping", "clothes", "shoes", "bag", "laptop", "phone", "gadget", "ikea"],
    tax: "Lifestyle",
  },
  {
    category: "Healthcare",
    words: ["clinic", "hospital", "doctor", "dental", "dentist", "pharmacy", "watsons", "guardian", "medicine", "checkup", "medical", "vitamin"],
    tax: "Medical",
  },
  {
    category: "Insurance",
    words: ["insurance", "takaful", "prudential", "aia", "great eastern", "allianz", "etiqa"],
    tax: "EPF & Life Insurance",
  },
  {
    category: "Education",
    words: ["course", "udemy", "book", "books", "tuition", "class", "university", "exam", "school", "popular", "kinokuniya"],
    tax: "Education",
  },
  {
    category: "Entertainment",
    words: ["movie", "gsc", "tgv", "cinema", "game", "steam", "ps5", "concert", "karaoke", "bowling", "gym", "badminton", "futsal"],
  },
  {
    category: "Subscriptions",
    words: ["netflix", "spotify", "youtube", "icloud", "chatgpt", "claude", "adobe", "subscription", "disney", "apple one"],
  },
  {
    category: "Travel",
    words: ["hotel", "airbnb", "agoda", "booking", "holiday", "vacation", "trip"],
  },
  {
    category: "Gifts",
    words: ["gift", "present", "angpau", "duit raya", "birthday", "donation", "sedekah", "zakat"],
  },
];

const INCOME_KEYWORDS: { category: string; words: string[] }[] = [
  { category: "Salary", words: ["salary", "gaji", "paycheck", "payroll", "wage"] },
  { category: "Bonus", words: ["bonus", "commission", "incentive"] },
  { category: "Freelance", words: ["freelance", "client", "project", "side hustle", "gig"] },
  { category: "Dividend", words: ["dividend", "dividen", "asb", "epf", "kwsp", "hibah"] },
  { category: "Interest", words: ["interest", "profit", "fd", "cashback", "rebate"] },
  { category: "Refund", words: ["refund", "reimburse", "reimbursement", "claim"] },
];

/**
 * Safely evaluate simple arithmetic expressions like "12.50+6.50" or "3*15".
 * Never uses eval().
 */
export function evaluateSimpleMath(input: string): number | null {
  const cleaned = input.replace(/,/g, "").replace(/\s+/g, "");
  if (!cleaned) return null;
  if (/^\d+(\.\d+)?$/.test(cleaned)) {
    const val = Number(cleaned);
    return isNaN(val) ? null : val;
  }
  if (!/^[\d.+*/-]+$/.test(cleaned)) return null;

  // Tokenize numbers and + - * / operators.
  const tokens = cleaned.match(/(\d+(?:\.\d+)?|[+\-*/])/g);
  if (!tokens || tokens.length < 3) return null;

  // Pass 1: * and /
  const pass1: (number | string)[] = [];
  let i = 0;
  while (i < tokens.length) {
    const tok = tokens[i];
    if ((tok === "*" || tok === "/") && pass1.length > 0 && i + 1 < tokens.length) {
      const left = Number(pass1.pop());
      const right = Number(tokens[i + 1]);
      if (isNaN(left) || isNaN(right) || (tok === "/" && right === 0)) return null;
      pass1.push(tok === "*" ? left * right : left / right);
      i += 2;
    } else {
      const n = Number(tok);
      pass1.push(isNaN(n) ? tok : n);
      i += 1;
    }
  }

  // Pass 2: + and -
  if (typeof pass1[0] !== "number") return null;
  let result = pass1[0];
  for (let j = 1; j < pass1.length; j += 2) {
    const op = pass1[j];
    const rhs = pass1[j + 1];
    if (typeof rhs !== "number") return null;
    if (op === "+") result += rhs;
    else if (op === "-") result -= rhs;
    else return null;
  }

  return isFinite(result) && result > 0 ? Math.round(result * 100) / 100 : null;
}

/**
 * Parse natural language finance logs like:
 * - "RM 18.50 nasi lemak Maybank"
 * - "Grab 24 TnG"
 * - "Salary 6000 CIMB"
 * - "Gym membership 150"
 */
export function parseNaturalEntry(
  raw: string,
  accounts: Account[]
): ParsedQuickEntry | null {
  const text = raw.trim();
  if (!text) return null;
  const lower = text.toLowerCase();

  // Extract first number / currency figure (e.g. RM 18.50, $24, 6000)
  const numMatch = text.match(/(?:rm|myr|sgd|usd|gbp|eur|\$|£|€)?\s*(\d+(?:,\d{3})*(?:\.\d{1,2})?)/i);
  const amount = numMatch ? Number(numMatch[1].replace(/,/g, "")) : null;

  // Determine Income vs Expense
  let type: TransactionType = "Expense";
  let category = "Food";
  let taxReliefTag: TaxReliefCategory | undefined;

  let matchedIncome = false;
  for (const rule of INCOME_KEYWORDS) {
    if (rule.words.some((w) => lower.includes(w))) {
      type = "Income";
      category = rule.category;
      matchedIncome = true;
      break;
    }
  }

  if (!matchedIncome) {
    if (/\b(received|earned|got paid|income)\b/.test(lower)) {
      type = "Income";
      category = "Others";
    } else {
      category = "Others";
      for (const rule of EXPENSE_KEYWORDS) {
        if (rule.words.some((w) => lower.includes(w))) {
          category = rule.category;
          taxReliefTag = rule.tax;
          break;
        }
      }
      if (/\b(gym|badminton|futsal|sports|running|racket)\b/.test(lower)) {
        taxReliefTag = "Sports";
      } else if (/\b(sspn)\b/.test(lower)) {
        taxReliefTag = "SSPN";
      } else if (/\b(taska|tadika|childcare|kindergarten)\b/.test(lower)) {
        taxReliefTag = "Childcare";
      }
    }
  }

  // Match account name (including shortcuts like "tng", "mbb", "pbb", "hlb")
  const ACCOUNT_ALIASES: Record<string, string[]> = {
    "touch 'n go ewallet": ["tng", "touch n go", "touch 'n go", "ewallet"],
    maybank: ["maybank", "mbb", "mae"],
    cimb: ["cimb"],
    "public bank": ["public bank", "pbb", "pb"],
    rhb: ["rhb"],
    "hong leong bank": ["hong leong", "hlb"],
    gxbank: ["gxbank", "gx"],
    grabpay: ["grabpay"],
    boost: ["boost"],
    bigpay: ["bigpay"],
    wise: ["wise"],
    cash: ["cash", "tunai"],
  };

  let matchedAccountId: string | null = null;
  for (const acc of accounts) {
    const bankLower = acc.bank.toLowerCase();
    const aliases = ACCOUNT_ALIASES[bankLower] ?? [bankLower];
    if (aliases.some((alias) => lower.includes(alias))) {
      matchedAccountId = acc.id;
      break;
    }
  }

  // Clean note by stripping leading currency/amount token
  const cleanedNote = text
    .replace(/(?:rm|myr|sgd|usd|gbp|eur|\$|£|€)?\s*\d+(?:,\d{3})*(?:\.\d{1,2})?/i, "")
    .replace(/\b(spent|paid|for|at|from|using|via|on)\b/gi, "")
    .replace(/\s+/g, " ")
    .trim();

  return {
    type,
    amount: amount && !isNaN(amount) && amount > 0 ? amount : null,
    category,
    accountId: matchedAccountId,
    note: cleanedNote || text,
    taxReliefTag,
  };
}

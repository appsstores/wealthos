// Brand colours for banks / wallets shown in the Money tab and on the
// Overview page. Each entry is a logo-style badge: the bank's brand colour
// with its initials. Full class names are written out literally so Tailwind
// picks them up. Unknown banks fall back to a neutral badge with initials
// taken from the bank name.

export type BankBrand = {
  short: string;
  badge: string;
  hover: string;
};

const BRANDS: Record<string, { short: string; badge: string; hover: string }> = {
  Maybank: {
    short: "M",
    badge: "bg-[#FFC629] text-black",
    hover: "hover:border-[#FFC629]",
  },
  CIMB: {
    short: "CIMB",
    badge: "bg-[#E4022B] text-white",
    hover: "hover:border-[#E4022B]",
  },
  "Public Bank": {
    short: "PB",
    badge: "bg-[#C8102E] text-white",
    hover: "hover:border-[#C8102E]",
  },
  RHB: {
    short: "RHB",
    badge: "bg-[#005EB8] text-white",
    hover: "hover:border-[#005EB8]",
  },
  "Hong Leong Bank": {
    short: "HL",
    badge: "bg-[#003087] text-white",
    hover: "hover:border-[#003087]",
  },
  AmBank: {
    short: "AM",
    badge: "bg-[#ED1C24] text-white",
    hover: "hover:border-[#ED1C24]",
  },
  "Bank Islam": {
    short: "BI",
    badge: "bg-[#00843D] text-white",
    hover: "hover:border-[#00843D]",
  },
  "Bank Muamalat": {
    short: "BM",
    badge: "bg-[#007A5E] text-white",
    hover: "hover:border-[#007A5E]",
  },
  OCBC: {
    short: "OCBC",
    badge: "bg-[#E30613] text-white",
    hover: "hover:border-[#E30613]",
  },
  UOB: {
    short: "UOB",
    badge: "bg-[#003D7A] text-white",
    hover: "hover:border-[#003D7A]",
  },
  "Alliance Bank": {
    short: "AB",
    badge: "bg-[#0091DA] text-white",
    hover: "hover:border-[#0091DA]",
  },
  "Affin Bank": {
    short: "AF",
    badge: "bg-[#005BAA] text-white",
    hover: "hover:border-[#005BAA]",
  },
  BSN: {
    short: "BSN",
    badge: "bg-[#0057A8] text-white",
    hover: "hover:border-[#0057A8]",
  },
  "Touch 'n Go eWallet": {
    short: "TnG",
    badge: "bg-[#4A90E2] text-white",
    hover: "hover:border-[#4A90E2]",
  },
  Boost: {
    short: "Bo",
    badge: "bg-[#EE2C24] text-white",
    hover: "hover:border-[#EE2C24]",
  },
  GrabPay: {
    short: "Gr",
    badge: "bg-[#00B14F] text-white",
    hover: "hover:border-[#00B14F]",
  },
  BigPay: {
    short: "BP",
    badge: "bg-[#0F2A6B] text-white",
    hover: "hover:border-[#0F2A6B]",
  },
  Cash: {
    short: "RM",
    badge: "bg-[#15803D] text-white",
    hover: "hover:border-[#15803D]",
  },
  Wise: {
    short: "W",
    badge: "bg-[#9FE870] text-black",
    hover: "hover:border-[#9FE870]",
  },
};

function initialsFor(name: string): string {
  const words = name
    .replace(/[^A-Za-z0-9 ]/g, " ")
    .split(" ")
    .filter(Boolean);
  if (words.length === 0) return "?";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

export function getBankBrand(bank: string): BankBrand {
  const known = BRANDS[bank];
  if (known) return known;
  return {
    short: initialsFor(bank),
    badge: "bg-neutral-700 text-white",
    hover: "hover:border-neutral-500",
  };
}

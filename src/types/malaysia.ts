export type TaxReliefCategory =
  | "Lifestyle"
  | "Sports"
  | "Medical"
  | "Education"
  | "EPF & Life Insurance"
  | "SSPN"
  | "Childcare"
  | "EV & Green";

export interface TaxReliefRule {
  category: TaxReliefCategory;
  capRM: number;
  examples: string;
}

export const LHDN_RELIEF_RULES: TaxReliefRule[] = [
  {
    category: "Lifestyle",
    capRM: 2500,
    examples: "Books, phone/laptop/tablet, internet bill, courses",
  },
  {
    category: "Sports",
    capRM: 1000,
    examples: "Gym membership, sports gear, court fees, races",
  },
  {
    category: "Medical",
    capRM: 10000,
    examples: "Serious illness, full checkup, dental, vaccination, mental health",
  },
  {
    category: "Education",
    capRM: 7000,
    examples: "Self upskilling, degree/masters, professional certs",
  },
  {
    category: "EPF & Life Insurance",
    capRM: 7000,
    examples: "Voluntary EPF top-up & life insurance/takaful premiums",
  },
  {
    category: "SSPN",
    capRM: 8000,
    examples: "Net annual deposit into SSPN-i / SSPN Prime",
  },
  {
    category: "Childcare",
    capRM: 3000,
    examples: "Registered TASKA / TADIKA childcare fees",
  },
  {
    category: "EV & Green",
    capRM: 2500,
    examples: "EV charging facility installation / subscription",
  },
];

export interface MalaysiaWealthState {
  enabled: boolean;
  /** EPF / KWSP 3-account structure */
  epfPersaraan: number;
  epfSejahtera: number;
  epfFleksibel: number;
  epfDividendRate: number;
  includeEpfInNetWorth: boolean;
  /** ASB / ASM / Tabung Haji */
  asbBalance: number;
  asmBalance: number;
  tabungHajiBalance: number;
  asbDividendRate: number;
  includeAsbInNetWorth: boolean;
  /** Private Retirement Scheme */
  prsGrowth: number;
  prsConservative: number;
  includePrsInNetWorth: boolean;
  /** Manual extra LHDN relief claims per category for current tax year */
  manualTaxClaims: Partial<Record<TaxReliefCategory, number>>;
  /** Estimated marginal tax bracket % (e.g., 11, 19, 25) */
  marginalTaxRate: number;
}

export function defaultMalaysiaWealth(): MalaysiaWealthState {
  return {
    enabled: true,
    epfPersaraan: 0,
    epfSejahtera: 0,
    epfFleksibel: 0,
    epfDividendRate: 5.5,
    includeEpfInNetWorth: false,
    asbBalance: 0,
    asmBalance: 0,
    tabungHajiBalance: 0,
    asbDividendRate: 5.25,
    includeAsbInNetWorth: false,
    prsGrowth: 0,
    prsConservative: 0,
    includePrsInNetWorth: false,
    manualTaxClaims: {},
    marginalTaxRate: 11,
  };
}

export interface CustomCategories {
  expense: string[];
  income: string[];
}

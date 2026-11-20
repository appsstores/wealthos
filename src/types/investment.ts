export type InvestmentType =
  | "Stocks"
  | "Crypto"
  | "Gold"
  | "Property"
  | "Fund"
  | "Other";

export interface Investment {
  id: string;
  name: string;
  type: InvestmentType;
  /** Amount originally put in. */
  invested: number;
  /** Current value. */
  currentValue: number;
}

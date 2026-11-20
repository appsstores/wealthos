export type LoanType =
  | "Home Loan"
  | "Car Loan"
  | "Study Loan"
  | "Personal Loan"
  | "Other";

export interface Loan {
  id: string;
  name: string;
  type: LoanType;
  /** Remaining balance owed. */
  balance: number;
  monthlyPayment: number;
  /** Annual interest rate in percent, e.g. 4.2. */
  interestRate: number;
}

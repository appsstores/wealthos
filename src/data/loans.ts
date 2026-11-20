import { Loan } from "../types/loan";

/** Starter loans — editable and deletable in the app. */
export const defaultLoans: Loan[] = [
  {
    id: "loan-ptptn",
    name: "PTPTN Study Loan",
    type: "Study Loan",
    balance: 12000,
    monthlyPayment: 250,
    interestRate: 1,
  },
  {
    id: "loan-car",
    name: "Car Loan — Myvi",
    type: "Car Loan",
    balance: 28500,
    monthlyPayment: 650,
    interestRate: 4.2,
  },
];

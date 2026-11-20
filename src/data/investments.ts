import { Investment } from "../types/investment";

/** Starter investments — editable and deletable in the app. */
export const defaultInvestments: Investment[] = [
  {
    id: "inv-asb",
    name: "ASB",
    type: "Fund",
    invested: 4800,
    currentValue: 5000,
  },
  {
    id: "inv-maybank",
    name: "Maybank Shares",
    type: "Stocks",
    invested: 2500,
    currentValue: 2730,
  },
  {
    id: "inv-bitcoin",
    name: "Bitcoin",
    type: "Crypto",
    invested: 1000,
    currentValue: 940,
  },
];

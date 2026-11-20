import { Bill } from "../types/bill";

/** Starter bills — editable and deletable in the app. */
export const defaultBills: Bill[] = [
  {
    id: "bill-tnb",
    name: "TNB Electricity",
    category: "Bills",
    amount: 85,
    dueDay: 15,
    accountId: "maybank-savings",
    paidMonth: null,
    isRecurring: true,
  },
  {
    id: "bill-unifi",
    name: "Unifi Internet",
    category: "Subscriptions",
    amount: 129,
    dueDay: 20,
    accountId: "cimb-current",
    paidMonth: null,
    isRecurring: true,
  },
  {
    id: "bill-water",
    name: "Water Bill",
    category: "Bills",
    amount: 22,
    dueDay: 10,
    accountId: "maybank-savings",
    paidMonth: null,
    isRecurring: true,
  },
];

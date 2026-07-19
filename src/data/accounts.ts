import { Account } from "../types/account";

export const defaultAccounts: Account[] = [
  {
    id: crypto.randomUUID(),
    bank: "Maybank",
    accountType: "Savings",
    balance: 8250.45,
  },
  {
    id: crypto.randomUUID(),
    bank: "CIMB",
    accountType: "Current",
    balance: 1542.8,
  },
  {
    id: crypto.randomUUID(),
    bank: "Touch 'n Go eWallet",
    accountType: "E-Wallet",
    balance: 352.2,
  },
  {
    id: crypto.randomUUID(),
    bank: "Cash",
    accountType: "Wallet",
    balance: 180,
  },
];
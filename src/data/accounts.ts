import { Account } from "../types/account";

export const defaultAccounts: Account[] = [
  {
    id: "maybank-savings",
    bank: "Maybank",
    accountType: "Savings",
    balance: 8250.45,
  },
  {
    id: "cimb-current",
    bank: "CIMB",
    accountType: "Current",
    balance: 1542.8,
  },
  {
    id: "tng-ewallet",
    bank: "Touch 'n Go eWallet",
    accountType: "E-Wallet",
    balance: 352.2,
  },
  {
    id: "cash-wallet",
    bank: "Cash",
    accountType: "Wallet",
    balance: 180,
  },
];
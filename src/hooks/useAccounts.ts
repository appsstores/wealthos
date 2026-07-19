"use client";

import { useEffect, useState } from "react";
import { Account } from "../types/account";
import {
  loadAccounts,
  saveAccounts,
} from "../lib/storage";

export function useAccounts() {
  const [accounts, setAccounts] = useState<Account[]>([]);

  useEffect(() => {
    setAccounts(loadAccounts());
  }, []);

  useEffect(() => {
    saveAccounts(accounts);
  }, [accounts]);

  function addAccount(account: Account) {
    setAccounts((prev) => [...prev, account]);
  }

  function updateAccount(account: Account) {
    setAccounts((prev) =>
      prev.map((a) =>
        a.id === account.id ? account : a
      )
    );
  }

  function deleteAccount(id: string) {
    setAccounts((prev) =>
      prev.filter((a) => a.id !== id)
    );
  }

  return {
    accounts,
    addAccount,
    updateAccount,
    deleteAccount,
    setAccounts,
  };
}
"use client";

import { useEffect, useRef, useState } from "react";
import { Account } from "../types/account";
import {
  loadAccounts,
  saveAccounts,
} from "../lib/storage";

export function useAccounts() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const loaded = useRef(false);

  useEffect(() => {
    // Hydrating from localStorage after mount is the intended use of
    // this effect: the server render has no access to stored data.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setAccounts(loadAccounts());
    loaded.current = true;
  }, []);

  useEffect(() => {
    // Don't save the empty initial state before loading — that would
    // wipe the user's saved accounts on mount.
    if (!loaded.current) return;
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
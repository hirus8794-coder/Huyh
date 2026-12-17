import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  BankAccount,
  convertCurrency,
  CURRENCY_OPTIONS,
  CurrencyCode,
  DEFAULT_ZERO_ACCOUNTS,
  LedgerTransaction,
  TransactionAction,
} from '../types/hub';

const ACTIVE_PROFILE_KEY = 'wbh_active_profile_v3';
const PROFILES_LIST_KEY = 'wbh_profiles_v3';

function profileSlug(name: string): string {
  return encodeURIComponent(name.trim().toLowerCase());
}

function accountsKey(name: string): string {
  return `wbh_v3_${profileSlug(name)}_accounts`;
}

function seededKey(name: string): string {
  return `wbh_v3_${profileSlug(name)}_seeded`;
}

function transactionsKey(name: string): string {
  return `wbh_v3_${profileSlug(name)}_transactions`;
}

function currencyKey(name: string): string {
  return `wbh_v3_${profileSlug(name)}_currency`;
}

function loadActiveProfile(): string {
  try {
    return localStorage.getItem(ACTIVE_PROFILE_KEY) || '';
  } catch {
    return '';
  }
}

function loadSavedProfiles(): string[] {
  try {
    const raw = localStorage.getItem(PROFILES_LIST_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((p): p is string => typeof p === 'string' && p.trim().length > 0);
  } catch {
    return [];
  }
}

function loadStoredAccounts(profileName: string): BankAccount[] {
  if (!profileName) return [];
  try {
    const isSeeded = localStorage.getItem(seededKey(profileName)) === '1';
    const raw = localStorage.getItem(accountsKey(profileName));
    if (!raw) {
      localStorage.setItem(seededKey(profileName), '1');
      return DEFAULT_ZERO_ACCOUNTS.map((a) => ({ ...a }));
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      localStorage.setItem(seededKey(profileName), '1');
      return DEFAULT_ZERO_ACCOUNTS.map((a) => ({ ...a }));
    }
    if (parsed.length === 0 && !isSeeded) {
      localStorage.setItem(seededKey(profileName), '1');
      return DEFAULT_ZERO_ACCOUNTS.map((a) => ({ ...a }));
    }
    return parsed
      .filter(
        (item): item is Record<string, unknown> =>
          typeof item === 'object' && item !== null
      )
      .map((item, idx) => {
        const curr = CURRENCY_OPTIONS.includes(item.currency as CurrencyCode)
          ? (item.currency as CurrencyCode)
          : 'LKR';
        return {
          id:
            typeof item.id === 'string' && item.id
              ? item.id
              : `acct-${idx}-${Date.now()}`,
          name:
            typeof item.name === 'string' && item.name
              ? item.name
              : 'Bank Account',
          country:
            typeof item.country === 'string' && item.country
              ? item.country
              : 'Sri Lanka',
          countryCode:
            typeof item.countryCode === 'string' && item.countryCode
              ? item.countryCode
              : 'LK',
          currency: curr,
          balance:
            typeof item.balance === 'number' && Number.isFinite(item.balance)
              ? item.balance
              : 0,
          accountNumber:
            typeof item.accountNumber === 'string' && item.accountNumber
              ? item.accountNumber
              : 'Primary Account',
        };
      });
  } catch {
    return DEFAULT_ZERO_ACCOUNTS.map((a) => ({ ...a }));
  }
}

function loadStoredTransactions(profileName: string): LedgerTransaction[] {
  if (!profileName) return [];
  try {
    const raw = localStorage.getItem(transactionsKey(profileName));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is Record<string, unknown> =>
          typeof item === 'object' && item !== null
      )
      .map((item, idx) => ({
        id: typeof item.id === 'string' ? item.id : `tx-${idx}-${Date.now()}`,
        action:
          item.action === 'deposit' ||
          item.action === 'withdraw' ||
          item.action === 'transfer'
            ? item.action
            : 'deposit',
        title: typeof item.title === 'string' ? item.title : 'Transaction',
        reference: typeof item.reference === 'string' ? item.reference : '',
        detail: typeof item.detail === 'string' ? item.detail : '',
        amount:
          typeof item.amount === 'number' && Number.isFinite(item.amount)
            ? item.amount
            : 0,
        currency: CURRENCY_OPTIONS.includes(item.currency as CurrencyCode)
          ? (item.currency as CurrencyCode)
          : 'LKR',
        kind: item.kind === 'in' ? 'in' : 'out',
        date:
          typeof item.date === 'string'
            ? item.date
            : new Date().toLocaleString(),
        timestamp:
          typeof item.timestamp === 'number' ? item.timestamp : Date.now(),
      }));
  } catch {
    return [];
  }
}

function loadPortfolioCurrency(profileName: string): CurrencyCode {
  if (!profileName) return 'LKR';
  try {
    const raw = localStorage.getItem(currencyKey(profileName));
    if (raw && CURRENCY_OPTIONS.includes(raw as CurrencyCode)) {
      return raw as CurrencyCode;
    }
  } catch {
    // Ignore
  }
  return 'LKR';
}

export function useWorldBankHub(ratesPerUsd: Record<CurrencyCode, number>) {
  const [activeProfile, setActiveProfile] = useState<string>(() =>
    loadActiveProfile()
  );
  const [savedProfiles, setSavedProfiles] = useState<string[]>(() =>
    loadSavedProfiles()
  );
  const [accounts, setAccounts] = useState<BankAccount[]>(() =>
    loadStoredAccounts(loadActiveProfile())
  );
  const [transactions, setTransactions] = useState<LedgerTransaction[]>(() =>
    loadStoredTransactions(loadActiveProfile())
  );
  const [portfolioCurrency, setPortfolioCurrency] = useState<CurrencyCode>(() =>
    loadPortfolioCurrency(loadActiveProfile())
  );

  useEffect(() => {
    if (!activeProfile) return;
    try {
      localStorage.setItem(accountsKey(activeProfile), JSON.stringify(accounts));
    } catch {
      // Ignore quota errors
    }
  }, [activeProfile, accounts]);

  useEffect(() => {
    if (!activeProfile) return;
    try {
      localStorage.setItem(
        transactionsKey(activeProfile),
        JSON.stringify(transactions)
      );
    } catch {
      // Ignore quota errors
    }
  }, [activeProfile, transactions]);

  useEffect(() => {
    if (!activeProfile) return;
    try {
      localStorage.setItem(currencyKey(activeProfile), portfolioCurrency);
    } catch {
      // Ignore quota errors
    }
  }, [activeProfile, portfolioCurrency]);

  const enterProfile = useCallback(
    (rawName: string): { ok: boolean; error?: string } => {
      const trimmed = rawName.trim();
      if (!trimmed) {
        return { ok: false, error: 'Please enter your name.' };
      }

      // Match existing profile case-insensitively if present
      const existing = savedProfiles.find(
        (p) => p.toLowerCase() === trimmed.toLowerCase()
      );
      const targetName = existing || trimmed;

      try {
        localStorage.setItem(ACTIVE_PROFILE_KEY, targetName);
        if (!existing) {
          const nextProfiles = [targetName, ...savedProfiles];
          localStorage.setItem(PROFILES_LIST_KEY, JSON.stringify(nextProfiles));
          setSavedProfiles(nextProfiles);
        }
      } catch {
        // Ignore storage errors
      }

      setActiveProfile(targetName);
      setAccounts(loadStoredAccounts(targetName));
      setTransactions(loadStoredTransactions(targetName));
      setPortfolioCurrency(loadPortfolioCurrency(targetName));
      return { ok: true };
    },
    [savedProfiles]
  );

  const exitProfile = useCallback(() => {
    try {
      localStorage.removeItem(ACTIVE_PROFILE_KEY);
    } catch {
      // Ignore
    }
    setActiveProfile('');
  }, []);

  const totalPortfolioBalance = useMemo(() => {
    return accounts.reduce(
      (sum, acc) =>
        sum +
        convertCurrency(acc.balance, acc.currency, portfolioCurrency, ratesPerUsd),
      0
    );
  }, [accounts, portfolioCurrency, ratesPerUsd]);

  const addAccount = useCallback(
    (params: {
      name: string;
      country: string;
      countryCode: string;
      currency: CurrencyCode;
      openingBalance: number;
      accountNumber?: string;
    }): { ok: boolean; accountId?: string; message: string } => {
      const name = params.name.trim();
      const country = params.country.trim();
      const code = params.countryCode.trim().toUpperCase().slice(0, 3) || 'INT';
      if (!name || !country) {
        return {
          ok: false,
          message: 'Please enter the bank name and country.',
        };
      }
      if (!Number.isFinite(params.openingBalance) || params.openingBalance < 0) {
        return {
          ok: false,
          message: 'Enter a valid opening balance (0 or greater).',
        };
      }

      const cleanAcctNum = params.accountNumber?.trim() || 'Primary Account';
      const newId = `acct-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

      const newAccount: BankAccount = {
        id: newId,
        name,
        country,
        countryCode: code,
        currency: params.currency,
        balance: Number(params.openingBalance.toFixed(2)),
        accountNumber: cleanAcctNum,
      };

      setAccounts((prev) => [...prev, newAccount]);

      if (params.openingBalance > 0) {
        const now = Date.now();
        const tx: LedgerTransaction = {
          id: `tx-${now}-open`,
          action: 'deposit',
          title: 'Opening Balance',
          reference: 'Account opened',
          detail: name,
          amount: Number(params.openingBalance.toFixed(2)),
          currency: params.currency,
          kind: 'in',
          date: new Date(now).toLocaleString(),
          timestamp: now,
        };
        setTransactions((prev) => [tx, ...prev]);
      }

      return {
        ok: true,
        accountId: newId,
        message: `${name} account added.`,
      };
    },
    []
  );

  const removeAccount = useCallback(
    (id: string): { ok: boolean; message: string } => {
      const target = accounts.find((a) => a.id === id);
      if (!target) {
        return { ok: false, message: 'Account not found.' };
      }
      setAccounts((prev) => prev.filter((a) => a.id !== id));
      return { ok: true, message: `${target.name} removed.` };
    },
    [accounts]
  );

  const submitTransaction = useCallback(
    (params: {
      action: TransactionAction;
      fromId: string;
      toId: string;
      amount: number;
      currency: CurrencyCode;
      reference: string;
    }): { ok: boolean; message: string } => {
      const { action, fromId, toId, amount, currency } = params;
      const cleanRef = params.reference.trim();

      if (!Number.isFinite(amount) || amount <= 0) {
        return { ok: false, message: 'Enter a valid amount.' };
      }

      const from = accounts.find((a) => a.id === fromId);
      if (!from) {
        return { ok: false, message: 'Select a valid account.' };
      }

      if (currency !== from.currency) {
        return {
          ok: false,
          message: `Currency must match ${from.name} (${from.currency}).`,
        };
      }

      if (action === 'transfer') {
        const to = accounts.find((a) => a.id === toId);
        if (!to || to.id === from.id) {
          return {
            ok: false,
            message: 'Select a different destination account.',
          };
        }
      }

      if (action !== 'deposit' && from.balance < amount) {
        return {
          ok: false,
          message: `Insufficient balance in ${from.name}.`,
        };
      }

      const now = Date.now();
      const nowStr = new Date(now).toLocaleString();

      if (action === 'deposit') {
        setAccounts((prev) =>
          prev.map((a) =>
            a.id === from.id
              ? { ...a, balance: Number((a.balance + amount).toFixed(2)) }
              : a
          )
        );
        const tx: LedgerTransaction = {
          id: `tx-${now}-${Math.random().toString(36).slice(2, 7)}`,
          action: 'deposit',
          title: cleanRef || 'Deposit',
          reference: cleanRef,
          detail: from.name,
          amount,
          currency,
          kind: 'in',
          date: nowStr,
          timestamp: now,
        };
        setTransactions((prev) => [tx, ...prev]);
        return { ok: true, message: 'Deposit recorded.' };
      }

      if (action === 'withdraw') {
        setAccounts((prev) =>
          prev.map((a) =>
            a.id === from.id
              ? { ...a, balance: Number((a.balance - amount).toFixed(2)) }
              : a
          )
        );
        const tx: LedgerTransaction = {
          id: `tx-${now}-${Math.random().toString(36).slice(2, 7)}`,
          action: 'withdraw',
          title: cleanRef || 'Withdrawal',
          reference: cleanRef,
          detail: from.name,
          amount,
          currency,
          kind: 'out',
          date: nowStr,
          timestamp: now,
        };
        setTransactions((prev) => [tx, ...prev]);
        return { ok: true, message: 'Withdrawal recorded.' };
      }

      const to = accounts.find((a) => a.id === toId)!;
      const convertedAmount = convertCurrency(
        amount,
        from.currency,
        to.currency,
        ratesPerUsd
      );

      setAccounts((prev) =>
        prev.map((a) => {
          if (a.id === from.id) {
            return { ...a, balance: Number((a.balance - amount).toFixed(2)) };
          }
          if (a.id === to.id) {
            return {
              ...a,
              balance: Number((a.balance + convertedAmount).toFixed(2)),
            };
          }
          return a;
        })
      );

      const outTx: LedgerTransaction = {
        id: `tx-${now}-out-${Math.random().toString(36).slice(2, 6)}`,
        action: 'transfer',
        title: cleanRef || `Transfer to ${to.name}`,
        reference: cleanRef,
        detail: `${from.name} → ${to.name}`,
        amount,
        currency: from.currency,
        kind: 'out',
        date: nowStr,
        timestamp: now,
      };

      const inTx: LedgerTransaction = {
        id: `tx-${now}-in-${Math.random().toString(36).slice(2, 6)}`,
        action: 'transfer',
        title: cleanRef || `Received from ${from.name}`,
        reference: cleanRef,
        detail: `${to.name} ← ${from.name}`,
        amount: convertedAmount,
        currency: to.currency,
        kind: 'in',
        date: nowStr,
        timestamp: now,
      };

      setTransactions((prev) => [inTx, outTx, ...prev]);
      return { ok: true, message: 'Transfer completed.' };
    },
    [accounts, ratesPerUsd]
  );

  const clearHistory = useCallback(() => {
    setTransactions([]);
  }, []);

  const exportCsv = useCallback(() => {
    if (transactions.length === 0) return;
    const headers = [
      'Date',
      'Type',
      'Description',
      'Account Details',
      'Direction',
      'Currency',
      'Amount',
    ];
    const escape = (val: string) => `"${val.replace(/"/g, '""')}"`;
    const rows = transactions.map((t) => [
      t.date,
      t.action.toUpperCase(),
      t.title,
      t.detail,
      t.kind === 'in' ? 'CREDIT' : 'DEBIT',
      t.currency,
      String(t.amount),
    ]);
    const csv =
      '\uFEFF' +
      [headers, ...rows].map((row) => row.map(escape).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `world-bank-hub-${profileSlug(activeProfile || 'ledger')}-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [transactions, activeProfile]);

  return {
    activeProfile,
    savedProfiles,
    enterProfile,
    exitProfile,
    accounts,
    transactions,
    portfolioCurrency,
    setPortfolioCurrency,
    totalPortfolioBalance,
    addAccount,
    removeAccount,
    submitTransaction,
    clearHistory,
    exportCsv,
  };
}

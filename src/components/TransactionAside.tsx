import React, { useState } from 'react';
import { RefreshCw, Plus } from 'lucide-react';
import {
  BANK_DIRECTORY,
  BankAccount,
  convertCurrency,
  CURRENCY_OPTIONS,
  CurrencyCode,
  formatCurrency,
  TransactionAction,
} from '../types/hub';

interface TransactionAsideProps {
  accounts: BankAccount[];
  action: TransactionAction;
  fromId: string;
  toId: string;
  currency: CurrencyCode;
  rates: Record<CurrencyCode, number>;
  ratesLive: boolean;
  ratesSource: string;
  ratesUpdatedAt: string;
  ratesLoading: boolean;
  amountInputRef: React.RefObject<HTMLInputElement | null>;
  onActionChange: (action: TransactionAction) => void;
  onFromIdChange: (id: string) => void;
  onToIdChange: (id: string) => void;
  onCurrencyChange: (currency: CurrencyCode) => void;
  onSubmitTransaction: (amount: number, reference: string) => boolean;
  onOpenAddAccount: () => void;
  onRefreshRates: () => void;
}

export function TransactionAside({
  accounts,
  action,
  fromId,
  toId,
  currency,
  rates,
  ratesLive,
  ratesSource,
  ratesUpdatedAt,
  ratesLoading,
  amountInputRef,
  onActionChange,
  onFromIdChange,
  onToIdChange,
  onCurrencyChange,
  onSubmitTransaction,
  onOpenAddAccount,
  onRefreshRates,
}: TransactionAsideProps) {
  const [amount, setAmount] = useState('');
  const [reference, setReference] = useState('');

  const fromAccount = accounts.find((a) => a.id === fromId);
  const toAccount = accounts.find((a) => a.id === toId);
  const numericAmount = Number(amount);

  const showFxPreview =
    action === 'transfer' &&
    fromAccount &&
    toAccount &&
    fromAccount.id !== toAccount.id &&
    fromAccount.currency !== toAccount.currency &&
    Number.isFinite(numericAmount) &&
    numericAmount > 0;

  const convertedPreview = showFxPreview
    ? convertCurrency(
        numericAmount,
        fromAccount.currency,
        toAccount.currency,
        rates
      )
    : null;

  const formTitle =
    action === 'deposit'
      ? 'Deposit Funds'
      : action === 'withdraw'
      ? 'Withdraw Funds'
      : 'Transfer Between Accounts';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const success = onSubmitTransaction(numericAmount, reference);
    if (success) {
      setAmount('');
      setReference('');
    }
  };

  return (
    <aside className="space-y-6">
      {/* Transaction Form */}
      <section
        id="transaction-form"
        aria-labelledby="form-heading"
        className="bg-[#131315] border border-[#393326] rounded-2xl p-6"
      >
        <h2 id="form-heading" className="text-lg font-bold text-[#F6F1E7] mb-4">
          {formTitle}
        </h2>

        {accounts.length === 0 ? (
          <div className="space-y-4 py-2">
            <p className="text-sm text-[#A8A29A]">
              Add at least one bank account to start recording deposits, withdrawals, or transfers.
            </p>
            <button
              type="button"
              onClick={onOpenAddAccount}
              className="w-full min-h-[44px] px-4 py-2.5 bg-gradient-to-br from-[#E4C477] to-[#B58B3C] hover:brightness-110 text-[#17120A] font-bold text-sm rounded-xl inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Add Bank Account</span>
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="action"
                className="block text-xs font-medium text-[#C9C1B3] mb-1.5"
              >
                Transaction Type
              </label>
              <select
                id="action"
                value={action}
                onChange={(e) => onActionChange(e.target.value as TransactionAction)}
                className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#0E0E0E] text-[#F6F1E7] border border-[#494132] rounded-lg text-sm focus:outline-none focus:border-[#D6B15E] focus:ring-2 focus:ring-[#D6B15E]/20 transition-colors cursor-pointer"
              >
                <option value="deposit">Deposit</option>
                <option value="withdraw">Withdraw</option>
                <option value="transfer">Transfer</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="account"
                className="block text-xs font-medium text-[#C9C1B3] mb-1.5"
              >
                {action === 'transfer' ? 'From Account' : 'Account'}
              </label>
              <select
                id="account"
                value={fromId}
                onChange={(e) => onFromIdChange(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#0E0E0E] text-[#F6F1E7] border border-[#494132] rounded-lg text-sm focus:outline-none focus:border-[#D6B15E] focus:ring-2 focus:ring-[#D6B15E]/20 transition-colors cursor-pointer"
              >
                {accounts.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name} ({a.currency})
                  </option>
                ))}
              </select>
            </div>

            {action === 'transfer' && (
              <div>
                <label
                  htmlFor="toAccount"
                  className="block text-xs font-medium text-[#C9C1B3] mb-1.5"
                >
                  Destination Account
                </label>
                <select
                  id="toAccount"
                  value={toId}
                  onChange={(e) => onToIdChange(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#0E0E0E] text-[#F6F1E7] border border-[#494132] rounded-lg text-sm focus:outline-none focus:border-[#D6B15E] focus:ring-2 focus:ring-[#D6B15E]/20 transition-colors cursor-pointer"
                >
                  {accounts.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({a.currency})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label
                htmlFor="tx-reference"
                className="block text-xs font-medium text-[#C9C1B3] mb-1.5"
              >
                Description / Reference
              </label>
              <input
                id="tx-reference"
                type="text"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                placeholder={
                  action === 'deposit'
                    ? 'e.g. Monthly Salary, Client Payment'
                    : action === 'withdraw'
                    ? 'e.g. Utility Bill, ATM Cash'
                    : 'e.g. Savings Allocation, FX Transfer'
                }
                className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#0E0E0E] text-[#F6F1E7] placeholder:text-zinc-500 border border-[#494132] rounded-lg text-sm focus:outline-none focus:border-[#D6B15E] focus:ring-2 focus:ring-[#D6B15E]/20 transition-colors"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label
                  htmlFor="amount"
                  className="block text-xs font-medium text-[#C9C1B3] mb-1.5"
                >
                  Amount
                </label>
                <input
                  ref={amountInputRef}
                  id="amount"
                  type="number"
                  min="0.01"
                  step="0.01"
                  inputMode="decimal"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Enter amount"
                  className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#0E0E0E] text-[#F6F1E7] placeholder:text-zinc-500 border border-[#494132] rounded-lg text-sm font-mono tabular-nums focus:outline-none focus:border-[#D6B15E] focus:ring-2 focus:ring-[#D6B15E]/20 transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="currency"
                  className="block text-xs font-medium text-[#C9C1B3] mb-1.5"
                >
                  Currency
                </label>
                <select
                  id="currency"
                  value={currency}
                  onChange={(e) =>
                    onCurrencyChange(e.target.value as CurrencyCode)
                  }
                  className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#0E0E0E] text-[#F6F1E7] border border-[#494132] rounded-lg text-sm font-mono focus:outline-none focus:border-[#D6B15E] focus:ring-2 focus:ring-[#D6B15E]/20 transition-colors cursor-pointer"
                >
                  {CURRENCY_OPTIONS.map((curr) => (
                    <option key={curr} value={curr}>
                      {curr}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {showFxPreview && convertedPreview !== null && toAccount && (
              <p className="text-xs text-[#F0D58B] font-mono tabular-nums pt-0.5">
                Converted credit to {toAccount.name}:{' '}
                {formatCurrency(convertedPreview, toAccount.currency)}
              </p>
            )}

            <button
              type="submit"
              className="w-full min-h-[46px] px-5 py-3 bg-gradient-to-br from-[#E4C477] to-[#B58B3C] hover:brightness-110 active:scale-[0.99] text-[#17120A] font-bold text-sm rounded-xl transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6B15E] whitespace-nowrap"
            >
              Confirm Transaction
            </button>
          </form>
        )}
      </section>

      {/* Live Exchange Rates */}
      <section
        aria-labelledby="rates-heading"
        className="bg-[#131315] border border-[#393326] rounded-2xl p-6 space-y-3"
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 id="rates-heading" className="text-lg font-bold text-[#F6F1E7]">
              Exchange Rates
            </h2>
            <p className="text-xs text-[#A8A29A] flex items-center gap-1.5 mt-0.5">
              <span>{ratesLive ? 'Live Market' : 'Offline Fallback'}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">Base: 1 USD</span>
            </p>
          </div>

          <button
            type="button"
            onClick={onRefreshRates}
            disabled={ratesLoading}
            aria-label="Refresh exchange rates"
            className="min-h-[38px] px-3 py-1.5 text-xs font-medium text-[#F0D58B] bg-[#181510] hover:bg-[#241E12] border border-[#806632]/70 rounded-lg inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${ratesLoading ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>Refresh</span>
          </button>
        </div>

        <ul className="divide-y divide-[#302B22] border-t border-[#302B22]">
          {CURRENCY_OPTIONS.filter((c) => c !== 'USD').map((curr) => (
            <li
              key={curr}
              className="py-2.5 flex items-center justify-between text-xs sm:text-sm"
            >
              <span className="font-mono font-medium text-[#C9C1B3]">{curr}</span>
              <span className="font-mono tabular-nums text-[#F0D58B]">
                {rates[curr].toLocaleString('en-US', {
                  maximumFractionDigits: curr === 'JPY' || curr === 'KRW' ? 2 : 4,
                })}{' '}
                {curr}
              </span>
            </li>
          ))}
        </ul>

        {ratesUpdatedAt && (
          <p className="text-[11px] text-[#A8A29A] pt-1">
            Source: {ratesSource} · {ratesUpdatedAt}
          </p>
        )}
      </section>

      {/* Regional Bank Directory */}
      <section
        id="directory-section"
        aria-labelledby="directory-heading"
        className="bg-[#131315] border border-[#393326] rounded-2xl p-6 space-y-4"
      >
        <h2 id="directory-heading" className="text-lg font-bold text-[#F6F1E7]">
          Banking Directory
        </h2>

        <ul className="divide-y divide-[#302B22] border-t border-[#302B22]">
          {BANK_DIRECTORY.map((region) => (
            <li key={region.code} className="py-3 space-y-1">
              <div className="flex items-center justify-between gap-2 text-sm font-semibold text-[#F6F1E7]">
                <span>{region.country}</span>
                <span className="font-mono text-xs text-[#D6B15E]">
                  {region.code}
                </span>
              </div>
              <p className="text-xs text-[#A8A29A]">{region.banks}</p>
            </li>
          ))}
        </ul>
      </section>
    </aside>
  );
}

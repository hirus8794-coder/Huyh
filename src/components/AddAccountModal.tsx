import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { BankPreset, CURRENCY_OPTIONS, CurrencyCode } from '../types/hub';

interface AddAccountModalProps {
  isOpen: boolean;
  initialPreset?: BankPreset | null;
  onClose: () => void;
  onAddAccount: (params: {
    name: string;
    country: string;
    countryCode: string;
    currency: CurrencyCode;
    openingBalance: number;
    accountNumber?: string;
  }) => { ok: boolean; accountId?: string; message: string };
}

export function AddAccountModal({
  isOpen,
  initialPreset,
  onClose,
  onAddAccount,
}: AddAccountModalProps) {
  const [name, setName] = useState('');
  const [country, setCountry] = useState('Sri Lanka');
  const [countryCode, setCountryCode] = useState('LK');
  const [currency, setCurrency] = useState<CurrencyCode>('LKR');
  const [accountNumber, setAccountNumber] = useState('');
  const [openingBalance, setOpeningBalance] = useState('0');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      if (initialPreset) {
        setName(initialPreset.name);
        setCountry(initialPreset.country);
        setCountryCode(initialPreset.countryCode);
        setCurrency(initialPreset.currency);
      } else {
        setName('');
        setCountry('Sri Lanka');
        setCountryCode('LK');
        setCurrency('LKR');
      }
      setAccountNumber('');
      setOpeningBalance('0');
      setError(null);
    }
  }, [isOpen, initialPreset]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedBalance = Number(openingBalance || '0');
    const res = onAddAccount({
      name,
      country,
      countryCode,
      currency,
      openingBalance: parsedBalance,
      accountNumber,
    });

    if (!res.ok) {
      setError(res.message);
      return;
    }

    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-account-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
    >
      <div className="w-full max-w-md bg-[#141416] border border-[#806632] rounded-2xl p-6 shadow-2xl">
        <div className="flex items-center justify-between gap-4 mb-5">
          <h2 id="add-account-title" className="text-lg font-bold text-[#F0D58B]">
            Add Bank Account
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[#A8A29A] hover:text-[#F6F1E7] hover:bg-zinc-800 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label
              htmlFor="new-bank-name"
              className="block text-xs font-medium text-[#C9C1B3] mb-1.5"
            >
              Bank Name
            </label>
            <input
              id="new-bank-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError(null);
              }}
              placeholder="e.g. Commercial Bank, BOC, Chase"
              autoFocus
              className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#090909] text-[#F6F1E7] placeholder:text-zinc-500 border border-[#494132] rounded-lg text-sm focus:outline-none focus:border-[#D6B15E]"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label
                htmlFor="new-bank-country"
                className="block text-xs font-medium text-[#C9C1B3] mb-1.5"
              >
                Country
              </label>
              <input
                id="new-bank-country"
                type="text"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                placeholder="Sri Lanka"
                className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#090909] text-[#F6F1E7] border border-[#494132] rounded-lg text-sm focus:outline-none focus:border-[#D6B15E]"
              />
            </div>

            <div>
              <label
                htmlFor="new-bank-code"
                className="block text-xs font-medium text-[#C9C1B3] mb-1.5"
              >
                Code
              </label>
              <input
                id="new-bank-code"
                type="text"
                maxLength={3}
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value.toUpperCase())}
                placeholder="LK"
                className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#090909] text-[#F6F1E7] font-mono uppercase border border-[#494132] rounded-lg text-sm focus:outline-none focus:border-[#D6B15E]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="new-bank-currency"
                className="block text-xs font-medium text-[#C9C1B3] mb-1.5"
              >
                Currency
              </label>
              <select
                id="new-bank-currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#090909] text-[#F6F1E7] font-mono border border-[#494132] rounded-lg text-sm focus:outline-none focus:border-[#D6B15E] cursor-pointer"
              >
                {CURRENCY_OPTIONS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="new-bank-balance"
                className="block text-xs font-medium text-[#C9C1B3] mb-1.5"
              >
                Opening Balance
              </label>
              <input
                id="new-bank-balance"
                type="number"
                min="0"
                step="0.01"
                inputMode="decimal"
                value={openingBalance}
                onChange={(e) => setOpeningBalance(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#090909] text-[#F6F1E7] font-mono tabular-nums border border-[#494132] rounded-lg text-sm focus:outline-none focus:border-[#D6B15E]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="new-bank-acctnum"
              className="block text-xs font-medium text-[#C9C1B3] mb-1.5"
            >
              Account Label / Last 4 Digits (Optional)
            </label>
            <input
              id="new-bank-acctnum"
              type="text"
              value={accountNumber}
              onChange={(e) => setAccountNumber(e.target.value)}
              placeholder="e.g. Savings •••• 5012"
              className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#090909] text-[#F6F1E7] placeholder:text-zinc-500 border border-[#494132] rounded-lg text-sm focus:outline-none focus:border-[#D6B15E]"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-[#FF8585]">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] px-4 py-2 text-xs font-medium text-[#A8A29A] hover:text-[#F6F1E7] bg-[#1A1A1D] border border-[#393326] rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[42px] px-5 py-2 text-xs font-bold text-[#17120A] bg-gradient-to-br from-[#E4C477] to-[#B58B3C] hover:brightness-110 rounded-lg cursor-pointer"
            >
              Save Account
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

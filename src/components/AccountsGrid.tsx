import { Trash2, Plus, Landmark } from 'lucide-react';
import {
  BANK_PRESETS,
  BankAccount,
  BankPreset,
  formatCurrency,
} from '../types/hub';

interface AccountsGridProps {
  accounts: BankAccount[];
  selectedAccountId: string;
  onSelectAccount: (account: BankAccount) => void;
  onRemoveAccount: (id: string) => void;
  onOpenAddAccount: (preset?: BankPreset) => void;
}

export function AccountsGrid({
  accounts,
  selectedAccountId,
  onSelectAccount,
  onRemoveAccount,
  onOpenAddAccount,
}: AccountsGridProps) {
  return (
    <section
      id="accounts-section"
      aria-labelledby="accounts-heading"
      className="space-y-3.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 id="accounts-heading" className="text-lg font-bold text-[#F6F1E7]">
            Bank Accounts
          </h2>
          <p className="text-xs text-[#A8A29A]">
            {accounts.length === 0
              ? 'Add your own bank accounts with real opening balances'
              : 'Select an account to initiate a deposit, withdrawal, or transfer'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onOpenAddAccount()}
          className="min-h-[38px] px-3 py-1.5 text-xs font-semibold text-[#F0D58B] bg-[#181510] hover:bg-[#241E12] border border-[#806632]/70 rounded-lg transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>New Account</span>
        </button>
      </div>

      {accounts.length === 0 ? (
        <div className="bg-[#131315] border border-[#393326] rounded-2xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#302B22]">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#241E12] border border-[#806632]/60 flex items-center justify-center text-[#D6B15E] shrink-0">
                <Landmark className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-semibold text-[#F6F1E7]">
                  No bank accounts added yet
                </p>
                <p className="text-xs text-[#A8A29A]">
                  Create a custom bank account or pick a bank below to enter your own balance.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onOpenAddAccount()}
              className="min-h-[42px] px-4 py-2 text-xs font-bold text-[#17120A] bg-gradient-to-br from-[#E4C477] to-[#B58B3C] hover:brightness-110 rounded-lg cursor-pointer whitespace-nowrap shrink-0"
            >
              Add Custom Account
            </button>
          </div>

          <div className="space-y-2.5">
            <p className="text-xs font-medium text-[#C9C1B3]">
              Quick Add by Bank
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {BANK_PRESETS.map((preset) => (
                <button
                  key={`${preset.name}-${preset.currency}`}
                  type="button"
                  onClick={() => onOpenAddAccount(preset)}
                  className="min-h-[48px] px-3.5 py-2.5 bg-[#0D0D0F] hover:bg-[#1B160E] border border-[#393326] hover:border-[#806632] rounded-xl text-left flex items-center justify-between gap-2 transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#F6F1E7] truncate">
                      {preset.name}
                    </p>
                    <p className="text-[11px] text-[#A8A29A]">
                      {preset.countryCode} · {preset.country}
                    </p>
                  </div>
                  <span className="text-xs font-mono text-[#D6B15E] shrink-0">
                    {preset.currency}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {accounts.map((account) => {
            const isSelected = account.id === selectedAccountId;
            return (
              <div
                key={account.id}
                className={`group relative rounded-xl border transition-colors duration-150 ${
                  isSelected
                    ? 'bg-[#1D1810] border-[#D6B15E]'
                    : 'bg-[#131315] border-[#393326] hover:border-[#806632]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectAccount(account)}
                  aria-pressed={isSelected}
                  className="w-full text-left p-4 pr-11 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6B15E] rounded-xl"
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-[#A8A29A] mb-1.5">
                    <span>
                      {account.countryCode} · {account.country}
                    </span>
                    <span className="font-mono text-[#D6B15E]">
                      {account.currency}
                    </span>
                  </div>

                  <p className="text-sm font-semibold text-[#F6F1E7] truncate">
                    {account.name}
                  </p>

                  <p className="text-xs font-mono text-[#A8A29A] mt-0.5 mb-2.5">
                    {account.accountNumber}
                  </p>

                  <p className="text-lg font-mono font-bold tabular-nums text-[#F0D58B]">
                    {formatCurrency(account.balance, account.currency)}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => onRemoveAccount(account.id)}
                  aria-label={`Remove ${account.name}`}
                  title="Remove account"
                  className="absolute top-2.5 right-2.5 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-zinc-500 hover:text-[#FF8585] hover:bg-[#241515] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6B15E]"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

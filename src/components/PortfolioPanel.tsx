import { ArrowDownLeft, ArrowUpRight, ArrowLeftRight } from 'lucide-react';
import {
  CURRENCY_OPTIONS,
  CurrencyCode,
  formatCurrency,
  TransactionAction,
} from '../types/hub';

interface PortfolioPanelProps {
  profileName: string;
  totalBalance: number;
  portfolioCurrency: CurrencyCode;
  accountCount: number;
  onPortfolioCurrencyChange: (currency: CurrencyCode) => void;
  onSelectAction: (action: TransactionAction) => void;
}

export function PortfolioPanel({
  profileName,
  totalBalance,
  portfolioCurrency,
  accountCount,
  onPortfolioCurrencyChange,
  onSelectAction,
}: PortfolioPanelProps) {
  return (
    <section
      id="portfolio-section"
      aria-labelledby="portfolio-heading"
      className="bg-gradient-to-br from-[#2C2214] via-[#1B150D] to-[#12100C] border border-[#806632]/70 rounded-2xl p-6 sm:p-8"
    >
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#D6B15E] font-medium">
            <span id="portfolio-heading">Welcome, {profileName}</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#A8A29A] tabular-nums">
              {accountCount} {accountCount === 1 ? 'Active Account' : 'Active Accounts'}
            </span>
          </div>

          <p
            data-testid="total-portfolio-balance"
            className="text-3xl sm:text-4xl lg:text-5xl font-mono font-bold tabular-nums text-[#F0D58B] tracking-tight pt-1"
          >
            {formatCurrency(totalBalance, portfolioCurrency)}
          </p>

          <p className="text-xs sm:text-sm text-[#A8A29A]">
            Consolidated valuation across your multi-currency accounts
          </p>
        </div>

        <div className="shrink-0">
          <label htmlFor="portfolio-currency" className="sr-only">
            Portfolio Display Currency
          </label>
          <select
            id="portfolio-currency"
            value={portfolioCurrency}
            onChange={(e) =>
              onPortfolioCurrencyChange(e.target.value as CurrencyCode)
            }
            className="min-h-[40px] px-3 py-2 bg-[#14110B] text-[#F0D58B] border border-[#806632]/80 rounded-lg text-xs font-mono font-semibold focus:outline-none focus:border-[#D6B15E] cursor-pointer"
          >
            {CURRENCY_OPTIONS.map((curr) => (
              <option key={curr} value={curr} className="bg-[#141416] text-[#F6F1E7]">
                View in {curr}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-6">
        <button
          type="button"
          onClick={() => onSelectAction('deposit')}
          className="min-h-[46px] px-4 py-3 bg-gradient-to-br from-[#E4C477] to-[#B58B3C] hover:brightness-110 active:scale-[0.99] text-[#17120A] font-bold text-sm rounded-xl transition-all duration-150 inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6B15E]"
        >
          <ArrowDownLeft className="w-4 h-4" aria-hidden="true" />
          <span>Deposit</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectAction('withdraw')}
          className="min-h-[46px] px-4 py-3 bg-[#241E12] hover:bg-[#2F2717] active:scale-[0.99] text-[#F0D58B] border border-[#806632] font-bold text-sm rounded-xl transition-all duration-150 inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6B15E]"
        >
          <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          <span>Withdraw</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectAction('transfer')}
          className="min-h-[46px] px-4 py-3 bg-[#171717] hover:bg-[#222222] active:scale-[0.99] text-[#F6F1E7] border border-[#393326] font-bold text-sm rounded-xl transition-all duration-150 inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6B15E]"
        >
          <ArrowLeftRight className="w-4 h-4" aria-hidden="true" />
          <span>Transfer</span>
        </button>
      </div>
    </section>
  );
}

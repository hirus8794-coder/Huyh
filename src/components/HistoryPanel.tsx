import { useMemo, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Download, Search, Trash2, X } from 'lucide-react';
import { formatCurrency, LedgerTransaction } from '../types/hub';

interface HistoryPanelProps {
  transactions: LedgerTransaction[];
  onClearHistory: () => void;
  onExportCsv: () => void;
}

type KindFilter = 'all' | 'in' | 'out';

export function HistoryPanel({
  transactions,
  onClearHistory,
  onExportCsv,
}: HistoryPanelProps) {
  const [filter, setFilter] = useState<KindFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);

  const visibleTransactions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return transactions
      .filter((t) => {
        if (filter !== 'all' && t.kind !== filter) return false;
        if (!q) return true;
        return (
          t.title.toLowerCase().includes(q) ||
          t.detail.toLowerCase().includes(q) ||
          t.currency.toLowerCase().includes(q)
        );
      })
      .slice(0, 50);
  }, [transactions, filter, searchQuery]);

  const handleConfirmClear = () => {
    onClearHistory();
    setConfirmClear(false);
  };

  return (
    <section
      id="history-section"
      aria-labelledby="history-heading"
      className="bg-[#131315] border border-[#393326] rounded-2xl p-6 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="history-heading" className="text-lg font-bold text-[#F6F1E7]">
          Transaction History
        </h2>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="tablist"
            aria-label="Filter transactions"
            className="inline-flex items-center gap-1 p-1 bg-[#090909] border border-[#393326] rounded-lg"
          >
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'all'}
              onClick={() => setFilter('all')}
              className={`min-h-[34px] px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                filter === 'all'
                  ? 'bg-[#D6B15E] text-[#17120A] font-semibold'
                  : 'text-[#A8A29A] hover:text-[#F6F1E7]'
              }`}
            >
              All
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'in'}
              onClick={() => setFilter('in')}
              className={`min-h-[34px] px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                filter === 'in'
                  ? 'bg-[#6ED6A0] text-[#090909] font-semibold'
                  : 'text-[#A8A29A] hover:text-[#F6F1E7]'
              }`}
            >
              Credit
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'out'}
              onClick={() => setFilter('out')}
              className={`min-h-[34px] px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                filter === 'out'
                  ? 'bg-[#FF8585] text-[#090909] font-semibold'
                  : 'text-[#A8A29A] hover:text-[#F6F1E7]'
              }`}
            >
              Debit
            </button>
          </div>

          {transactions.length > 0 && (
            <button
              type="button"
              onClick={onExportCsv}
              className="min-h-[38px] px-3 py-1.5 text-xs font-medium text-[#F6F1E7] bg-[#171717] hover:bg-[#222222] border border-[#393326] rounded-lg transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5 text-[#D6B15E]" aria-hidden="true" />
              <span>Export CSV</span>
            </button>
          )}

          {transactions.length > 0 && !confirmClear && (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="min-h-[38px] px-3 py-1.5 text-xs font-semibold text-[#F6F1E7] bg-[#171717] hover:bg-[#241515] hover:text-[#FFAAAA] border border-[#393326] rounded-lg transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Clear</span>
            </button>
          )}

          {confirmClear && (
            <div className="inline-flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleConfirmClear}
                className="min-h-[38px] px-3 py-1.5 text-xs font-semibold text-[#FFAAAA] bg-[#241515] hover:bg-[#3A1E1E] border border-[#6E3434] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Confirm Clear
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="min-h-[38px] px-3 py-1.5 text-xs font-medium text-[#A8A29A] hover:text-[#F6F1E7] bg-[#171717] border border-[#393326] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {transactions.length > 0 && (
        <div className="relative">
          <Search
            className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by description, account, or currency..."
            aria-label="Search transaction history"
            className="w-full min-h-[42px] pl-10 pr-10 py-2 bg-[#090909] text-[#F6F1E7] placeholder:text-zinc-500 border border-[#393326] rounded-lg text-sm focus:outline-none focus:border-[#D6B15E]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 min-h-[34px] min-w-[34px] flex items-center justify-center text-[#A8A29A] hover:text-[#F6F1E7] cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      )}

      {visibleTransactions.length === 0 ? (
        <div className="py-10 px-4 text-center border-t border-[#302B22]">
          <p className="text-sm text-[#A8A29A]">
            {transactions.length === 0
              ? 'No transactions recorded yet.'
              : 'No transactions match your filter.'}
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-[#302B22] border-t border-[#302B22]">
          {visibleTransactions.map((t) => {
            const isCredit = t.kind === 'in';
            return (
              <li
                key={t.id}
                className="py-3.5 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    aria-hidden="true"
                    className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                      isCredit
                        ? 'bg-[#6ED6A0]/12 text-[#6ED6A0]'
                        : 'bg-[#FF8585]/12 text-[#FF8585]'
                    }`}
                  >
                    {isCredit ? (
                      <ArrowDownLeft className="w-4 h-4" />
                    ) : (
                      <ArrowUpRight className="w-4 h-4" />
                    )}
                  </div>

                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#F6F1E7] truncate">
                      {t.title}
                    </p>
                    <p className="text-xs text-[#A8A29A] flex flex-wrap items-center gap-x-1.5 gap-y-0.5 mt-0.5">
                      <span className="tabular-nums">{t.date}</span>
                      <span aria-hidden="true">·</span>
                      <span>{t.detail}</span>
                      <span aria-hidden="true">·</span>
                      <span>{isCredit ? 'Credit' : 'Debit'}</span>
                    </p>
                  </div>
                </div>

                <span
                  className={`text-sm font-mono font-semibold tabular-nums whitespace-nowrap shrink-0 ${
                    isCredit ? 'text-[#6ED6A0]' : 'text-[#FF8585]'
                  }`}
                >
                  {isCredit ? '+' : '-'}
                  {formatCurrency(t.amount, t.currency)}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

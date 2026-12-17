import { useState, useRef, useEffect, useCallback } from 'react';
import { useLiveRates } from './hooks/useLiveRates';
import { useWorldBankHub } from './hooks/useWorldBankHub';
import {
  BankAccount,
  BankPreset,
  CurrencyCode,
  TransactionAction,
} from './types/hub';
import { ProfileEntryView } from './components/ProfileEntryView';
import { HubTopBar } from './components/HubTopBar';
import { PortfolioPanel } from './components/PortfolioPanel';
import { AccountsGrid } from './components/AccountsGrid';
import { HistoryPanel } from './components/HistoryPanel';
import { TransactionAside } from './components/TransactionAside';
import { AddAccountModal } from './components/AddAccountModal';

export default function App() {
  const {
    rates,
    isLive: ratesLive,
    source: ratesSource,
    updatedAt: ratesUpdatedAt,
    loading: ratesLoading,
    refreshRates,
  } = useLiveRates();

  const {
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
  } = useWorldBankHub(rates);

  const [action, setAction] = useState<TransactionAction>('deposit');
  const [fromId, setFromId] = useState<string>(accounts[0]?.id || '');
  const [toId, setToId] = useState<string>(
    accounts[1]?.id || accounts[0]?.id || ''
  );
  const [currency, setCurrency] = useState<CurrencyCode>(
    accounts[0]?.currency || 'LKR'
  );
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [presetToAdd, setPresetToAdd] = useState<BankPreset | null>(null);

  const [toast, setToast] = useState<{
    message: string;
    tone: 'gold' | 'error';
  } | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const amountInputRef = useRef<HTMLInputElement | null>(null);

  const showToast = useCallback(
    (message: string, tone: 'gold' | 'error' = 'gold') => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      setToast({ message, tone });
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
      }, 2800);
    },
    []
  );

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (accounts.length === 0) {
      setFromId('');
      setToId('');
      return;
    }
    if (!accounts.some((a) => a.id === fromId)) {
      setFromId(accounts[0].id);
      setCurrency(accounts[0].currency);
    }
    if (!accounts.some((a) => a.id === toId)) {
      setToId(accounts[1]?.id || accounts[0].id);
    }
  }, [accounts, fromId, toId]);

  if (!activeProfile) {
    return (
      <ProfileEntryView
        savedProfiles={savedProfiles}
        onEnterProfile={enterProfile}
      />
    );
  }

  const handleOpenAddAccount = (preset?: BankPreset) => {
    setPresetToAdd(preset || null);
    setIsAddModalOpen(true);
  };

  const handleFromIdChange = (id: string) => {
    setFromId(id);
    const acc = accounts.find((a) => a.id === id);
    if (acc) {
      setCurrency(acc.currency);
    }
  };

  const handleSelectAccount = (account: BankAccount) => {
    setFromId(account.id);
    setCurrency(account.currency);
    amountInputRef.current?.focus();
  };

  const handleSelectAction = (nextAction: TransactionAction) => {
    setAction(nextAction);
    document
      .getElementById('transaction-form')
      ?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    setTimeout(() => amountInputRef.current?.focus(), 120);
  };

  const handleSubmitTransaction = (amount: number, reference: string) => {
    const res = submitTransaction({
      action,
      fromId,
      toId,
      amount,
      currency,
      reference,
    });
    showToast(res.message, res.ok ? 'gold' : 'error');
    return res.ok;
  };

  const handleAddAccount = (params: {
    name: string;
    country: string;
    countryCode: string;
    currency: CurrencyCode;
    openingBalance: number;
    accountNumber?: string;
  }) => {
    const res = addAccount(params);
    if (res.ok && res.accountId) {
      setFromId(res.accountId);
      setCurrency(params.currency);
      showToast(res.message, 'gold');
    }
    return res;
  };

  const handleRemoveAccount = (id: string) => {
    const res = removeAccount(id);
    showToast(res.message, res.ok ? 'gold' : 'error');
  };

  const handleClearHistory = () => {
    clearHistory();
    showToast('Transaction history cleared.', 'gold');
  };

  return (
    <div className="min-h-screen bg-[#090909] text-[#F6F1E7] flex flex-col relative">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-[420px] bg-[radial-gradient(circle_at_top,rgba(214,177,94,0.14),transparent_65%)]"
      />

      <HubTopBar onLogout={exitProfile} />

      <main className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Primary Column */}
          <div className="lg:col-span-7 space-y-6">
            <PortfolioPanel
              profileName={activeProfile}
              totalBalance={totalPortfolioBalance}
              portfolioCurrency={portfolioCurrency}
              accountCount={accounts.length}
              onPortfolioCurrencyChange={setPortfolioCurrency}
              onSelectAction={handleSelectAction}
            />

            <AccountsGrid
              accounts={accounts}
              selectedAccountId={fromId}
              onSelectAccount={handleSelectAccount}
              onRemoveAccount={handleRemoveAccount}
              onOpenAddAccount={handleOpenAddAccount}
            />

            <HistoryPanel
              transactions={transactions}
              onClearHistory={handleClearHistory}
              onExportCsv={exportCsv}
            />
          </div>

          {/* Aside Column */}
          <div className="lg:col-span-5">
            <TransactionAside
              accounts={accounts}
              action={action}
              fromId={fromId}
              toId={toId}
              currency={currency}
              rates={rates}
              ratesLive={ratesLive}
              ratesSource={ratesSource}
              ratesUpdatedAt={ratesUpdatedAt}
              ratesLoading={ratesLoading}
              amountInputRef={amountInputRef}
              onActionChange={setAction}
              onFromIdChange={handleFromIdChange}
              onToIdChange={setToId}
              onCurrencyChange={setCurrency}
              onSubmitTransaction={handleSubmitTransaction}
              onOpenAddAccount={() => handleOpenAddAccount()}
              onRefreshRates={refreshRates}
            />
          </div>
        </div>
      </main>

      <footer className="relative z-10 border-t border-[#302B22] py-5 px-4 text-center text-xs text-[#A8A29A]">
        World Bank Hub · International Banking & Portfolio Ledger
      </footer>

      <AddAccountModal
        isOpen={isAddModalOpen}
        initialPreset={presetToAdd}
        onClose={() => setIsAddModalOpen(false)}
        onAddAccount={handleAddAccount}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-xl text-xs sm:text-sm font-bold shadow-2xl transition-opacity duration-200 ${
            toast.tone === 'error'
              ? 'bg-[#2A1414] text-[#FF9E9E] border border-[#7A3535]'
              : 'bg-[#E4C477] text-[#17120A]'
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}

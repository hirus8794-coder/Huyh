import { LogOut } from 'lucide-react';

interface HubTopBarProps {
  onLogout: () => void;
}

export function HubTopBar({ onLogout }: HubTopBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#393326] bg-[#090909]/95 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#portfolio-section"
          style={{ fontFamily: 'var(--font-display)' }}
          className="text-base sm:text-lg font-bold tracking-wider text-[#F0D58B] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6B15E] rounded"
        >
          World Bank Hub
        </a>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[#A8A29A]"
        >
          <a
            href="#portfolio-section"
            className="hover:text-[#F6F1E7] transition-colors whitespace-nowrap shrink-0 py-1"
          >
            Portfolio
          </a>
          <a
            href="#accounts-section"
            className="hover:text-[#F6F1E7] transition-colors whitespace-nowrap shrink-0 py-1"
          >
            Accounts
          </a>
          <a
            href="#history-section"
            className="hover:text-[#F6F1E7] transition-colors whitespace-nowrap shrink-0 py-1"
          >
            History
          </a>
          <a
            href="#directory-section"
            className="hover:text-[#F6F1E7] transition-colors whitespace-nowrap shrink-0 py-1"
          >
            Directory
          </a>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onLogout}
            className="min-h-[40px] sm:min-h-[42px] px-4 py-2 text-xs sm:text-sm font-bold text-[#17120A] bg-gradient-to-br from-[#E4C477] to-[#B58B3C] hover:brightness-110 rounded-lg transition-all duration-150 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6B15E]"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>Switch Profile</span>
          </button>
        </div>
      </div>
    </header>
  );
}

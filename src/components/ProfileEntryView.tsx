import React, { useState } from 'react';
import { ArrowRight, Landmark, User } from 'lucide-react';

interface ProfileEntryViewProps {
  savedProfiles: string[];
  onEnterProfile: (name: string) => { ok: boolean; error?: string };
}

export function ProfileEntryView({
  savedProfiles,
  onEnterProfile,
}: ProfileEntryViewProps) {
  const [nameInput, setNameInput] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onEnterProfile(nameInput);
    if (!res.ok) {
      setError(res.error || 'Please enter your name.');
    } else {
      setError(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#090909] text-[#F6F1E7] flex flex-col justify-between relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[440px] bg-[radial-gradient(circle_at_top,rgba(214,177,94,0.14),transparent_65%)]"
      />

      <header className="relative z-10 border-b border-[#393326] bg-[#090909]/95 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <span
            style={{ fontFamily: 'var(--font-display)' }}
            className="text-base sm:text-lg font-bold tracking-wider text-[#F0D58B] whitespace-nowrap shrink-0"
          >
            World Bank Hub
          </span>
          <span className="text-xs text-[#A8A29A] whitespace-nowrap shrink-0">
            International Banking & Portfolio Ledger
          </span>
        </div>
      </header>

      <main className="relative z-10 flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-5 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 text-[#D6B15E] text-sm font-medium">
              <Landmark className="w-4 h-4" aria-hidden="true" />
              <span>Multi-Currency Account Workspace</span>
            </div>
            <h1
              style={{ fontFamily: 'var(--font-display)' }}
              className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#F6F1E7] leading-tight text-balance"
            >
              Enter your name to open your personal or business ledger.
            </h1>
            <p className="text-base text-[#A8A29A] leading-relaxed max-w-xl mx-auto lg:mx-0">
              Each profile keeps its own bank accounts, multi-currency balances, live FX valuations, and exportable transaction statements.
            </p>
          </div>

          <div className="lg:col-span-6 flex justify-center lg:justify-end">
            <div className="w-full max-w-md bg-[#131315] border border-[#806632]/70 rounded-2xl p-6 sm:p-8 shadow-2xl shadow-black/60 space-y-6">
              <div className="space-y-1.5">
                <h2 className="text-xl sm:text-2xl font-bold text-[#F0D58B]">
                  Open Workspace
                </h2>
                <p className="text-sm text-[#A8A29A]">
                  Type your name to continue or create a new profile.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div>
                  <label
                    htmlFor="profile-name"
                    className="block text-xs font-medium text-[#C9C1B3] mb-1.5"
                  >
                    Your Name / Profile Name
                  </label>
                  <input
                    id="profile-name"
                    type="text"
                    value={nameInput}
                    onChange={(e) => {
                      setNameInput(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="Enter your name"
                    autoComplete="name"
                    autoFocus
                    className="w-full min-h-[46px] px-4 py-3 bg-[#090909] text-[#F6F1E7] placeholder:text-zinc-500 border border-[#494132] rounded-lg text-base focus:outline-none focus:border-[#D6B15E] focus:ring-2 focus:ring-[#D6B15E]/20 transition-colors"
                  />
                  {error && (
                    <p role="alert" className="mt-2 text-xs font-medium text-[#FF8585]">
                      {error}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  className="w-full min-h-[46px] px-5 py-3 bg-gradient-to-br from-[#E4C477] to-[#B58B3C] hover:brightness-110 active:scale-[0.99] text-[#17120A] font-bold text-sm rounded-xl transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <span>Continue</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </form>

              {savedProfiles.length > 0 && (
                <div className="pt-4 border-t border-[#302B22] space-y-2.5">
                  <p className="text-xs font-medium text-[#A8A29A]">
                    Saved Profiles
                  </p>
                  <div className="space-y-2">
                    {savedProfiles.map((profile) => (
                      <button
                        key={profile}
                        type="button"
                        onClick={() => onEnterProfile(profile)}
                        className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#0D0D0F] hover:bg-[#1B160E] border border-[#393326] hover:border-[#806632] rounded-xl flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
                      >
                        <span className="inline-flex items-center gap-2.5 text-sm font-medium text-[#F6F1E7] truncate">
                          <User className="w-4 h-4 text-[#D6B15E] shrink-0" aria-hidden="true" />
                          <span className="truncate">{profile}</span>
                        </span>
                        <ArrowRight className="w-4 h-4 text-[#A8A29A] shrink-0" aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <footer className="relative z-10 border-t border-[#302B22] py-5 px-4 text-center text-xs text-[#A8A29A]">
        World Bank Hub · International Banking & Portfolio Ledger
      </footer>
    </div>
  );
}

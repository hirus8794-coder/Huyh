export type CurrencyCode = 'LKR' | 'USD' | 'EUR' | 'GBP' | 'JPY' | 'KRW';

export type TransactionAction = 'deposit' | 'withdraw' | 'transfer';

export interface BankAccount {
  id: string;
  name: string;
  country: string;
  countryCode: string;
  currency: CurrencyCode;
  balance: number;
  accountNumber: string;
}

export interface LedgerTransaction {
  id: string;
  action: TransactionAction;
  title: string;
  reference: string;
  detail: string;
  amount: number;
  currency: CurrencyCode;
  kind: 'in' | 'out';
  date: string;
  timestamp: number;
}

export const CURRENCY_OPTIONS: CurrencyCode[] = [
  'LKR',
  'USD',
  'EUR',
  'GBP',
  'JPY',
  'KRW',
];

export const FALLBACK_RATES_PER_USD: Record<CurrencyCode, number> = {
  USD: 1,
  LKR: 295,
  EUR: 0.92,
  GBP: 0.79,
  JPY: 152,
  KRW: 1380,
};

export function convertCurrency(
  amount: number,
  from: CurrencyCode,
  to: CurrencyCode,
  ratesPerUsd: Record<CurrencyCode, number> = FALLBACK_RATES_PER_USD
): number {
  if (from === to) return amount;
  const fromRate = ratesPerUsd[from] || FALLBACK_RATES_PER_USD[from];
  const toRate = ratesPerUsd[to] || FALLBACK_RATES_PER_USD[to];
  const inUsd = amount / fromRate;
  const converted = inUsd * toRate;
  return to === 'JPY' || to === 'KRW'
    ? Math.round(converted)
    : Number(converted.toFixed(2));
}

export interface BankPreset {
  name: string;
  country: string;
  countryCode: string;
  currency: CurrencyCode;
}

export const DEFAULT_ZERO_ACCOUNTS: BankAccount[] = [
  {
    id: 'lk-comb',
    name: 'Commercial Bank',
    country: 'Sri Lanka',
    countryCode: 'LK',
    currency: 'LKR',
    balance: 0,
    accountNumber: 'LKR Account',
  },
  {
    id: 'lk-boc',
    name: 'Bank of Ceylon (BOC)',
    country: 'Sri Lanka',
    countryCode: 'LK',
    currency: 'LKR',
    balance: 0,
    accountNumber: 'LKR Account',
  },
  {
    id: 'lk-dfcc',
    name: 'DFCC Bank',
    country: 'Sri Lanka',
    countryCode: 'LK',
    currency: 'LKR',
    balance: 0,
    accountNumber: 'LKR Account',
  },
  {
    id: 'us-chase',
    name: 'JPMorgan Chase',
    country: 'United States',
    countryCode: 'US',
    currency: 'USD',
    balance: 0,
    accountNumber: 'USD Account',
  },
  {
    id: 'jp-mufg',
    name: 'MUFG Bank',
    country: 'Japan',
    countryCode: 'JP',
    currency: 'JPY',
    balance: 0,
    accountNumber: 'JPY Account',
  },
  {
    id: 'kr-kb',
    name: 'KB Kookmin Bank',
    country: 'South Korea',
    countryCode: 'KR',
    currency: 'KRW',
    balance: 0,
    accountNumber: 'KRW Account',
  },
];

export const BANK_PRESETS: BankPreset[] = [
  { name: 'Commercial Bank', country: 'Sri Lanka', countryCode: 'LK', currency: 'LKR' },
  { name: 'Bank of Ceylon (BOC)', country: 'Sri Lanka', countryCode: 'LK', currency: 'LKR' },
  { name: 'DFCC Bank', country: 'Sri Lanka', countryCode: 'LK', currency: 'LKR' },
  { name: 'Sampath Bank', country: 'Sri Lanka', countryCode: 'LK', currency: 'LKR' },
  { name: 'JPMorgan Chase', country: 'United States', countryCode: 'US', currency: 'USD' },
  { name: 'MUFG Bank', country: 'Japan', countryCode: 'JP', currency: 'JPY' },
  { name: 'KB Kookmin Bank', country: 'South Korea', countryCode: 'KR', currency: 'KRW' },
];

export const BANK_DIRECTORY = [
  {
    code: 'LK',
    country: 'Sri Lanka',
    banks: 'Commercial Bank · Bank of Ceylon · DFCC Bank · Sampath Bank · HNB',
  },
  {
    code: 'US',
    country: 'United States',
    banks: 'JPMorgan Chase · Bank of America · Wells Fargo · Citibank',
  },
  {
    code: 'JP',
    country: 'Japan',
    banks: 'MUFG Bank · SMBC · Mizuho Bank',
  },
  {
    code: 'KR',
    country: 'South Korea',
    banks: 'KB Kookmin Bank · Shinhan Bank · Hana Bank · Woori Bank',
  },
] as const;

export function formatCurrency(amount: number, currency: CurrencyCode): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: currency === 'JPY' || currency === 'KRW' ? 0 : 2,
  }).format(amount);
}

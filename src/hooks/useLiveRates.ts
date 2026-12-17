import { useState, useEffect, useCallback } from 'react';
import { CurrencyCode, FALLBACK_RATES_PER_USD } from '../types/hub';

interface RatesResponse {
  base: string;
  rates: Partial<Record<CurrencyCode, number>>;
  updatedAt: string;
  source: string;
  isLive: boolean;
}

export function useLiveRates() {
  const [rates, setRates] = useState<Record<CurrencyCode, number>>(
    FALLBACK_RATES_PER_USD
  );
  const [isLive, setIsLive] = useState(false);
  const [source, setSource] = useState('loading');
  const [updatedAt, setUpdatedAt] = useState<string>('');
  const [loading, setLoading] = useState(true);

  const fetchRates = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/rates');
      if (!res.ok) throw new Error('Failed to load rates');
      const data = (await res.json()) as RatesResponse;
      setRates({
        USD: data.rates.USD ?? FALLBACK_RATES_PER_USD.USD,
        LKR: data.rates.LKR ?? FALLBACK_RATES_PER_USD.LKR,
        EUR: data.rates.EUR ?? FALLBACK_RATES_PER_USD.EUR,
        GBP: data.rates.GBP ?? FALLBACK_RATES_PER_USD.GBP,
        JPY: data.rates.JPY ?? FALLBACK_RATES_PER_USD.JPY,
        KRW: data.rates.KRW ?? FALLBACK_RATES_PER_USD.KRW,
      });
      setIsLive(Boolean(data.isLive));
      setSource(data.source || 'offline-fallback');
      setUpdatedAt(data.updatedAt || '');
    } catch {
      setRates(FALLBACK_RATES_PER_USD);
      setIsLive(false);
      setSource('offline-fallback');
      setUpdatedAt('');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRates();
  }, [fetchRates]);

  return {
    rates,
    isLive,
    source,
    updatedAt,
    loading,
    refreshRates: fetchRates,
  };
}

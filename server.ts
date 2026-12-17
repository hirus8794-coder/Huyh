import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const SUPPORTED_CURRENCIES = ['USD', 'LKR', 'EUR', 'GBP', 'JPY', 'KRW'] as const;

const FALLBACK_RATES: Record<string, number> = {
  USD: 1,
  LKR: 295,
  EUR: 0.92,
  GBP: 0.79,
  JPY: 152,
  KRW: 1380,
};

interface CachedRates {
  rates: Record<string, number>;
  updatedAt: string;
  source: string;
  isLive: boolean;
  fetchedAtMs: number;
}

let ratesCache: CachedRates | null = null;
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

async function fetchLiveUsdRates(): Promise<CachedRates> {
  const now = Date.now();
  if (ratesCache && ratesCache.isLive && now - ratesCache.fetchedAtMs < CACHE_TTL_MS) {
    return ratesCache;
  }

  try {
    const response = await fetch('https://open.er-api.com/v6/latest/USD', {
      signal: AbortSignal.timeout(5000),
      headers: { Accept: 'application/json' },
    });

    if (response.ok) {
      const data = (await response.json()) as {
        result?: string;
        time_last_update_utc?: string;
        rates?: Record<string, number>;
      };

      if (data.result === 'success' && data.rates) {
        const filtered: Record<string, number> = {};
        for (const code of SUPPORTED_CURRENCIES) {
          const val = data.rates[code];
          filtered[code] =
            typeof val === 'number' && Number.isFinite(val) && val > 0
              ? val
              : FALLBACK_RATES[code];
        }
        ratesCache = {
          rates: filtered,
          updatedAt: data.time_last_update_utc || new Date().toUTCString(),
          source: 'open.er-api.com',
          isLive: true,
          fetchedAtMs: now,
        };
        return ratesCache;
      }
    }
  } catch {
    // Fall through to fallback
  }

  if (ratesCache) {
    return ratesCache;
  }

  return {
    rates: { ...FALLBACK_RATES },
    updatedAt: new Date().toUTCString(),
    source: 'offline-fallback',
    isLive: false,
    fetchedAtMs: now,
  };
}

async function startServer() {
  const app = express();
  app.use(express.json());

  app.get('/api/rates', async (_req, res) => {
    const payload = await fetchLiveUsdRates();
    res.json({
      base: 'USD',
      rates: payload.rates,
      updatedAt: payload.updatedAt,
      source: payload.source,
      isLive: payload.isLive,
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();

const express = require('express');
const axios = require('axios');
const cors = require('cors');
const NodeCache = require('node-cache');

const app = express();
const cache = new NodeCache({ stdTTL: 30 }); // cache 30 seconds

app.use(cors());
app.use(express.json());

const NEPSE_BASE = 'https://nepalstock.com/api';

// Helper — fetch with caching
async function fetchWithCache(key, url, options = {}) {
  const cached = cache.get(key);
  if (cached) return cached;

  const response = await axios.get(url, {
    ...options,
    headers: {
      'User-Agent': 'Mozilla/5.0',
      'Accept': 'application/json',
      ...options.headers,
    },
    timeout: 10000,
  });

  cache.set(key, response.data);
  return response.data;
}

// ── Health check ─────────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({ status: 'NEPSE API running', time: new Date().toISOString() });
});

// ── Market Status ─────────────────────────────────────────────────
app.get('/market-status', async (req, res) => {
  try {
    const data = await fetchWithCache('market-status', `${NEPSE_BASE}/nots/nepse-data/market-open`);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch market status', detail: err.message });
  }
});

// ── NEPSE Index ───────────────────────────────────────────────────
app.get('/nepse-index', async (req, res) => {
  try {
    const data = await fetchWithCache('nepse-index', `${NEPSE_BASE}/nots/nepse-data/index`);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch NEPSE index', detail: err.message });
  }
});

// ── Today's Price (all stocks) ────────────────────────────────────
app.get('/stocks', async (req, res) => {
  try {
    const data = await fetchWithCache('stocks', `${NEPSE_BASE}/nots/security/floorSheet`);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch stocks', detail: err.message });
  }
});

// ── Top Gainers ───────────────────────────────────────────────────
app.get('/top-gainers', async (req, res) => {
  try {
    const data = await fetchWithCache('top-gainers', `${NEPSE_BASE}/nots/nepse-data/top-ten/top-gainer`);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch top gainers', detail: err.message });
  }
});

// ── Top Losers ────────────────────────────────────────────────────
app.get('/top-losers', async (req, res) => {
  try {
    const data = await fetchWithCache('top-losers', `${NEPSE_BASE}/nots/nepse-data/top-ten/top-loser`);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch top losers', detail: err.message });
  }
});

// ── Top by Volume (Top Trades) ────────────────────────────────────
app.get('/top-trades', async (req, res) => {
  try {
    const data = await fetchWithCache('top-trades', `${NEPSE_BASE}/nots/nepse-data/top-ten/top-transaction`);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch top trades', detail: err.message });
  }
});

// ── Single Stock Detail ───────────────────────────────────────────
app.get('/stock/:symbol', async (req, res) => {
  try {
    const symbol = req.params.symbol.toUpperCase();
    const data = await fetchWithCache(
      `stock-${symbol}`,
      `${NEPSE_BASE}/nots/security/floorSheet/${symbol}`
    );
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: `Failed to fetch stock ${req.params.symbol}`, detail: err.message });
  }
});

// ── IPO / FPO ─────────────────────────────────────────────────────
app.get('/ipo', async (req, res) => {
  try {
    const data = await fetchWithCache('ipo', `${NEPSE_BASE}/nots/ipo`);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch IPO data', detail: err.message });
  }
});

// ── Right Shares ──────────────────────────────────────────────────
app.get('/right-shares', async (req, res) => {
  try {
    const data = await fetchWithCache('right-shares', `${NEPSE_BASE}/nots/right-share`);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch right shares', detail: err.message });
  }
});

// ── Sub Indices ───────────────────────────────────────────────────
app.get('/sub-indices', async (req, res) => {
  try {
    const data = await fetchWithCache('sub-indices', `${NEPSE_BASE}/nots/nepse-data/sub-indices`);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch sub indices', detail: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`NEPSE backend running on port ${PORT}`));
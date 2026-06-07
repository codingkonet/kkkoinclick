'use strict';

const fs = require('fs');
const path = require('path');
const express = require('express');
const store = require('./src/store');

const app = express();
const PORT = process.env.PORT || 4000;

// --- Supabase config -------------------------------------------------------

function loadSupabaseConfig() {
  const cfg = {
    url: process.env.SUPABASE_URL || '',
    anonKey: process.env.SUPABASE_ANON_KEY || '',
  };
  try {
    const file = path.join(__dirname, 'supabase.config.json');
    if (fs.existsSync(file)) {
      const j = JSON.parse(fs.readFileSync(file, 'utf8'));
      cfg.url = cfg.url || j.url || '';
      cfg.anonKey = cfg.anonKey || j.anonKey || '';
    }
  } catch (err) {
    console.error('[supabase] could not read supabase.config.json:', err.message);
  }
  cfg.url = String(cfg.url).replace(/\/+$/, '');
  return cfg;
}

const SUPA = loadSupabaseConfig();
const SUPA_READY = Boolean(SUPA.url && SUPA.anonKey);
if (!SUPA_READY) {
  console.warn('\n  ⚠ Supabase is not configured. Auth will not work until you fill in');
  console.warn('    supabase.config.json (or set SUPABASE_URL / SUPABASE_ANON_KEY).\n');
}

/**
 * Verify the caller's Supabase access token and attach req.userId.
 * Validation is delegated to Supabase's /auth/v1/user endpoint, so no
 * JWT secret is needed on the server.
 */
async function requireAuth(req, res, next) {
  if (!SUPA_READY) return res.status(503).json({ error: 'Supabase is not configured on the server' });
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Not authenticated' });
  try {
    const r = await fetch(`${SUPA.url}/auth/v1/user`, {
      headers: { apikey: SUPA.anonKey, Authorization: `Bearer ${token}` },
    });
    if (!r.ok) return res.status(401).json({ error: 'Invalid or expired session' });
    const user = await r.json();
    if (!user || !user.id) return res.status(401).json({ error: 'Invalid session' });
    req.userId = user.id;
    next();
  } catch (err) {
    console.error('[auth] verification failed:', err.message);
    res.status(401).json({ error: 'Could not verify session' });
  }
}

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public'), {
  index: false,
  // Revalidate on every request so edited CSS/JS are picked up without
  // forcing a hard refresh (ETag still yields fast 304s when unchanged).
  setHeaders: (res) => res.setHeader('Cache-Control', 'no-cache'),
}));

// Public config for the frontend (anon key is safe to expose).
app.get('/api/config', (req, res) => {
  res.json({ url: SUPA.url, anonKey: SUPA.anonKey, configured: SUPA_READY });
});

// Everything else under /api requires a valid Supabase session.
app.use('/api', requireAuth);

// --- helpers ---------------------------------------------------------------

function asNumber(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : NaN;
}

function validTxn(body) {
  const amount = asNumber(body.amount);
  const errors = [];
  if (!body.type || !['income', 'expense'].includes(body.type)) errors.push('type must be income or expense');
  if (!Number.isFinite(amount) || amount <= 0) errors.push('amount must be a positive number');
  if (!body.categoryId) errors.push('categoryId is required');
  if (!body.date || isNaN(Date.parse(body.date))) errors.push('date is invalid');
  return errors;
}

// --- settings --------------------------------------------------------------

app.get('/api/settings', (req, res) => {
  res.json(store.getUserData(req.userId).settings);
});

app.put('/api/settings', (req, res) => {
  const data = store.getUserData(req.userId);
  const { currency, currencySymbol, name } = req.body || {};
  if (typeof currency === 'string') data.settings.currency = currency;
  if (typeof currencySymbol === 'string') data.settings.currencySymbol = currencySymbol;
  if (typeof name === 'string') data.settings.name = name;
  store.persist();
  res.json(data.settings);
});

// --- categories ------------------------------------------------------------

app.get('/api/categories', (req, res) => {
  res.json(store.getUserData(req.userId).categories);
});

app.post('/api/categories', (req, res) => {
  const data = store.getUserData(req.userId);
  const { name, type, color, icon } = req.body || {};
  if (!name || !['income', 'expense'].includes(type)) {
    return res.status(400).json({ error: 'name and a valid type are required' });
  }
  const category = {
    id: store.id('cat'),
    name: String(name).trim(),
    type,
    color: color || '#64748b',
    icon: icon || '📦',
  };
  data.categories.push(category);
  store.persist();
  res.status(201).json(category);
});

app.put('/api/categories/:id', (req, res) => {
  const data = store.getUserData(req.userId);
  const cat = data.categories.find((c) => c.id === req.params.id);
  if (!cat) return res.status(404).json({ error: 'category not found' });
  const { name, color, icon } = req.body || {};
  if (typeof name === 'string') cat.name = name.trim();
  if (typeof color === 'string') cat.color = color;
  if (typeof icon === 'string') cat.icon = icon;
  store.persist();
  res.json(cat);
});

app.delete('/api/categories/:id', (req, res) => {
  const data = store.getUserData(req.userId);
  const idx = data.categories.findIndex((c) => c.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'category not found' });
  const inUse = data.transactions.some((t) => t.categoryId === req.params.id);
  if (inUse) return res.status(409).json({ error: 'category is used by transactions' });
  data.categories.splice(idx, 1);
  delete data.budgets[req.params.id];
  store.persist();
  res.status(204).end();
});

// --- transactions ----------------------------------------------------------

app.get('/api/transactions', (req, res) => {
  let txns = [...store.getUserData(req.userId).transactions];
  const { month, type, categoryId } = req.query;
  if (month) txns = txns.filter((t) => t.date.slice(0, 7) === month); // YYYY-MM
  if (type) txns = txns.filter((t) => t.type === type);
  if (categoryId) txns = txns.filter((t) => t.categoryId === categoryId);
  txns.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : (a.createdAt < b.createdAt ? 1 : -1)));
  res.json(txns);
});

app.post('/api/transactions', (req, res) => {
  const errors = validTxn(req.body || {});
  if (errors.length) return res.status(400).json({ error: errors.join(', ') });
  const data = store.getUserData(req.userId);
  const txn = {
    id: store.id('txn'),
    type: req.body.type,
    amount: Math.round(asNumber(req.body.amount) * 100) / 100,
    categoryId: req.body.categoryId,
    date: new Date(req.body.date).toISOString().slice(0, 10),
    note: (req.body.note || '').toString().slice(0, 280),
    createdAt: new Date().toISOString(),
  };
  data.transactions.push(txn);
  store.persist();
  res.status(201).json(txn);
});

app.put('/api/transactions/:id', (req, res) => {
  const data = store.getUserData(req.userId);
  const txn = data.transactions.find((t) => t.id === req.params.id);
  if (!txn) return res.status(404).json({ error: 'transaction not found' });
  const merged = { ...txn, ...req.body };
  const errors = validTxn(merged);
  if (errors.length) return res.status(400).json({ error: errors.join(', ') });
  txn.type = merged.type;
  txn.amount = Math.round(asNumber(merged.amount) * 100) / 100;
  txn.categoryId = merged.categoryId;
  txn.date = new Date(merged.date).toISOString().slice(0, 10);
  txn.note = (merged.note || '').toString().slice(0, 280);
  store.persist();
  res.json(txn);
});

app.delete('/api/transactions/:id', (req, res) => {
  const data = store.getUserData(req.userId);
  const idx = data.transactions.findIndex((t) => t.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'transaction not found' });
  data.transactions.splice(idx, 1);
  store.persist();
  res.status(204).end();
});

// --- budgets ---------------------------------------------------------------

app.get('/api/budgets', (req, res) => {
  res.json(store.getUserData(req.userId).budgets);
});

app.put('/api/budgets', (req, res) => {
  const data = store.getUserData(req.userId);
  const body = req.body || {};
  const next = {};
  for (const [catId, limit] of Object.entries(body)) {
    const n = asNumber(limit);
    if (Number.isFinite(n) && n > 0) next[catId] = Math.round(n * 100) / 100;
  }
  data.budgets = next;
  store.persist();
  res.json(data.budgets);
});

// --- summary ---------------------------------------------------------------

app.get('/api/summary', (req, res) => {
  const data = store.getUserData(req.userId);
  const month = req.query.month; // optional YYYY-MM
  const txns = month ? data.transactions.filter((t) => t.date.slice(0, 7) === month) : data.transactions;
  let income = 0, expense = 0;
  const byCategory = {};
  for (const t of txns) {
    if (t.type === 'income') income += t.amount;
    else {
      expense += t.amount;
      byCategory[t.categoryId] = (byCategory[t.categoryId] || 0) + t.amount;
    }
  }
  // all-time balance regardless of month filter
  let balance = 0;
  for (const t of data.transactions) balance += t.type === 'income' ? t.amount : -t.amount;
  res.json({ income, expense, net: income - expense, balance, byCategory, count: txns.length });
});

// --- export / import -------------------------------------------------------

app.get('/api/export', (req, res) => {
  res.setHeader('Content-Disposition', 'attachment; filename="koinclick-backup.json"');
  res.json(store.getUserData(req.userId));
});

// --- pages -----------------------------------------------------------------

const page = (name) => (req, res) => res.sendFile(path.join(__dirname, 'public', name));

app.get('/', page('landing.html'));
app.get('/login', page('login.html'));
app.get('/signup', page('signup.html'));
// The budget app SPA lives under /app (auth required client-side).
app.get(['/app', '/app/*'], page('index.html'));

// Unknown API routes -> JSON 404; everything else -> landing page.
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));
app.get('*', (req, res) => res.redirect('/'));

store.loadSync();
app.listen(PORT, () => {
  console.log(`\n  KoinCLICK is running → http://localhost:${PORT}\n`);
});

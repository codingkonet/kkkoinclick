'use strict';

/**
 * Tiny JSON-file backed data store.
 * No native dependencies — works anywhere Node runs.
 * Writes are serialized through a promise chain and written atomically.
 */

const fs = require('fs');
const fsp = require('fs/promises');
const path = require('path');
const crypto = require('crypto');

const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

const DEFAULT_CATEGORIES = [
  // --- Income ---
  { id: 'cat_salary', name: 'Salary', type: 'income', color: '#22c55e', icon: '💼' },
  { id: 'cat_freelance', name: 'Freelance', type: 'income', color: '#10b981', icon: '🧾' },
  { id: 'cat_business', name: 'Business', type: 'income', color: '#059669', icon: '🏢' },
  { id: 'cat_investments', name: 'Investments', type: 'income', color: '#34d399', icon: '📈' },
  { id: 'cat_interest', name: 'Interest', type: 'income', color: '#2dd4bf', icon: '🏦' },
  { id: 'cat_rental_income', name: 'Rental Income', type: 'income', color: '#4ade80', icon: '🏘️' },
  { id: 'cat_refunds', name: 'Refunds', type: 'income', color: '#86efac', icon: '↩️' },
  { id: 'cat_gifts', name: 'Gifts', type: 'income', color: '#84cc16', icon: '🎁' },
  { id: 'cat_other_income', name: 'Other Income', type: 'income', color: '#65a30d', icon: '💰' },

  // --- Expenses ---
  { id: 'cat_housing', name: 'Housing & Rent', type: 'expense', color: '#6366f1', icon: '🏠' },
  { id: 'cat_food', name: 'Food & Groceries', type: 'expense', color: '#f97316', icon: '🛒' },
  { id: 'cat_dining', name: 'Dining Out', type: 'expense', color: '#fb923c', icon: '🍽️' },
  { id: 'cat_transport', name: 'Transport', type: 'expense', color: '#0ea5e9', icon: '🚗' },
  { id: 'cat_fuel', name: 'Fuel', type: 'expense', color: '#0284c7', icon: '⛽' },
  { id: 'cat_utilities', name: 'Utilities', type: 'expense', color: '#eab308', icon: '💡' },
  { id: 'cat_phone', name: 'Phone & Internet', type: 'expense', color: '#38bdf8', icon: '📱' },
  { id: 'cat_subscriptions', name: 'Subscriptions', type: 'expense', color: '#818cf8', icon: '🔁' },
  { id: 'cat_health', name: 'Health & Medical', type: 'expense', color: '#ef4444', icon: '🩺' },
  { id: 'cat_fitness', name: 'Fitness', type: 'expense', color: '#f43f5e', icon: '🏋️' },
  { id: 'cat_insurance', name: 'Insurance', type: 'expense', color: '#94a3b8', icon: '🛡️' },
  { id: 'cat_entertainment', name: 'Entertainment', type: 'expense', color: '#a855f7', icon: '🎬' },
  { id: 'cat_shopping', name: 'Shopping', type: 'expense', color: '#ec4899', icon: '🛍️' },
  { id: 'cat_personal_care', name: 'Personal Care', type: 'expense', color: '#f472b6', icon: '💅' },
  { id: 'cat_education', name: 'Education', type: 'expense', color: '#3b82f6', icon: '🎓' },
  { id: 'cat_travel', name: 'Travel', type: 'expense', color: '#06b6d4', icon: '✈️' },
  { id: 'cat_kids', name: 'Kids & Family', type: 'expense', color: '#fbbf24', icon: '👶' },
  { id: 'cat_pets', name: 'Pets', type: 'expense', color: '#d97706', icon: '🐾' },
  { id: 'cat_gifts_donations', name: 'Gifts & Donations', type: 'expense', color: '#c084fc', icon: '🎀' },
  { id: 'cat_taxes', name: 'Taxes & Fees', type: 'expense', color: '#78716c', icon: '🧾' },
  { id: 'cat_debt', name: 'Debt & Loans', type: 'expense', color: '#dc2626', icon: '💳' },
  { id: 'cat_savings', name: 'Savings', type: 'expense', color: '#14b8a6', icon: '🐖' },
  { id: 'cat_other', name: 'Other', type: 'expense', color: '#64748b', icon: '📦' },
];

function defaultUserData() {
  return {
    settings: { currency: 'USD', currencySymbol: '$', name: 'My Budget' },
    categories: structuredClone(DEFAULT_CATEGORIES),
    transactions: [],
    budgets: {}, // { [categoryId]: monthlyLimitNumber }
  };
}

function defaultData() {
  // Data is namespaced per authenticated Supabase user id.
  return { users: {} };
}

let cache = null;
let writeChain = Promise.resolve();

function ensureDirSync() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
}

function loadSync() {
  ensureDirSync();
  if (!fs.existsSync(DB_FILE)) {
    cache = defaultData();
    fs.writeFileSync(DB_FILE, JSON.stringify(cache, null, 2));
    return cache;
  }
  try {
    cache = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
  } catch (err) {
    // Corrupt file — back it up and start fresh so the app still boots.
    const backup = DB_FILE + '.corrupt.' + Date.now();
    try { fs.copyFileSync(DB_FILE, backup); } catch (_) {}
    cache = defaultData();
    fs.writeFileSync(DB_FILE, JSON.stringify(cache, null, 2));
  }
  // Backfill any missing top-level keys for forward compatibility.
  if (!cache.users || typeof cache.users !== 'object') cache.users = {};

  // Add any newly-shipped default categories to existing users, without
  // touching their transactions or their own custom/edited categories.
  let changed = false;
  for (const userId of Object.keys(cache.users)) {
    const bucket = cache.users[userId];
    if (!Array.isArray(bucket.categories)) { bucket.categories = structuredClone(DEFAULT_CATEGORIES); changed = true; continue; }
    const have = new Set(bucket.categories.map((c) => c.id));
    for (const def of DEFAULT_CATEGORIES) {
      if (!have.has(def.id)) { bucket.categories.push(structuredClone(def)); changed = true; }
    }
  }
  if (changed) {
    try { fs.writeFileSync(DB_FILE, JSON.stringify(cache, null, 2)); } catch (_) {}
  }
  return cache;
}

function getData() {
  if (!cache) loadSync();
  return cache;
}

/**
 * Return the data bucket for a given user, creating a seeded one on first use.
 */
function getUserData(userId) {
  const data = getData();
  if (!data.users[userId]) {
    data.users[userId] = defaultUserData();
    persist();
  }
  return data.users[userId];
}

function persist() {
  // Serialize writes; write to a temp file then rename for atomicity.
  writeChain = writeChain.then(async () => {
    const tmp = DB_FILE + '.tmp';
    await fsp.writeFile(tmp, JSON.stringify(cache, null, 2));
    await fsp.rename(tmp, DB_FILE);
  }).catch((err) => {
    console.error('[store] write failed:', err);
  });
  return writeChain;
}

function id(prefix) {
  return prefix + '_' + crypto.randomBytes(8).toString('hex');
}

module.exports = { getData, getUserData, persist, id, loadSync, DEFAULT_CATEGORIES };

'use strict';

/* ---------------------------------------------------------------------------
 * KoinCLICK frontend — vanilla JS SPA talking to the Express API.
 * ------------------------------------------------------------------------- */

let sbClient = null; // Supabase client, set during init()

async function authHeader() {
  if (!sbClient) return {};
  const { data } = await sbClient.auth.getSession();
  const token = data.session && data.session.access_token;
  return token ? { Authorization: 'Bearer ' + token } : {};
}

const api = {
  async req(method, url, body) {
    const opts = { method, headers: { ...(await authHeader()) } };
    if (body !== undefined) {
      opts.headers['Content-Type'] = 'application/json';
      opts.body = JSON.stringify(body);
    }
    const res = await fetch(url, opts);
    if (res.status === 401) { location.href = '/login'; throw new Error('Not authenticated'); }
    if (res.status === 204) return null;
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
    return data;
  },
  get: (u) => api.req('GET', u),
  post: (u, b) => api.req('POST', u, b),
  put: (u, b) => api.req('PUT', u, b),
  del: (u) => api.req('DELETE', u),
};

const state = {
  settings: { currencySymbol: '$', currency: 'USD', name: 'My Budget' },
  categories: [],
  transactions: [],
  budgets: {},
  month: new Date().toISOString().slice(0, 7),
  charts: { category: null, trend: null },
};

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

// Translation helper (falls back to the key if i18n hasn't loaded yet).
const tr = (key) => (window.i18n ? window.i18n.t(key) : key);

const catById = (id) => state.categories.find((c) => c.id === id);
const money = (n) => {
  const sym = state.settings.currencySymbol || '$';
  const v = Math.abs(Number(n) || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return (n < 0 ? '-' : '') + sym + v;
};
const monthLabel = (ym) => {
  const [y, m] = ym.split('-');
  return new Date(Number(y), Number(m) - 1, 1).toLocaleString(undefined, { month: 'short', year: 'numeric' });
};

function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => { el.hidden = true; }, 2600);
}

/* ---------------------------- Data loading ------------------------------- */

async function loadAll() {
  const [settings, categories, budgets] = await Promise.all([
    api.get('/api/settings'),
    api.get('/api/categories'),
    api.get('/api/budgets'),
  ]);
  state.settings = settings;
  state.categories = categories;
  state.budgets = budgets;
  await loadTransactions();
}

async function loadTransactions() {
  state.transactions = await api.get('/api/transactions');
}

/* ------------------------------ Navigation ------------------------------- */

function switchView(view) {
  $$('.nav-item').forEach((b) => b.classList.toggle('active', b.dataset.view === view));
  $$('.view').forEach((v) => v.classList.toggle('active', v.dataset.view === view));
  const titleKeys = { dashboard: 'nav.dashboard', transactions: 'nav.transactions', budgets: 'nav.budgets', categories: 'nav.categories', settings: 'nav.settings' };
  $('#viewTitle').textContent = tr(titleKeys[view] || 'tagline');
  if (view === 'dashboard') renderDashboard();
  if (view === 'transactions') renderTransactions();
  if (view === 'budgets') renderBudgets();
  if (view === 'categories') renderCategories();
  if (view === 'settings') renderSettings();
}

/* ------------------------------ Dashboard -------------------------------- */

function txnsForMonth(ym) {
  return state.transactions.filter((t) => t.date.slice(0, 7) === ym);
}

function renderDashboard() {
  const month = state.month;
  const monthTxns = txnsForMonth(month);
  let income = 0, expense = 0;
  const byCat = {};
  for (const t of monthTxns) {
    if (t.type === 'income') income += t.amount;
    else { expense += t.amount; byCat[t.categoryId] = (byCat[t.categoryId] || 0) + t.amount; }
  }
  let balance = 0;
  for (const t of state.transactions) balance += t.type === 'income' ? t.amount : -t.amount;

  $('#statBalance').textContent = money(balance);
  $('#statIncome').textContent = money(income);
  $('#statExpense').textContent = money(expense);
  $('#statNet').textContent = money(income - expense);
  $('#statNet').style.color = income - expense >= 0 ? 'var(--income)' : 'var(--expense)';

  renderCategoryChart(byCat);
  renderTrendChart();

  // recent (latest 6 overall)
  const recent = [...state.transactions].slice(0, 6);
  $('#recentList').innerHTML = recent.length
    ? recent.map(txnRow).join('')
    : `<div class="empty">${tr('empty.noTxns')}</div>`;
}

function renderCategoryChart(byCat) {
  const entries = Object.entries(byCat).sort((a, b) => b[1] - a[1]);
  const labels = entries.map(([id]) => (catById(id)?.name || 'Unknown'));
  const values = entries.map(([, v]) => v);
  const colors = entries.map(([id]) => catById(id)?.color || '#64748b');
  const ctx = $('#categoryChart');
  if (state.charts.category) state.charts.category.destroy();
  if (!entries.length) {
    ctx.getContext('2d').clearRect(0, 0, ctx.width, ctx.height);
    return;
  }
  state.charts.category = new Chart(ctx, {
    type: 'doughnut',
    data: { labels, datasets: [{ data: values, backgroundColor: colors, borderColor: '#151d36', borderWidth: 2 }] },
    options: {
      responsive: true, maintainAspectRatio: false, cutout: '62%',
      plugins: {
        legend: { position: 'right', labels: { color: '#93a0bd', boxWidth: 12, padding: 12 } },
        tooltip: { callbacks: { label: (c) => `${c.label}: ${money(c.parsed)}` } },
      },
    },
  });
}

function renderTrendChart() {
  const months = [];
  const base = new Date(state.month + '-01T00:00:00');
  for (let i = 5; i >= 0; i--) {
    const d = new Date(base.getFullYear(), base.getMonth() - i, 1);
    months.push(d.toISOString().slice(0, 7));
  }
  const incomeData = months.map((m) => txnsForMonth(m).filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0));
  const expenseData = months.map((m) => txnsForMonth(m).filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0));
  const ctx = $('#trendChart');
  if (state.charts.trend) state.charts.trend.destroy();
  state.charts.trend = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: months.map(monthLabel),
      datasets: [
        { label: 'Income', data: incomeData, backgroundColor: '#22c55e', borderRadius: 6 },
        { label: 'Expense', data: expenseData, backgroundColor: '#f97316', borderRadius: 6 },
      ],
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: {
        legend: { labels: { color: '#93a0bd' } },
        tooltip: { callbacks: { label: (c) => `${c.dataset.label}: ${money(c.parsed.y)}` } },
      },
      scales: {
        x: { ticks: { color: '#93a0bd' }, grid: { display: false } },
        y: { ticks: { color: '#93a0bd', callback: (v) => money(v) }, grid: { color: '#26314f' } },
      },
    },
  });
}

/* ----------------------------- Transactions ------------------------------ */

function txnRow(t) {
  const cat = catById(t.categoryId) || { name: 'Unknown', color: '#64748b', icon: '❔' };
  return `
    <div class="txn" data-id="${t.id}">
      <div class="txn-icon" style="background:${cat.color}22;color:${cat.color}">${cat.icon || '📦'}</div>
      <div class="txn-main">
        <span class="txn-cat">${escapeHtml(cat.name)}</span>
        <span class="txn-note">${escapeHtml(t.note || '')}</span>
      </div>
      <span class="txn-date">${formatDate(t.date)}</span>
      <span class="txn-amount ${t.type}">${t.type === 'income' ? '+' : '-'}${money(t.amount)}</span>
      <span class="txn-actions">
        <button class="icon-btn" data-edit="${t.id}" title="Edit">✏️</button>
        <button class="icon-btn danger" data-del="${t.id}" title="Delete">🗑️</button>
      </span>
    </div>`;
}

function renderTransactions() {
  const type = $('#filterType').value;
  const catId = $('#filterCategory').value;
  let list = state.transactions.filter((t) => t.date.slice(0, 7) === state.month);
  if (type) list = list.filter((t) => t.type === type);
  if (catId) list = list.filter((t) => t.categoryId === catId);
  $('#txnList').innerHTML = list.length
    ? list.map(txnRow).join('')
    : `<div class="empty">${tr('empty.noMatch')}</div>`;
}

/* ------------------------------- Budgets --------------------------------- */

function renderBudgets() {
  const expenseCats = state.categories.filter((c) => c.type === 'expense');
  const monthTxns = txnsForMonth(state.month).filter((t) => t.type === 'expense');
  const spent = {};
  for (const t of monthTxns) spent[t.categoryId] = (spent[t.categoryId] || 0) + t.amount;

  $('#budgetList').innerHTML = expenseCats.map((c) => {
    const limit = state.budgets[c.id] || 0;
    const used = spent[c.id] || 0;
    const pct = limit > 0 ? Math.min(100, (used / limit) * 100) : 0;
    const over = limit > 0 && used > limit;
    const color = over ? 'var(--danger)' : pct > 80 ? '#eab308' : 'var(--income)';
    return `
      <div class="budget-row">
        <div class="budget-info">
          <div class="budget-top">
            <span class="budget-name"><span>${c.icon || '📦'}</span>${escapeHtml(c.name)}</span>
            <span class="budget-amt">${money(used)} ${limit ? '/ ' + money(limit) : ''} ${over ? '⚠️' : ''}</span>
          </div>
          <div class="bar"><span style="width:${pct}%;background:${color}"></span></div>
        </div>
        <input type="number" min="0" step="1" placeholder="No limit" value="${limit || ''}" data-budget="${c.id}" />
      </div>`;
  }).join('') || `<div class="empty">${tr('empty.addExpenseFirst')}</div>`;
}

/* ------------------------------ Categories ------------------------------- */

function renderCategories() {
  $('#categoryList').innerHTML = state.categories.map((c) => `
    <div class="cat-item">
      <div class="cat-swatch" style="background:${c.color}22;color:${c.color}">${c.icon || '📦'}</div>
      <div>
        <div class="cat-name">${escapeHtml(c.name)}</div>
        <div class="cat-type">${c.type}</div>
      </div>
      <div class="spacer"></div>
      <button class="icon-btn danger" data-delcat="${c.id}" title="Delete">🗑️</button>
    </div>`).join('');
}

/* ------------------------------- Settings -------------------------------- */

function renderSettings() {
  const f = $('#settingsForm');
  f.name.value = state.settings.name || '';
  f.currency.value = state.settings.currency || '';
  f.currencySymbol.value = state.settings.currencySymbol || '';
  if (window.KOINCLICK_THEME) {
    const select = document.getElementById('themeSelect');
    if (select) select.value = window.KOINCLICK_THEME.getCurrentTheme();
  }
}

/* -------------------------------- Modal ---------------------------------- */

function populateCategorySelect(select, type) {
  const cats = state.categories.filter((c) => c.type === type);
  select.innerHTML = cats.map((c) => `<option value="${c.id}">${c.icon || ''} ${escapeHtml(c.name)}</option>`).join('');
}

function openModal(txn) {
  const form = $('#txnForm');
  form.reset();
  $('#modalTitle').textContent = txn ? tr('modal.edit') : tr('modal.add');
  const type = txn ? txn.type : 'expense';
  form.querySelector(`input[name="type"][value="${type}"]`).checked = true;
  populateCategorySelect(form.categoryId, type);
  if (txn) {
    form.id.value = txn.id;
    form.amount.value = txn.amount;
    form.categoryId.value = txn.categoryId;
    form.date.value = txn.date;
    form.note.value = txn.note || '';
  } else {
    form.id.value = '';
    form.date.value = new Date().toISOString().slice(0, 10);
  }
  $('#modal').hidden = false;
}

function closeModal() { $('#modal').hidden = true; }

/* ------------------------------- Helpers --------------------------------- */

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function formatDate(d) {
  return new Date(d + 'T00:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function refreshCategoryFilters() {
  const sel = $('#filterCategory');
  sel.innerHTML = `<option value="">${tr('filter.allCategories')}</option>` +
    state.categories.map((c) => `<option value="${c.id}">${c.icon || ''} ${escapeHtml(c.name)}</option>`).join('');
}

function attachThemeSelector() {
  const select = document.getElementById('themeSelect');
  if (!select) return;
  select.addEventListener('change', (e) => {
    if (window.KOINCLICK_THEME) {
      window.KOINCLICK_THEME.applyTheme(e.target.value);
      toast('Theme updated');
    }
  });
}

/* ------------------------------- Events ---------------------------------- */

function wireEvents() {
  $$('.nav-item').forEach((b) => b.addEventListener('click', () => switchView(b.dataset.view)));
  $$('[data-goto]').forEach((b) => b.addEventListener('click', () => switchView(b.dataset.goto)));

  $('#monthFilter').addEventListener('change', (e) => {
    state.month = e.target.value || new Date().toISOString().slice(0, 7);
    const active = $('.nav-item.active').dataset.view;
    switchView(active);
  });

  $('#addBtn').addEventListener('click', () => openModal(null));
  $('#modalClose').addEventListener('click', closeModal);
  $('#modalCancel').addEventListener('click', closeModal);
  $('#modal').addEventListener('click', (e) => { if (e.target.id === 'modal') closeModal(); });

  // switch category options when type radio changes
  $$('#txnForm input[name="type"]').forEach((r) => r.addEventListener('change', (e) => {
    populateCategorySelect($('#txnForm').categoryId, e.target.value);
  }));

  // transaction submit
  $('#txnForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.target;
    const payload = {
      type: f.type.value,
      amount: parseFloat(f.amount.value),
      categoryId: f.categoryId.value,
      date: f.date.value,
      note: f.note.value.trim(),
    };
    try {
      if (f.id.value) await api.put(`/api/transactions/${f.id.value}`, payload);
      else await api.post('/api/transactions', payload);
      await loadTransactions();
      closeModal();
      switchView($('.nav-item.active').dataset.view);
      toast(f.id.value ? tr('toast.updated') : tr('toast.added'));
    } catch (err) { toast('Error: ' + err.message); }
  });

  // delegated clicks for edit/delete
  document.body.addEventListener('click', async (e) => {
    const edit = e.target.closest('[data-edit]');
    const del = e.target.closest('[data-del]');
    const delcat = e.target.closest('[data-delcat]');
    if (edit) {
      const t = state.transactions.find((x) => x.id === edit.dataset.edit);
      if (t) openModal(t);
    } else if (del) {
      if (!confirm(tr('confirm.delTxn'))) return;
      try {
        await api.del(`/api/transactions/${del.dataset.del}`);
        await loadTransactions();
        switchView($('.nav-item.active').dataset.view);
        toast(tr('toast.deleted'));
      } catch (err) { toast('Error: ' + err.message); }
    } else if (delcat) {
      if (!confirm(tr('confirm.delCat'))) return;
      try {
        await api.del(`/api/categories/${delcat.dataset.delcat}`);
        state.categories = await api.get('/api/categories');
        refreshCategoryFilters();
        renderCategories();
        toast(tr('toast.catDeleted'));
      } catch (err) { toast('Error: ' + err.message); }
    }
  });

  // filters
  $('#filterType').addEventListener('change', renderTransactions);
  $('#filterCategory').addEventListener('change', renderTransactions);

  // category form
  $('#categoryForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.target;
    try {
      await api.post('/api/categories', {
        name: f.name.value.trim(),
        type: f.type.value,
        icon: f.icon.value.trim() || '📦',
        color: f.color.value,
      });
      state.categories = await api.get('/api/categories');
      f.reset();
      f.color.value = '#6366f1';
      refreshCategoryFilters();
      renderCategories();
      toast(tr('toast.catAdded'));
    } catch (err) { toast('Error: ' + err.message); }
  });

  // budgets save
  $('#saveBudgets').addEventListener('click', async () => {
    const payload = {};
    $$('#budgetList input[data-budget]').forEach((i) => {
      const v = parseFloat(i.value);
      if (Number.isFinite(v) && v > 0) payload[i.dataset.budget] = v;
    });
    try {
      state.budgets = await api.put('/api/budgets', payload);
      renderBudgets();
      toast(tr('toast.budgetsSaved'));
    } catch (err) { toast('Error: ' + err.message); }
  });

  // settings save
  $('#settingsForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.target;
    try {
      state.settings = await api.put('/api/settings', {
        name: f.name.value.trim(),
        currency: f.currency.value.trim() || 'USD',
        currencySymbol: f.currencySymbol.value.trim() || '$',
      });
      toast(tr('toast.settingsSaved'));
      switchView('dashboard');
    } catch (err) { toast('Error: ' + err.message); }
  });

  // keyboard: Esc closes modal
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
}

/* -------------------------------- Boot ----------------------------------- */

async function requireSession() {
  const { client, cfg } = await window.KoinSupabase;
  if (!cfg.configured || !client) {
    document.body.innerHTML =
      '<div style="max-width:560px;margin:14vh auto;text-align:center;font-family:inherit;color:#e8edf7">' +
      '<h2>🪙 KoinCLICK isn\'t connected yet</h2>' +
      '<p style="color:#93a0bd">Add your Supabase <code>url</code> and <code>anonKey</code> to ' +
      '<code>supabase.config.json</code> and restart the server.</p>' +
      '<p><a href="/" style="color:#6366f1">← Back to home</a></p></div>';
    throw new Error('Supabase not configured');
  }
  sbClient = client;
  const { data: { session } } = await client.auth.getSession();
  if (!session) { location.href = '/login'; throw new Error('No session'); }
  // Reflect the signed-in user and react to sign-out.
  $('#accountEmail').textContent = session.user.email || tr('account.signedIn');
  client.auth.onAuthStateChange((_evt, s) => { if (!s) location.href = '/login'; });
  return session;
}

async function init() {
  $('#monthFilter').value = state.month;
  try {
    await requireSession();
  } catch (err) {
    return; // redirected or showed config notice
  }
  wireEvents();
  $('#logoutBtn').addEventListener('click', async () => {
    try { await sbClient.auth.signOut(); } finally { location.href = '/'; }
  });
  // Re-render dynamic content (lists, charts, titles) when the language changes.
  document.addEventListener('i18n', () => {
    const active = ($('.nav-item.active') || {}).dataset ? $('.nav-item.active').dataset.view : 'dashboard';
    refreshCategoryFilters();
    switchView(active);
  });
  try {
    await loadAll();
    refreshCategoryFilters();
    switchView('dashboard');
  } catch (err) {
    toast('Failed to load: ' + err.message);
  }
}

init();

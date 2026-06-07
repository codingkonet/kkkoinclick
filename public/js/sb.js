'use strict';

/* Shared Supabase bootstrap used by the auth pages and the app.
 * Loads /api/config and creates a Supabase client. Requires the
 * @supabase/supabase-js UMD bundle to be loaded first (window.supabase). */

window.KoinSupabase = (async function initSupabase() {
  let cfg;
  try {
    cfg = await fetch('/api/config').then((r) => r.json());
  } catch (e) {
    cfg = { configured: false };
  }
  let client = null;
  if (cfg.configured && window.supabase && typeof window.supabase.createClient === 'function') {
    client = window.supabase.createClient(cfg.url, cfg.anonKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    });
  }
  return { client, cfg };
})();

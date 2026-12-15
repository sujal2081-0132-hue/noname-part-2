// js/supabase.js
(function () {
  'use strict';
  const CDN = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      if (window.supabase && window.supabase.createClient) return resolve();
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  async function getEnv() {
    if (window.SUPABASE_URL && window.SUPABASE_ANON_KEY) {
      return { url: window.SUPABASE_URL, key: window.SUPABASE_ANON_KEY };
    }
    try {
      const res = await fetch('/api/config');
      if (res.ok) {
        const data = await res.json();
        if (data.SUPABASE_URL && data.SUPABASE_ANON_KEY) return data;
      }
    } catch (e) {}
    return null;
  }

  async function init() {
    const env = await getEnv();
    if (!env) {
      console.error('[Supabase] Missing SUPABASE_URL / SUPABASE_ANON_KEY. Add them to Vercel env or window globals.');
      window.supabaseClient = null;
      return null;
    }
    try {
      await loadScript(CDN);
      const client = window.supabase.createClient(env.url, env.key);
      window.supabaseClient = client;
      console.log('[Supabase] Connected to', env.url);
      const { error } = await client.from('products').select('id').limit(1);
      if (error) console.warn('[Supabase] Query check failed:', error.message);
      else console.log('[Supabase] Connection verified.');
      return client;
    } catch (e) {
      console.error('[Supabase] Init failed:', e);
      window.supabaseClient = null;
      return null;
    }
  }

  window.initSupabase = init;
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
EOF
// admin/admin.js
(function () {
  'use strict';
  const $ = s => document.querySelector(s);

  async function getClient() {
    if (window.supabaseClient) return window.supabaseClient;
    await window.initSupabase();
    return window.supabaseClient;
  }

  async function isAdmin(client) {
    const { data: { user } } = await client.auth.getUser();
    if (!user) return { user: null, admin: false };
    const { data, error } = await client.from('profiles').select('role').eq('id', user.id).single();
    if (error) return { user, admin: false };
    return { user, admin: data && data.role === 'admin' };
  }

  const path = location.pathname;

  if (path.endsWith('admin/login.html')) {
    getClient().then(client => {
      const form = $('#adminLoginForm');
      form.addEventListener('submit', async e => {
        e.preventDefault();
        const email = $('#email').value.trim();
        const password = $('#password').value;
        const msg = $('#msg');
        const { data, error } = await client.auth.signInWithPassword({ email, password });
        if (error) { msg.textContent = error.message; msg.style.color = '#e8b4a8'; return; }
        const { admin } = await isAdmin(client);
        if (!admin) {
          await client.auth.signOut();
          msg.textContent = 'Access denied: not an admin.'; msg.style.color = '#e8b4a8'; return;
        }
        location.href = 'dashboard.html';
      });
      $('#resetBtn').addEventListener('click', async () => {
        const email = $('#email').value.trim();
        if (!email) { $('#msg').textContent = 'Enter email first.'; return; }
        const { error } = await client.auth.resetPasswordForEmail(email, { redirectTo: location.origin + '/admin/login.html' });
        $('#msg').textContent = error ? error.message : 'Password reset email sent.';
      });
    });
  }

  if (path.endsWith('admin/dashboard.html')) {
    getClient().then(async client => {
      const { user, admin } = await isAdmin(client);
      if (!user || !admin) { location.href = 'login.html'; return; }
      $('#who').textContent = 'Signed in as ' + user.email;
      $('#logoutBtn').addEventListener('click', async () => {
        await client.auth.signOut();
        location.href = 'login.html';
      });
      // session expiration handling
      client.auth.onAuthStateChange((event) => {
        if (event === 'SIGNED_OUT' || event === 'TOKEN_REFRESHED' === false) {}
      });
    });
  }
})();
EOF
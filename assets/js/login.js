/* ==========================================================================
   Smart Billing — Lógica da página de login
   ========================================================================== */

(async function initLogin() {
  const cfg = window.SMART_BILLING_CONFIG || {};
  const alertSlot = document.getElementById('auth-alert-slot');
  const bannerSlot = document.getElementById('demo-banner-slot');

  function showAlert(message) {
    alertSlot.innerHTML = `
      <div class="auth-alert">
        ${SB_ICON.alertCircle}
        <span>${SB_UI.escapeHtml(message)}</span>
      </div>`;
  }
  function clearAlert() { alertSlot.innerHTML = ''; }

  // ---------------- Modo demonstração ----------------
  if (cfg.useDemoMode) {
    bannerSlot.innerHTML = `
      <div class="auth-banner">
        ${SB_ICON.alertTriangle}
        <span><strong>Modo de demonstração ativo.</strong> O Supabase ainda não foi configurado (veja SUPABASE_SETUP.md). Você pode explorar o sistema com dados simulados, sem precisar criar uma conta.</span>
      </div>`;

    document.getElementById('auth-forms').innerHTML = `
      <div class="auth-title">Modo de demonstração</div>
      <p class="auth-subtitle">Configure o Supabase para habilitar login real, cadastro e persistência de dados.</p>
      <a href="index.html" class="btn btn-primary btn-block" style="margin-top:24px;">
        <span>Entrar no painel de demonstração</span>
      </a>`;
    return;
  }

  const auth = SB_SUPABASE.client?.auth;
  if (!auth) { showAlert('Autenticação indisponível. Atualize a página.'); return; }
  const recovery = document.getElementById('panel-recovery');
  let recoveryMode = false;
  function showRecovery() {
    recoveryMode = true;
    document.getElementById('auth-tabs').hidden = true;
    document.querySelectorAll('.auth-panel').forEach(p => { p.style.display = 'none'; });
    recovery.hidden = false; recovery.style.display = 'grid'; recovery.style.gap = '12px';
  }
  auth.onAuthStateChange(event => { if (event === 'PASSWORD_RECOVERY') showRecovery(); });
  await auth.getSession();
  if (SB_SUPABASE.isRecovering()) showRecovery();
  recovery.addEventListener('submit', async e => {
    e.preventDefault();
    if (!recoveryMode) return;
    const password = document.getElementById('recovery-password').value;
    if (!SB_SECURITY.validPassword(password) || password !== document.getElementById('recovery-confirm').value) return showAlert('Use 15 caracteres ou mais e confirme a mesma senha.');
    const button = document.getElementById('recovery-submit'); button.disabled = true;
    try {
      const result = await auth.updateUser({password});
      if (result.error) throw result.error;
      const signedOut = await auth.signOut({scope:'global'});
      if (signedOut.error) throw signedOut.error;
      window.location.replace('login.html');
    } catch (err) { showAlert('Não foi possível concluir a recuperação. Solicite um novo link se necessário.'); button.disabled = false; }
  });
  if (recoveryMode) return;
  const alreadyIn = await SB_AUTH.redirectIfAuthenticated();
  if (alreadyIn || recoveryMode) return;
  const biometric = document.getElementById('passkey-login');
  biometric.hidden = !SB_SECURITY.available();
  document.getElementById('passkey-divider').hidden = biometric.hidden;
  biometric.addEventListener('click', async () => {
    biometric.disabled = true;
    const passwordButton = document.getElementById('login-submit'); passwordButton.disabled = true;
    try { await SB_SECURITY.signIn(); window.location.replace(SB_AUTH.safeRedirect(new URLSearchParams(location.search).get('redirect'))); }
    catch (err) { showAlert(SB_SECURITY.message(err)); }
    finally { biometric.disabled = false; passwordButton.disabled = false; }
  });

  // ---------------- Tabs ----------------
  const tabs = document.getElementById('auth-tabs');
  function activateTab(name) {
    clearAlert();
    tabs.querySelectorAll('.auth-tab').forEach((t) => { const active = t.dataset.tab === name; t.classList.toggle('is-active', active); t.setAttribute('aria-pressed', String(active)); });
    tabs.hidden = name === 'forgot';
    if (name === 'forgot') { const email = document.getElementById('login-email').value; const target = document.getElementById('forgot-email'); if (email && !target.value) target.value = email; }
    document.querySelectorAll('.auth-panel').forEach((p) => p.classList.toggle('is-active', p.dataset.panel === name));
  }
  tabs.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-tab]');
    if (btn) activateTab(btn.dataset.tab);
  });
  document.querySelectorAll('[data-goto]').forEach((btn) => {
    btn.addEventListener('click', () => activateTab(btn.dataset.goto));
  });

  // ---------------- Mostrar/ocultar senha ----------------
  document.querySelectorAll('.password-toggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = document.getElementById(btn.dataset.toggleFor);
      const isHidden = input.type === 'password';
      input.type = isHidden ? 'text' : 'password';
      btn.setAttribute('aria-label', isHidden ? 'Ocultar senha' : 'Mostrar senha');
    });
  });

  function setLoading(button, loading, label) {
    button.disabled = loading;
    button.querySelector('span').textContent = loading ? 'Aguarde...' : label;
  }

  // ---------------- Login ----------------
  document.getElementById('panel-login').addEventListener('submit', async (e) => {
    e.preventDefault();
    clearAlert();
    const btn = document.getElementById('login-submit');
    setLoading(btn, true, 'Entrar');
    try {
      await SB_AUTH.signIn({
        email: document.getElementById('login-email').value.trim(),
        password: document.getElementById('login-password').value,
      });
      const params = new URLSearchParams(window.location.search);
      window.location.href = SB_AUTH.safeRedirect(params.get('redirect'));
    } catch (err) {
      showAlert(err.message);
      setLoading(btn, false, 'Entrar');
    }
  });

  // ---------------- Cadastro ----------------
  document.getElementById('panel-signup').addEventListener('submit', async (e) => {
    e.preventDefault();
    clearAlert();
    const btn = document.getElementById('signup-submit');
    setLoading(btn, true, 'Criar conta');
    try {
      const password = document.getElementById('signup-password').value;
      if (!SB_SECURITY.validPassword(password)) throw new Error('A senha deve ter pelo menos 15 caracteres.');

      const created = await SB_AUTH.signUp({
        name: document.getElementById('signup-name').value.trim(),
        companyName: document.getElementById('signup-company').value.trim(),
        phone: document.getElementById('signup-phone').value.trim(),
        email: document.getElementById('signup-email').value.trim(),
        password,
      });
      if (!created.session) { showAlert('Confira seu e-mail para confirmar o cadastro antes de entrar.'); setLoading(btn, false, 'Criar conta'); return; }
      SB_UI.toast({ type: 'success', title: 'Conta criada com sucesso', desc: 'Você já pode acessar o painel.' });
      setTimeout(() => { window.location.href = 'index.html'; }, 800);
    } catch (err) {
      showAlert(err.message);
      setLoading(btn, false, 'Criar conta');
    }
  });

  // ---------------- Esqueci a senha ----------------
  document.getElementById('panel-forgot').addEventListener('submit', async (e) => {
    e.preventDefault();
    clearAlert();
    const btn = document.getElementById('forgot-submit');
    setLoading(btn, true, 'Enviar link de redefinição');
    try {
      await SB_AUTH.resetPassword(document.getElementById('forgot-email').value.trim());
      SB_UI.toast({ type: 'success', title: 'Solicitação recebida', desc: 'Se o e-mail estiver cadastrado, você receberá instruções.' });
      setLoading(btn, false, 'Enviar link de redefinição');
    } catch (err) {
      showAlert(err.message);
      setLoading(btn, false, 'Enviar link de redefinição');
    }
  });
})();

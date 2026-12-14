/* ==========================================================================
   Smart Billing — App shell (sidebar + topbar) renderer
   ========================================================================== */

const SB_NAV = [
  { key: 'dashboard', label: 'Dashboard', href: 'index.html', icon: SB_ICON.dashboard },
  { key: 'cobrancas', label: 'Cobranças', href: 'cobrancas.html', icon: SB_ICON.invoice },
  { key: 'clientes', label: 'Clientes', href: 'clientes.html', icon: SB_ICON.users },
  { key: 'planos', label: 'Planos', href: 'planos.html', icon: SB_ICON.package },
  { key: 'pagamentos', label: 'Pagamentos', href: 'pagamentos.html', icon: SB_ICON.card },
  { key: 'recibos', label: 'Recibos', href: 'recibos.html', icon: SB_ICON.receipt },
  { key: 'contratos', label: 'Contratos', href: 'contratos.html', icon: SB_ICON.shield },
  { key: 'relatorios', label: 'Relatórios', href: 'relatorios.html', icon: SB_ICON.chart },
  { key: 'configuracoes', label: 'Configurações', href: 'configuracoes.html', icon: SB_ICON.settings },
];

const SBLayout = (() => {
  function sidebarHtml(active) {
    const links = SB_NAV.map((item) => `
      <a class="sidebar-link${item.key === active ? ' is-active' : ''}" href="${item.href}">
        <span class="sidebar-link__icon">${item.icon}</span>
        <span>${item.label}</span>
      </a>`).join('');

    return `
      <aside class="sidebar" id="sb-sidebar">
        <div class="sidebar-brand">
          <img class="sidebar-brand__wordmark" src="assets/img/logo.png" alt="Smart Billing" />
          <button class="topbar-menu-btn sidebar-close" id="sb-sidebar-close" aria-label="Fechar menu" style="margin-left:auto;color:rgba(255,255,255,.7)">${SB_ICON.close}</button>
        </div>
        <div class="sidebar-tagline">Cobranças &amp; Pagamentos</div>
        <nav class="sidebar-nav" aria-label="Navegação principal">${links}</nav>
        <div class="sidebar-footer">
          <button class="sidebar-logout" id="sb-logout-btn" type="button">
            <span class="sidebar-link__icon">${SB_ICON.logout}</span>
            <span>Sair da conta</span>
          </button>
        </div>
      </aside>
      <div class="sidebar-overlay" id="sb-sidebar-overlay"></div>`;
  }

  function topbarHtml(opts) {
    const primary = opts.hidePrimaryAction ? '' : `
      <a href="cobranca-form.html" class="btn btn-primary">
        ${SB_ICON.plus}<span>Criar cobrança</span>
      </a>`;

    return `
      <header class="topbar">
        <div class="topbar-left">
          <button class="topbar-menu-btn" id="sb-menu-btn" aria-label="Abrir menu">${SB_ICON.menu}</button>
          <div class="topbar-title-group">
            <h1 class="topbar-title">${opts.title || ''}</h1>
            ${opts.breadcrumb ? `<div class="topbar-breadcrumb">${opts.breadcrumb}</div>` : ''}
          </div>
        </div>
        <div class="topbar-right">
          ${primary}
          <div style="position:relative">
            <button class="icon-btn" id="sb-notif-btn" aria-label="Notificações">
              ${SB_ICON.bell}<span class="icon-btn__dot" id="sb-notif-dot" style="display:none;"></span>
            </button>
            <div class="action-menu" id="sb-notif-menu" style="min-width:300px;right:0;">
              <div style="padding:8px 10px;font-size:12.5px;font-weight:800;color:var(--text-primary);">Notificações</div>
              <div id="sb-notif-list">${notifEmptyStateHtml()}</div>
            </div>
          </div>
          <div style="position:relative">
            <button class="topbar-user" id="sb-user-btn">
              <span class="avatar" id="sb-user-avatar">--</span>
              <span class="topbar-user__meta">
                <span class="topbar-user__name" id="sb-user-name">Carregando…</span>
                <span class="topbar-user__role">Administrador</span>
              </span>
              <span class="topbar-user__caret">${SB_ICON.chevronDown}</span>
            </button>
            <div class="action-menu" id="sb-user-menu" style="min-width:190px;right:0;">
              <a class="action-menu__item" href="configuracoes.html">${SB_ICON.settings}<span>Configurações</span></a>
              <div class="action-menu__divider"></div>
              <button class="action-menu__item is-danger" id="sb-user-logout" type="button">${SB_ICON.logout}<span>Sair da conta</span></button>
            </div>
          </div>
        </div>
      </header>`;
  }

  // Estado inicial exibido antes (ou em caso de falha) do carregamento real
  // das notificações — nunca deixa o menu vazio/quebrado.
  function notifEmptyStateHtml() {
    return `<div class="action-menu__item" style="cursor:default;color:var(--text-muted);font-size:12.5px;">Nenhuma notificação no momento</div>`;
  }

  function demoBannerHtml() {
    if (!window.SMART_BILLING_CONFIG?.useDemoMode) return '';
    return `
      <div class="demo-banner">
        ${SB_ICON.alertTriangle}
        <span>Modo de demonstração — os dados exibidos são simulados e não usam o Supabase. <a href="configuracoes.html">Configure a integração</a> para usar dados reais.</span>
      </div>`;
  }

  // Aparência clássica; apenas correções funcionais de responsividade permanecem.
  function mountResponsiveFixes() {
    if (document.getElementById('sb-responsive-fixes')) return;
    const style = document.createElement('style');
    style.id = 'sb-responsive-fixes';
    style.textContent = "html .sidebar-brand,html .sidebar-tagline,html .sidebar-footer {flex-shrink:0;}html .sidebar-nav {flex:1 0 auto;}html .sidebar {overscroll-behavior:contain;}html .action-menu {max-height:min(75vh,480px);overflow-y:auto;}html .app-content .data-card__row {gap:10px;align-items:flex-start;}html .app-content .data-card__row .label {flex:0 0 auto;max-width:42%;overflow-wrap:anywhere;}html .app-content .data-card__row .value {min-width:0;text-align:right;overflow-wrap:anywhere;}html .app-content .data-card__top .cell-client {min-width:0;flex:1;}html .app-content .data-card__top .cell-client > div {min-width:0;overflow-wrap:anywhere;}html .app-content .data-card__top .row-actions {flex-shrink:0;}\nhtml .sb-date-filter {display:flex;align-items:center;gap:7px;min-width:0;flex-wrap:wrap;}\nhtml .sb-date-filter label {font-size:11.5px;font-weight:700;color:#535b75;}\nhtml .sb-date-filter input[type=date] {min-width:0!important;max-width:100%;appearance:auto;background-image:none;padding:9px 10px;}\nhtml .sb-date-filter button {display:flex;align-items:center;justify-content:center;min-width:32px;min-height:36px;}\nhtml .sb-date-filter button[hidden] {display:none;}\n@media(max-width:1024px){\n  html .sidebar,html .sidebar-overlay {position:fixed;top:0;bottom:auto;height:100vh;height:100dvh;}\n  html .sidebar {max-width:calc(100vw - 44px);padding-bottom:env(safe-area-inset-bottom,0px);}\n  html .sidebar-overlay {width:100%;-webkit-backdrop-filter:none;backdrop-filter:none;background:rgba(13,18,45,.54);}\n  html.sb-sidebar-open {overflow:hidden;}\n}\n@media(max-width:640px){\n  html .app-content .toolbar > :is(.toolbar-search,.filter-select,.sb-date-filter) {flex:1 1 100%;width:100%;min-width:0!important;}\n  html .app-content .sb-date-filter {display:grid;grid-template-columns:minmax(0,1fr) auto;}\n  html .app-content .sb-date-filter label {grid-column:1/-1;}\n  html .app-content .sb-date-filter input {width:100%;}\n  html .app-content .ct-money > div {min-width:0;flex-basis:130px;}\n  html .app-content .summary-card {position:static;}\n  html .app-content .plan-card {margin-top:8px;}\n}\n";
    document.head.appendChild(style);
  }

  async function mount(opts = {}) {
    const contentHost = document.getElementById('page-content');
    const shell = document.createElement('div');
    shell.className = 'app-shell';
    shell.innerHTML = `
      ${sidebarHtml(opts.active)}
      <div class="app-main">
        ${topbarHtml(opts)}
        ${demoBannerHtml()}
        <main class="app-content" id="sb-app-content"></main>
      </div>`;

    document.body.insertBefore(shell, document.body.firstChild);

    const appContent = shell.querySelector('#sb-app-content');
    if (contentHost) {
      while (contentHost.firstChild) appContent.appendChild(contentHost.firstChild);
      contentHost.remove();
    }

    mountResponsiveFixes();
    // Date inputs on mobile may display no text until chosen. Keep the label
    // outside the native picker and allow clearing without changing its events.
    shell.querySelectorAll('.toolbar input[type="date"]').forEach(input => {
      if (!input.id || input.closest('.sb-date-filter')) return;
      const wrap = document.createElement('div');
      wrap.className = 'sb-date-filter';
      const label = document.createElement('label');
      label.htmlFor = input.id;
      label.textContent = input.id === 'f-due' ? 'Vencimento' : (input.title || 'Filtrar por data');
      const clear = document.createElement('button');
      clear.type = 'button';
      clear.className = 'btn btn-secondary btn-sm';
      clear.textContent = '×';
      clear.setAttribute('aria-label', 'Limpar filtro de data');
      clear.hidden = !input.value;
      input.before(wrap);
      wrap.append(label, input, clear);
      input.addEventListener('change', () => { clear.hidden = !input.value; });
      clear.addEventListener('click', () => {
        input.value = '';
        input.dispatchEvent(new Event('change', { bubbles: true }));
      });
    });
    wireInteractions();
    loadUser();
    loadNotifications();
    document.title = opts.title ? `${opts.title} · Smart Billing` : 'Smart Billing';
  }

  function wireInteractions() {
    const sidebar = document.getElementById('sb-sidebar');
    const overlay = document.getElementById('sb-sidebar-overlay');
    const menuBtn = document.getElementById('sb-menu-btn');
    const closeBtn = document.getElementById('sb-sidebar-close');

    let previousOverflow = '';
    const openSidebar = () => {
      if (sidebar.classList.contains('is-open')) return;
      previousOverflow = document.body.style.overflow;
      sidebar.classList.add('is-open');
      overlay.style.display = 'block';
      document.documentElement.classList.add('sb-sidebar-open');
      document.body.style.overflow = 'hidden';
      menuBtn?.setAttribute('aria-expanded', 'true');
    };
    const closeSidebar = () => {
      if (!sidebar.classList.contains('is-open')) return;
      sidebar.classList.remove('is-open');
      overlay.style.display = 'none';
      document.documentElement.classList.remove('sb-sidebar-open');
      document.body.style.overflow = previousOverflow;
      menuBtn?.setAttribute('aria-expanded', 'false');
    };
    menuBtn?.setAttribute('aria-controls', 'sb-sidebar');
    menuBtn?.setAttribute('aria-expanded', 'false');
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && sidebar.classList.contains('is-open')) { closeSidebar(); menuBtn?.focus(); }
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 1024) closeSidebar();
    });
    window.addEventListener('pageshow', closeSidebar);

    menuBtn?.addEventListener('click', openSidebar);
    closeBtn?.addEventListener('click', closeSidebar);
    overlay?.addEventListener('click', closeSidebar);
    sidebar.querySelectorAll('.sidebar-link').forEach((a) => a.addEventListener('click', closeSidebar));

    // Notification dropdown
    setupDropdown('sb-notif-btn', 'sb-notif-menu');
    setupDropdown('sb-user-btn', 'sb-user-menu');

    const doLogout = async () => {
      const ok = await SB_UI.confirmDialog({
        title: 'Sair da conta',
        desc: 'Você será desconectado do Smart Billing. Deseja continuar?',
        confirmLabel: 'Sair',
        tone: 'danger',
      });
      if (ok) {
        await SB_AUTH?.signOut();
        SB_UI.toast({ type: 'info', title: 'Sessão encerrada', desc: 'Até logo!' });
        const dest = window.SMART_BILLING_CONFIG?.useDemoMode ? 'index.html' : 'login.html';
        setTimeout(() => { window.location.href = dest; }, 600);
      }
    };
    document.getElementById('sb-logout-btn')?.addEventListener('click', doLogout);
    document.getElementById('sb-user-logout')?.addEventListener('click', doLogout);
  }

  function setupDropdown(btnId, menuId) {
    const btn = document.getElementById(btnId);
    const menu = document.getElementById(menuId);
    if (!btn || !menu) return;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = !menu.classList.contains('is-open');
      document.querySelectorAll('.action-menu.is-open').forEach((m) => m.classList.remove('is-open'));
      if (willOpen) menu.classList.add('is-open');
    });
    document.addEventListener('click', () => menu.classList.remove('is-open'));
  }

  async function loadUser() {
    try {
      const empresa = await DB.empresa.get();
      const nameEl = document.getElementById('sb-user-name');
      const avatarEl = document.getElementById('sb-user-avatar');
      if (nameEl) nameEl.textContent = empresa.admin.nome;
      if (avatarEl) avatarEl.textContent = SB_UI.initials(empresa.admin.nome);
    } catch (e) {
      const nameEl = document.getElementById('sb-user-name');
      if (nameEl) nameEl.textContent = 'Administrador';
    }
  }

  // Carregada de forma independente do resto do layout: se notifications.js
  // não estiver presente, ou a consulta falhar, o menu simplesmente mantém
  // o estado vazio já renderizado em topbarHtml() — nunca bloqueia sidebar,
  // topbar ou o restante da página.
  async function loadNotifications() {
    const listEl = document.getElementById('sb-notif-list');
    const dotEl = document.getElementById('sb-notif-dot');
    try {
      await window.SB_NOTIFICATIONS?.init?.({ listEl, dotEl });
    } catch (err) {
      console.warn('[Smart Billing] Falha ao carregar notificações:', err?.message || err);
      if (listEl) listEl.innerHTML = notifEmptyStateHtml();
      if (dotEl) dotEl.style.display = 'none';
    }
  }

  return { mount };
})();

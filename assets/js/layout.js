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

  // Natal de 2026: somente apresentação. Fuso de Brasília.
  function isChristmasThemeActive(now = new Date()) {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit'
    }).formatToParts(now);
    const get = type => parts.find(p => p.type === type).value;
    const day = get('year') + '-' + get('month') + '-' + get('day');
    return day >= '2026-12-08' && day < '2026-12-26';
  }

  function mountChristmasTheme(shell, active) {
    const root = document.documentElement;
    const stylesheet = "/* Smart Billing - camada visual sazonal, sem alterações de regras de negócio. */\nhtml.sb-christmas .topbar {\n  background-image: url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22144%22%20height%3D%2217%22%20viewBox%3D%220%200%20144%2017%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22g%22%3E%3Cstop%20stop-color%3D%22%23f8c95c%22%20stop-opacity%3D%22.65%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23f8c95c%22%20stop-opacity%3D%220%22%2F%3E%3C%2FradialGradient%3E%3C%2Fdefs%3E%3Cpath%20d%3D%22M0%201Q36%2017%2072%201Q108%2017%20144%201%22%20stroke%3D%22%239b885b%22%20stroke-width%3D%221%22%20fill%3D%22none%22%2F%3E%3Ccircle%20cx%3D%2210%22%20cy%3D%226.8271604938271615%22%20r%3D%226%22%20fill%3D%22url(%23g)%22%2F%3E%3Cellipse%20cx%3D%2210%22%20cy%3D%226.8271604938271615%22%20rx%3D%221.6%22%20ry%3D%222.3%22%20fill%3D%22%23ffe4a4%22%2F%3E%3Ccircle%20cx%3D%2227%22%20cy%3D%2210.5%22%20r%3D%226%22%20fill%3D%22url(%23g)%22%2F%3E%3Cellipse%20cx%3D%2227%22%20cy%3D%2210.5%22%20rx%3D%221.6%22%20ry%3D%222.3%22%20fill%3D%22%23ffe4a4%22%2F%3E%3Ccircle%20cx%3D%2245%22%20cy%3D%2210.5%22%20r%3D%226%22%20fill%3D%22url(%23g)%22%2F%3E%3Cellipse%20cx%3D%2245%22%20cy%3D%2210.5%22%20rx%3D%221.6%22%20ry%3D%222.3%22%20fill%3D%22%23ffe4a4%22%2F%3E%3Ccircle%20cx%3D%2262%22%20cy%3D%226.82716049382716%22%20r%3D%226%22%20fill%3D%22url(%23g)%22%2F%3E%3Cellipse%20cx%3D%2262%22%20cy%3D%226.82716049382716%22%20rx%3D%221.6%22%20ry%3D%222.3%22%20fill%3D%22%23ffe4a4%22%2F%3E%3Ccircle%20cx%3D%2282%22%20cy%3D%226.8271604938271615%22%20r%3D%226%22%20fill%3D%22url(%23g)%22%2F%3E%3Cellipse%20cx%3D%2282%22%20cy%3D%226.8271604938271615%22%20rx%3D%221.6%22%20ry%3D%222.3%22%20fill%3D%22%23ffe4a4%22%2F%3E%3Ccircle%20cx%3D%2299%22%20cy%3D%2210.5%22%20r%3D%226%22%20fill%3D%22url(%23g)%22%2F%3E%3Cellipse%20cx%3D%2299%22%20cy%3D%2210.5%22%20rx%3D%221.6%22%20ry%3D%222.3%22%20fill%3D%22%23ffe4a4%22%2F%3E%3Ccircle%20cx%3D%22117%22%20cy%3D%2210.5%22%20r%3D%226%22%20fill%3D%22url(%23g)%22%2F%3E%3Cellipse%20cx%3D%22117%22%20cy%3D%2210.5%22%20rx%3D%221.6%22%20ry%3D%222.3%22%20fill%3D%22%23ffe4a4%22%2F%3E%3Ccircle%20cx%3D%22134%22%20cy%3D%226.82716049382716%22%20r%3D%226%22%20fill%3D%22url(%23g)%22%2F%3E%3Cellipse%20cx%3D%22134%22%20cy%3D%226.82716049382716%22%20rx%3D%221.6%22%20ry%3D%222.3%22%20fill%3D%22%23ffe4a4%22%2F%3E%3C%2Fsvg%3E\");\n  background-repeat: repeat-x;\n  background-position: center top;\n  background-size:144px 17px;\n  border-bottom-color:#e8ddc0;\n}\nhtml.sb-christmas .topbar-user .avatar {position:relative;}\nhtml.sb-christmas .topbar-user .avatar::after {\n  content:\"\";position:absolute;left:-9px;top:-10px;width:25px;height:20px;\n  background:url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2255%22%20height%3D%2242%22%20viewBox%3D%220%200%2055%2042%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22red%22%20x1%3D%220%22%20x2%3D%221%22%20y2%3D%221%22%3E%3Cstop%20stop-color%3D%22%23f86a63%22%2F%3E%3Cstop%20offset%3D%22.6%22%20stop-color%3D%22%23cd243b%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%238a102a%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Cpath%20d%3D%22M9%2027Q7%208%2027%205Q43%203%2050%2022L43%2028Q37%2016%2031%2021L32%2030Z%22%20fill%3D%22url(%23red)%22%2F%3E%3Cpath%20d%3D%22M7%2026Q20%2020%2034%2026Q39%2032%2032%2036Q18%2030%207%2035Q3%2032%207%2026Z%22%20fill%3D%22%23fff8f3%22%2F%3E%3Ccircle%20cx%3D%2249%22%20cy%3D%2225%22%20r%3D%225.5%22%20fill%3D%22%23fff8f3%22%2F%3E%3C%2Fsvg%3E\") center/contain no-repeat;transform:rotate(-20deg);\n  pointer-events:none;\n}\nhtml.sb-christmas .sidebar::before {\n  background:url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22144%22%20height%3D%2217%22%20viewBox%3D%220%200%20144%2017%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22g%22%3E%3Cstop%20stop-color%3D%22%23f8c95c%22%20stop-opacity%3D%22.65%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23f8c95c%22%20stop-opacity%3D%220%22%2F%3E%3C%2FradialGradient%3E%3C%2Fdefs%3E%3Cpath%20d%3D%22M0%201Q36%2017%2072%201Q108%2017%20144%201%22%20stroke%3D%22%239b885b%22%20stroke-width%3D%221%22%20fill%3D%22none%22%2F%3E%3Ccircle%20cx%3D%2210%22%20cy%3D%226.8271604938271615%22%20r%3D%226%22%20fill%3D%22url(%23g)%22%2F%3E%3Cellipse%20cx%3D%2210%22%20cy%3D%226.8271604938271615%22%20rx%3D%221.6%22%20ry%3D%222.3%22%20fill%3D%22%23ffe4a4%22%2F%3E%3Ccircle%20cx%3D%2227%22%20cy%3D%2210.5%22%20r%3D%226%22%20fill%3D%22url(%23g)%22%2F%3E%3Cellipse%20cx%3D%2227%22%20cy%3D%2210.5%22%20rx%3D%221.6%22%20ry%3D%222.3%22%20fill%3D%22%23ffe4a4%22%2F%3E%3Ccircle%20cx%3D%2245%22%20cy%3D%2210.5%22%20r%3D%226%22%20fill%3D%22url(%23g)%22%2F%3E%3Cellipse%20cx%3D%2245%22%20cy%3D%2210.5%22%20rx%3D%221.6%22%20ry%3D%222.3%22%20fill%3D%22%23ffe4a4%22%2F%3E%3Ccircle%20cx%3D%2262%22%20cy%3D%226.82716049382716%22%20r%3D%226%22%20fill%3D%22url(%23g)%22%2F%3E%3Cellipse%20cx%3D%2262%22%20cy%3D%226.82716049382716%22%20rx%3D%221.6%22%20ry%3D%222.3%22%20fill%3D%22%23ffe4a4%22%2F%3E%3Ccircle%20cx%3D%2282%22%20cy%3D%226.8271604938271615%22%20r%3D%226%22%20fill%3D%22url(%23g)%22%2F%3E%3Cellipse%20cx%3D%2282%22%20cy%3D%226.8271604938271615%22%20rx%3D%221.6%22%20ry%3D%222.3%22%20fill%3D%22%23ffe4a4%22%2F%3E%3Ccircle%20cx%3D%2299%22%20cy%3D%2210.5%22%20r%3D%226%22%20fill%3D%22url(%23g)%22%2F%3E%3Cellipse%20cx%3D%2299%22%20cy%3D%2210.5%22%20rx%3D%221.6%22%20ry%3D%222.3%22%20fill%3D%22%23ffe4a4%22%2F%3E%3Ccircle%20cx%3D%22117%22%20cy%3D%2210.5%22%20r%3D%226%22%20fill%3D%22url(%23g)%22%2F%3E%3Cellipse%20cx%3D%22117%22%20cy%3D%2210.5%22%20rx%3D%221.6%22%20ry%3D%222.3%22%20fill%3D%22%23ffe4a4%22%2F%3E%3Ccircle%20cx%3D%22134%22%20cy%3D%226.82716049382716%22%20r%3D%226%22%20fill%3D%22url(%23g)%22%2F%3E%3Cellipse%20cx%3D%22134%22%20cy%3D%226.82716049382716%22%20rx%3D%221.6%22%20ry%3D%222.3%22%20fill%3D%22%23ffe4a4%22%2F%3E%3C%2Fsvg%3E\") repeat-x center top/144px 17px,\n    radial-gradient(circle at top right,rgba(139,92,246,.26),transparent 60%);\n}\nhtml.sb-christmas .sidebar-brand {padding-top:28px;}\nhtml.sb-christmas .sidebar-footer::before {\n  content:\"Boas festas!\";display:block;text-align:center;color:#f6dca2;\n  font-size:11px;letter-spacing:.12em;font-weight:700;margin:0 0 8px;\n}\nhtml.sb-christmas .sb-holiday-banner {\n  display:flex;align-items:center;position:relative;isolation:isolate;overflow:hidden;\n  border-radius:18px;min-height:110px;padding:17px 132px 17px 18px;\n  background:radial-gradient(ellipse at 100% 15%,#6331a7 0%,transparent 60%),linear-gradient(115deg,#141b44,#29215d 62%,#352268);\n  border:1px solid rgba(202,165,87,.6);\n  color:#fff;box-shadow:0 5px 16px rgba(34,24,69,.13);box-sizing:border-box;\n}\nhtml.sb-christmas .sb-holiday-banner::before {\n  content:\"\";position:absolute;inset:0;z-index:-1;pointer-events:none;\n  background:url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22130%22%20height%3D%22112%22%20viewBox%3D%220%200%20130%20112%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22tree%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%221%22%20y2%3D%221%22%3E%3Cstop%20stop-color%3D%22%2352a58a%22%2F%3E%3Cstop%20offset%3D%22.55%22%20stop-color%3D%22%2326745d%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%230c463e%22%2F%3E%3C%2FlinearGradient%3E%3ClinearGradient%20id%3D%22gold%22%3E%3Cstop%20stop-color%3D%22%23b67b2c%22%2F%3E%3Cstop%20offset%3D%22.45%22%20stop-color%3D%22%23ffe4a0%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23c99239%22%2F%3E%3C%2FlinearGradient%3E%3CradialGradient%20id%3D%22g%22%3E%3Cstop%20stop-color%3D%22%23ffe8a6%22%20stop-opacity%3D%22.65%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23ffe8a6%22%20stop-opacity%3D%220%22%2F%3E%3C%2FradialGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2282%22%20cy%3D%2256%22%20r%3D%2251%22%20fill%3D%22%23c2a1ff%22%20opacity%3D%22.08%22%2F%3E%3Ccircle%20cx%3D%2282%22%20cy%3D%2256%22%20r%3D%2243%22%20stroke%3D%22%23f7d889%22%20stroke-opacity%3D%22.16%22%20fill%3D%22none%22%2F%3E%3Crect%20x%3D%2278%22%20y%3D%2282%22%20width%3D%229%22%20height%3D%2218%22%20rx%3D%222%22%20fill%3D%22%239d6b38%22%2F%3E%3Cpath%20d%3D%22M82%2059%20Q71.2%2078%2046%2091%20Q82%20101%20118%2091%20Q92.8%2078%2082%2059Z%22%20fill%3D%22url(%23tree)%22%20stroke%3D%22%2385c3a5%22%20stroke-opacity%3D%22.25%22%2F%3E%3Cpath%20d%3D%22M82%2044%20Q73.3%2063%2053%2076%20Q82%2086%20111%2076%20Q90.7%2063%2082%2044Z%22%20fill%3D%22url(%23tree)%22%20stroke%3D%22%2385c3a5%22%20stroke-opacity%3D%22.25%22%2F%3E%3Cpath%20d%3D%22M82%2029%20Q75.4%2048%2060%2061%20Q82%2071%20104%2061%20Q88.6%2048%2082%2029Z%22%20fill%3D%22url(%23tree)%22%20stroke%3D%22%2385c3a5%22%20stroke-opacity%3D%22.25%22%2F%3E%3Cpath%20d%3D%22M82%2014%20Q77.5%2033%2067%2046%20Q82%2056%2097%2046%20Q86.5%2033%2082%2014Z%22%20fill%3D%22url(%23tree)%22%20stroke%3D%22%2385c3a5%22%20stroke-opacity%3D%22.25%22%2F%3E%3Cpath%20d%3D%22M68%2046Q80%2054%2094%2047M61%2062Q82%2074%20101%2062M53%2080Q82%2094%20110%2080%22%20stroke%3D%22%23e7c977%22%20stroke-width%3D%221.4%22%20fill%3D%22none%22%2F%3E%3Ccircle%20cx%3D%2276%22%20cy%3D%2243%22%20r%3D%225%22%20fill%3D%22url(%23g)%22%2F%3E%3Ccircle%20cx%3D%2276%22%20cy%3D%2243%22%20r%3D%221.8%22%20fill%3D%22%23ffe4a0%22%2F%3E%3Ccircle%20cx%3D%2288%22%20cy%3D%2249%22%20r%3D%225%22%20fill%3D%22url(%23g)%22%2F%3E%3Ccircle%20cx%3D%2288%22%20cy%3D%2249%22%20r%3D%221.8%22%20fill%3D%22%23ffe4a0%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2261%22%20r%3D%225%22%20fill%3D%22url(%23g)%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2261%22%20r%3D%221.8%22%20fill%3D%22%23ffe4a0%22%2F%3E%3Ccircle%20cx%3D%2296%22%20cy%3D%2262%22%20r%3D%225%22%20fill%3D%22url(%23g)%22%2F%3E%3Ccircle%20cx%3D%2296%22%20cy%3D%2262%22%20r%3D%221.8%22%20fill%3D%22%23ffe4a0%22%2F%3E%3Ccircle%20cx%3D%2279%22%20cy%3D%2272%22%20r%3D%225%22%20fill%3D%22url(%23g)%22%2F%3E%3Ccircle%20cx%3D%2279%22%20cy%3D%2272%22%20r%3D%221.8%22%20fill%3D%22%23ffe4a0%22%2F%3E%3Ccircle%20cx%3D%2261%22%20cy%3D%2282%22%20r%3D%225%22%20fill%3D%22url(%23g)%22%2F%3E%3Ccircle%20cx%3D%2261%22%20cy%3D%2282%22%20r%3D%221.8%22%20fill%3D%22%23ffe4a0%22%2F%3E%3Ccircle%20cx%3D%22100%22%20cy%3D%2286%22%20r%3D%225%22%20fill%3D%22url(%23g)%22%2F%3E%3Ccircle%20cx%3D%22100%22%20cy%3D%2286%22%20r%3D%221.8%22%20fill%3D%22%23ffe4a0%22%2F%3E%3Ccircle%20cx%3D%2284%22%20cy%3D%2288%22%20r%3D%225%22%20fill%3D%22url(%23g)%22%2F%3E%3Ccircle%20cx%3D%2284%22%20cy%3D%2288%22%20r%3D%221.8%22%20fill%3D%22%23ffe4a0%22%2F%3E%3Ccircle%20cx%3D%2282%22%20cy%3D%2215%22%20r%3D%2213%22%20fill%3D%22url(%23g)%22%2F%3E%3Cpath%20d%3D%22M82%207l2.5%205.6%206.2.6-4.7%204%201.4%206-5.4-3-5.4%203%201.4-6-4.7-4%206.2-.6z%22%20fill%3D%22%23ffe3a1%22%2F%3E%3Crect%20x%3D%2239%22%20y%3D%2284%22%20width%3D%2224%22%20height%3D%2220%22%20rx%3D%223%22%20fill%3D%22%239c2846%22%2F%3E%3Crect%20x%3D%2236%22%20y%3D%2282%22%20width%3D%2230%22%20height%3D%226%22%20rx%3D%222%22%20fill%3D%22%23bd435b%22%2F%3E%3Cpath%20d%3D%22M48%2082h5v22h-5z%22%20fill%3D%22url(%23gold)%22%2F%3E%3Cpath%20d%3D%22M50%2082Q35%2070%2042%2074Q47%2075%2050%2082Q63%2069%2062%2076Q59%2082%2050%2082Z%22%20stroke%3D%22%23e9c77b%22%20stroke-width%3D%221.8%22%20fill%3D%22none%22%2F%3E%3Crect%20x%3D%2294%22%20y%3D%2291%22%20width%3D%2227%22%20height%3D%2214%22%20rx%3D%223%22%20fill%3D%22url(%23gold)%22%2F%3E%3Cpath%20d%3D%22M105%2090h5v15h-5z%22%20fill%3D%22%238b355f%22%2F%3E%3Cpath%20d%3D%22M24%2021h6m-3-3v6%22%20stroke%3D%22%23f6d996%22%20stroke-width%3D%221.1%22%20stroke-linecap%3D%22round%22%20opacity%3D%22.75%22%2F%3E%3Cpath%20d%3D%22M113%2018h6m-3-3v6%22%20stroke%3D%22%23f6d996%22%20stroke-width%3D%221.1%22%20stroke-linecap%3D%22round%22%20opacity%3D%22.75%22%2F%3E%3Cpath%20d%3D%22M28%2051h6m-3-3v6%22%20stroke%3D%22%23f6d996%22%20stroke-width%3D%221.1%22%20stroke-linecap%3D%22round%22%20opacity%3D%22.75%22%2F%3E%3Cpath%20d%3D%22M117%2050h6m-3-3v6%22%20stroke%3D%22%23f6d996%22%20stroke-width%3D%221.1%22%20stroke-linecap%3D%22round%22%20opacity%3D%22.75%22%2F%3E%3Cpath%20d%3D%22M11%2080h6m-3-3v6%22%20stroke%3D%22%23f6d996%22%20stroke-width%3D%221.1%22%20stroke-linecap%3D%22round%22%20opacity%3D%22.75%22%2F%3E%3Cpath%20d%3D%22M109%208h6m-3-3v6%22%20stroke%3D%22%23f6d996%22%20stroke-width%3D%221.1%22%20stroke-linecap%3D%22round%22%20opacity%3D%22.75%22%2F%3E%3C%2Fsvg%3E\") no-repeat right 5px center/130px 112px,\n  radial-gradient(circle at 25% 0%,rgba(242,209,142,.15),transparent 38%);\n}\nhtml.sb-christmas .sb-holiday-banner::after {\n  content:\"\";position:absolute;inset:0;pointer-events:none;\n  background:linear-gradient(90deg,transparent,#f2d597,transparent) center bottom/80% 1px no-repeat;\n}\nhtml.sb-christmas .sb-holiday-banner__eyebrow {\n  display:block;color:#f7da9c;font-size:10px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;margin-bottom:4px;\n}\nhtml.sb-christmas .sb-holiday-banner__title {\n  font-size:clamp(19px,4.8vw,29px);font-weight:800;line-height:1.12;color:#fff;margin:0 0 6px;\n}\nhtml.sb-christmas .sb-holiday-banner__text {\n  color:#e9e5fb;font-size:12px;line-height:1.45;margin:0;max-width:460px;\n}\nhtml.sb-christmas #stat-grid .stat-card:not(.stat-card--loading) {\n  border-color:#e9dfca;\n}\n@media(max-width:480px) {\n  html.sb-christmas .sb-holiday-banner {padding:13px 91px 13px 14px;min-height:99px;border-radius:14px;}\n  html.sb-christmas .sb-holiday-banner::before {background-size:92px 80px,auto;background-position:right 2px center,center;}\n  html.sb-christmas .sb-holiday-banner__eyebrow {font-size:9px;letter-spacing:.08em;}\n  html.sb-christmas .sb-holiday-banner__text {font-size:11.5px;}\n}\n@media(max-width:340px) {\n  html.sb-christmas .sb-holiday-banner {padding-right:76px;}\n  html.sb-christmas .sb-holiday-banner::before {background-size:78px auto,auto;}\n}\n";
    let timer = null;
    function sync() {
      const enabled = isChristmasThemeActive();
      root.classList.toggle('sb-christmas', enabled);
      let style = document.getElementById('sb-christmas-style');
      let banner = shell.querySelector('.sb-holiday-banner');
      if (!enabled) {
        style?.remove();
        banner?.remove();
        return;
      }
      if (!style) {
        style = document.createElement('style');
        style.id = 'sb-christmas-style';
        style.textContent = stylesheet;
        document.head.appendChild(style);
      }
      if (active === 'dashboard' && !banner) {
        const section = shell.querySelector('.app-content .page-section');
        const anchor = section?.querySelector('.section-head');
        if (anchor) {
          banner = document.createElement('section');
          banner.className = 'sb-holiday-banner';
          banner.setAttribute('aria-label', 'Mensagem de boas festas');
          banner.innerHTML = '<div><span class="sb-holiday-banner__eyebrow">Especial de Natal</span><h2 class="sb-holiday-banner__title">Boas festas!</h2><p class="sb-holiday-banner__text">Que o Natal traga prosperidade e novas conquistas.</p></div>';
          anchor.insertAdjacentElement('afterend', banner);
        }
      }
    }
    sync();
    // Atualiza inclusive se a página permanecer aberta na virada de 25 para 26.
    timer = window.setInterval(sync, 1000);
    document.addEventListener('visibilitychange', sync);
    window.addEventListener('pageshow', sync);
    window.addEventListener('pagehide', () => { /* BFCache mantém o sync em pageshow. */ });
  }

  // Acabamento permanente, sem interferir no calendário sazonal.
  function mountGlassTheme() {
    if (!document.getElementById('sb-glass-style')) {
      const style = document.createElement('style');
      style.id = 'sb-glass-style';
      style.textContent = "/* Smart Billing — acabamento de vidro permanente, independente do Natal. */\nhtml.sb-glass .app-main {\n  background:\n    radial-gradient(ellipse at 2% 12%,rgba(174,193,250,.28),transparent 48%),\n    radial-gradient(ellipse at 98% 22%,rgba(195,169,249,.25),transparent 48%),\n    linear-gradient(145deg,#f2f5ff 0%,#f6f6fc 48%,#edf0fb 100%);\n}\nhtml.sb-glass .topbar {\n  margin:10px 12px 0;\n  border:1px solid rgba(255,255,255,.96);\n  border-radius:21px;\n  background-color:rgba(255,255,255,.86);\n  box-shadow:inset 0 1px 1px #fff,inset 0 -2px 4px rgba(255,255,255,.8),0 5px 16px rgba(54,48,105,.10);\n}\n@supports ((backdrop-filter:blur(12px)) or (-webkit-backdrop-filter:blur(12px))) {\n  html.sb-glass .topbar {\n    background-color:rgba(248,248,255,.67);\n    -webkit-backdrop-filter:blur(18px) saturate(130%);\n    backdrop-filter:blur(18px) saturate(130%);\n  }\n}\nhtml.sb-glass .topbar-right > .btn-primary {\n  background:linear-gradient(145deg,#5c63fa,#7430e7 57%,#8b36da);\n  border:1px solid rgba(255,255,255,.78);\n  box-shadow:inset 0 2px 3px rgba(255,255,255,.55),inset 0 -2px 4px rgba(232,214,255,.45),0 3px 9px rgba(100,52,218,.27);\n}\nhtml.sb-glass .topbar .icon-btn {\n  background:linear-gradient(145deg,rgba(255,255,255,.92),rgba(231,231,250,.64));\n  border:1px solid rgba(255,255,255,.94);\n  box-shadow:inset 0 1px 2px #fff,0 2px 6px rgba(51,46,100,.12);\n}\nhtml.sb-glass .topbar-user .avatar {\n  border:1px solid rgba(255,255,255,.88);\n  box-shadow:inset 0 1px 3px rgba(255,255,255,.45),0 3px 8px rgba(100,52,218,.19);\n}\nhtml.sb-glass .sidebar {\n  background-color:#101535;\n  background-image:radial-gradient(ellipse at 100% 0%,rgba(123,79,216,.24),transparent 60%),linear-gradient(150deg,#1c254d,#0c1029);\n  border-right:1px solid rgba(190,182,255,.24);\n  box-shadow:inset -1px 0 0 rgba(255,255,255,.09);\n}\nhtml.sb-glass .sidebar-link.is-active {\n  border:1px solid rgba(255,255,255,.29);\n  padding:10px calc(var(--space-3) - 1px);\n  box-shadow:inset 0 1px 2px rgba(255,255,255,.28),0 4px 14px rgba(84,50,170,.25);\n}\nhtml.sb-glass .app-content .stat-card:not(.stat-card--loading) {\n  background:linear-gradient(140deg,rgba(255,255,255,.99),rgba(250,250,255,.94) 58%,rgba(241,242,252,.94));\n  border:1px solid rgba(255,255,255,.98);\n  box-shadow:inset 0 1px 2px #fff,inset 0 -2px 3px rgba(255,255,255,.74),0 3px 10px rgba(50,47,100,.10);\n}\nhtml.sb-glass .app-content .stat-card:not(.stat-card--loading):hover {\n  box-shadow:inset 0 1px 2px #fff,0 5px 15px rgba(50,47,100,.14);\n}\nhtml.sb-glass .app-content .stat-card__count {color:#676d88;}\nhtml.sb-glass .app-content .stat-card__value {color:var(--text-primary);}\nhtml.sb-glass.sb-christmas .topbar {border-color:rgba(255,255,255,.98);}\nhtml.sb-glass.sb-christmas .sb-holiday-banner {\n  border:1px solid rgba(236,238,255,.97);\n  border-radius:21px;\n  background:radial-gradient(ellipse at 100% 15%,#6433af,transparent 60%),\n    radial-gradient(ellipse at 0% 0%,rgba(69,133,229,.46),transparent 60%),\n    linear-gradient(120deg,#222c67,#372578 62%,#523096);\n  box-shadow:inset 0 0 0 2px rgba(229,234,255,.34),\n    inset 0 0 9px rgba(185,213,255,.6),\n    0 0 0 1px rgba(149,164,244,.6),0 5px 15px rgba(96,66,195,.24);\n}\nhtml.sb-glass.sb-christmas .sb-holiday-banner::after {\n  border-radius:inherit;\n  background:linear-gradient(145deg,rgba(255,255,255,.17) 0%,rgba(255,255,255,.03) 33%,transparent 34%),\n    linear-gradient(90deg,transparent,rgba(204,221,255,.85),rgba(249,207,255,.85),transparent) center top/93% 1px no-repeat,\n    linear-gradient(90deg,transparent,rgba(174,209,255,.85),rgba(249,207,255,.9),transparent) center bottom/93% 2px no-repeat;\n  z-index:-1;\n}\n@media(max-width:640px) {\n  html.sb-glass .topbar {margin:8px 8px 0;padding:0 8px;gap:6px;border-radius:18px;}\n  html.sb-glass .topbar-left {gap:8px;}\n  html.sb-glass .topbar-right {gap:7px;}\n  html.sb-glass .topbar-right > .btn-primary {border-radius:12px;}\n}\n@media(max-width:360px) {\n  html.sb-glass .topbar {margin-inline:5px;padding-inline:6px;}\n  html.sb-glass .topbar-left,html.sb-glass .topbar-right {gap:5px;}\n  html.sb-glass .topbar-menu-btn {width:34px;}\n}\n@media(prefers-contrast:more) {\n  html.sb-glass .topbar {background-color:#fff;backdrop-filter:none;-webkit-backdrop-filter:none;border-color:#727894;}\n  html.sb-glass .app-content .stat-card:not(.stat-card--loading) {background:#fff;border-color:#969ab2;}\n}\n\n/* Vidro consistente nas telas administrativas; sem filtros nos ancestrais\n   de menus fixed, para preservar suas coordenadas relativas ao viewport. */\nhtml.sb-glass {\n  --sb-glass-surface:linear-gradient(145deg,rgba(255,255,255,.97),rgba(250,250,255,.92) 55%,rgba(232,234,251,.88));\n  --sb-glass-inset:linear-gradient(145deg,rgba(255,255,255,.92),rgba(238,240,253,.9));\n  --sb-glass-edge:rgba(255,255,255,.98);\n  --sb-glass-shadow:inset 0 1px 2px #fff,inset 0 -2px 3px rgba(255,255,255,.85),0 1px 2px rgba(64,55,123,.13),0 5px 14px rgba(64,55,123,.11);\n}\nhtml.sb-glass .app-content :is(.card,.plan-card,.ct-card,.stat-card:not(.stat-card--loading),.settings-menu) {\n  background:var(--sb-glass-surface);\n  border:1px solid var(--sb-glass-edge);\n  box-shadow:var(--sb-glass-shadow);\n}\nhtml.sb-glass .app-content :is(.data-card,.mini-stat,.ct-money,.ct-installments-panel,.ct-evidence-panel) {\n  min-width:0;background:var(--sb-glass-inset);\n  border:1px solid var(--sb-glass-edge);\n  box-shadow:inset 0 1px 2px #fff,0 2px 7px rgba(52,49,104,.10);\n}\nhtml.sb-glass .app-content .plan-card--featured {\n  box-shadow:var(--sb-glass-shadow),0 0 0 1px rgba(124,58,237,.28);\n}\nhtml.sb-glass .app-content .plan-card:not(.plan-card--inactive):not(.has-open-menu):hover {\n  box-shadow:var(--sb-glass-shadow),0 6px 16px rgba(92,63,171,.13);\n}\nhtml.sb-glass .app-content :is(.btn-primary,.plan-card__badge) {\n  border:1px solid rgba(255,255,255,.72);\n  box-shadow:inset 0 2px 3px rgba(255,255,255,.42),inset 0 -2px 3px rgba(228,214,255,.25),0 3px 9px rgba(100,52,218,.22);\n}\nhtml.sb-glass .app-content :is(.btn-secondary,.toolbar-search input,.input,.select,.textarea,.ct-field input,.ct-field textarea) {\n  background:var(--sb-glass-inset);\n  border-color:#cbd0e4;\n  box-shadow:inset 0 1px 2px rgba(255,255,255,.95),0 1px 3px rgba(49,46,102,.06);\n}\nhtml.sb-glass .app-content .filter-select {\n  background-color:#f5f5ff;border-color:#cbd0e4;\n  box-shadow:inset 0 1px 2px #fff,0 1px 3px rgba(49,46,102,.06);\n}\nhtml.sb-glass .app-content :is(.input,.select,.textarea,.ct-field input,.ct-field textarea,.filter-select,.toolbar-search input):focus {\n  outline:2px solid #8b5cf6;outline-offset:1px;border-color:#7c3aed;\n}\nhtml.sb-glass .app-content :is(.data-card__row .label,.section-head__desc,.card-header__subtitle,.stat-card__count,.plan-card__desc,.plan-card__meta,.plan-card__reference,.table-cell-muted,.mini-stat__label) {color:#606680}\nhtml.sb-glass .app-content .toolbar-search input::placeholder {color:#636a82}\nhtml.sb-glass .app-content .data-card__row {gap:10px;align-items:flex-start;}\nhtml.sb-glass .app-content .data-card__row .label {flex:0 0 auto;max-width:42%;overflow-wrap:anywhere;}\nhtml.sb-glass .app-content .data-card__row .value {min-width:0;text-align:right;overflow-wrap:anywhere;}\nhtml.sb-glass .app-content .data-card__top .cell-client {min-width:0;flex:1;}\nhtml.sb-glass .app-content .data-card__top .cell-client > div {min-width:0;overflow-wrap:anywhere;}\nhtml.sb-glass .app-content .data-card__top .row-actions {flex-shrink:0;}\nhtml.sb-glass .app-content .stat-card__icon {\n  box-shadow:inset 0 1px 2px rgba(255,255,255,.45),0 2px 5px rgba(51,46,100,.14);\n}\nhtml.sb-glass :is(.modal,.action-menu) {\n  background:linear-gradient(150deg,#fff,#f1f2fc);\n  border:1px solid #d8daed;\n  box-shadow:inset 0 1px 2px #fff,0 12px 28px rgba(26,23,67,.22);\n}\nhtml.sb-glass .action-menu {max-height:min(75vh,480px);overflow-y:auto;}\nhtml.sb-glass .topbar .action-menu {position:absolute;top:calc(100% + 8px);right:0;}\nhtml.sb-glass .topbar #sb-notif-menu {min-width:min(300px,calc(100vw - 94px))!important;width:min(300px,calc(100vw - 94px));}\nhtml.sb-glass .sidebar {\n  background:#111632 linear-gradient(155deg,#292c62 0%,#20264f 38%,#141936 75%,#10142e 100%);\n  background-repeat:no-repeat;background-size:100% 100%;\n  border-right:1px solid rgba(222,215,255,.55);\n  box-shadow:inset -2px 0 0 rgba(255,255,255,.12),inset -4px 0 12px rgba(169,150,255,.10);\n  overscroll-behavior:contain;\n}\nhtml.sb-glass .sidebar::before {inset:0 0 auto;height:18px;background:none;}\nhtml.sb-glass.sb-christmas .sidebar::before {background:url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22144%22%20height%3D%2217%22%20viewBox%3D%220%200%20144%2017%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22g%22%3E%3Cstop%20stop-color%3D%22%23f8c95c%22%20stop-opacity%3D%22.65%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23f8c95c%22%20stop-opacity%3D%220%22%2F%3E%3C%2FradialGradient%3E%3C%2Fdefs%3E%3Cpath%20d%3D%22M0%201Q36%2017%2072%201Q108%2017%20144%201%22%20stroke%3D%22%239b885b%22%20stroke-width%3D%221%22%20fill%3D%22none%22%2F%3E%3Ccircle%20cx%3D%2210%22%20cy%3D%226.8271604938271615%22%20r%3D%226%22%20fill%3D%22url(%23g)%22%2F%3E%3Cellipse%20cx%3D%2210%22%20cy%3D%226.8271604938271615%22%20rx%3D%221.6%22%20ry%3D%222.3%22%20fill%3D%22%23ffe4a4%22%2F%3E%3Ccircle%20cx%3D%2227%22%20cy%3D%2210.5%22%20r%3D%226%22%20fill%3D%22url(%23g)%22%2F%3E%3Cellipse%20cx%3D%2227%22%20cy%3D%2210.5%22%20rx%3D%221.6%22%20ry%3D%222.3%22%20fill%3D%22%23ffe4a4%22%2F%3E%3Ccircle%20cx%3D%2245%22%20cy%3D%2210.5%22%20r%3D%226%22%20fill%3D%22url(%23g)%22%2F%3E%3Cellipse%20cx%3D%2245%22%20cy%3D%2210.5%22%20rx%3D%221.6%22%20ry%3D%222.3%22%20fill%3D%22%23ffe4a4%22%2F%3E%3Ccircle%20cx%3D%2262%22%20cy%3D%226.82716049382716%22%20r%3D%226%22%20fill%3D%22url(%23g)%22%2F%3E%3Cellipse%20cx%3D%2262%22%20cy%3D%226.82716049382716%22%20rx%3D%221.6%22%20ry%3D%222.3%22%20fill%3D%22%23ffe4a4%22%2F%3E%3Ccircle%20cx%3D%2282%22%20cy%3D%226.8271604938271615%22%20r%3D%226%22%20fill%3D%22url(%23g)%22%2F%3E%3Cellipse%20cx%3D%2282%22%20cy%3D%226.8271604938271615%22%20rx%3D%221.6%22%20ry%3D%222.3%22%20fill%3D%22%23ffe4a4%22%2F%3E%3Ccircle%20cx%3D%2299%22%20cy%3D%2210.5%22%20r%3D%226%22%20fill%3D%22url(%23g)%22%2F%3E%3Cellipse%20cx%3D%2299%22%20cy%3D%2210.5%22%20rx%3D%221.6%22%20ry%3D%222.3%22%20fill%3D%22%23ffe4a4%22%2F%3E%3Ccircle%20cx%3D%22117%22%20cy%3D%2210.5%22%20r%3D%226%22%20fill%3D%22url(%23g)%22%2F%3E%3Cellipse%20cx%3D%22117%22%20cy%3D%2210.5%22%20rx%3D%221.6%22%20ry%3D%222.3%22%20fill%3D%22%23ffe4a4%22%2F%3E%3Ccircle%20cx%3D%22134%22%20cy%3D%226.82716049382716%22%20r%3D%226%22%20fill%3D%22url(%23g)%22%2F%3E%3Cellipse%20cx%3D%22134%22%20cy%3D%226.82716049382716%22%20rx%3D%221.6%22%20ry%3D%222.3%22%20fill%3D%22%23ffe4a4%22%2F%3E%3C%2Fsvg%3E\") repeat-x center top/144px 17px;}\nhtml.sb-glass .sidebar-brand,html.sb-glass .sidebar-tagline,html.sb-glass .sidebar-footer {flex-shrink:0;}\nhtml.sb-glass .sidebar-nav {flex:1 0 auto;}\nhtml.sb-glass .sidebar-link {color:#e2e4f2;}\nhtml.sb-glass .sidebar-tagline {color:#c0c4df;}\nhtml.sb-glass .sidebar-logout {color:#d6d9ef;}\nhtml.sb-glass .sidebar-link.is-active {color:#fff;}\nhtml.sb-glass .sb-date-filter {display:flex;align-items:center;gap:7px;min-width:0;flex-wrap:wrap;}\nhtml.sb-glass .sb-date-filter label {font-size:11.5px;font-weight:700;color:#535b75;}\nhtml.sb-glass .sb-date-filter input[type=date] {min-width:0!important;max-width:100%;appearance:auto;background-image:none;padding:9px 10px;}\nhtml.sb-glass .sb-date-filter button {display:flex;align-items:center;justify-content:center;min-width:32px;min-height:36px;}\nhtml.sb-glass .sb-date-filter button[hidden] {display:none;}\n@media(max-width:1024px){\n  html.sb-glass .sidebar,html.sb-glass .sidebar-overlay {position:fixed;top:0;bottom:auto;height:100vh;height:100dvh;}\n  html.sb-glass .sidebar {max-width:calc(100vw - 44px);padding-bottom:env(safe-area-inset-bottom,0px);}\n  html.sb-glass .sidebar-overlay {width:100%;-webkit-backdrop-filter:none;backdrop-filter:none;background:rgba(13,18,45,.54);}\n  html.sb-glass.sb-sidebar-open {overflow:hidden;}\n}\n@media(max-width:640px){\n  html.sb-glass .app-content .toolbar > :is(.toolbar-search,.filter-select,.sb-date-filter) {flex:1 1 100%;width:100%;min-width:0!important;}\n  html.sb-glass .app-content .sb-date-filter {display:grid;grid-template-columns:minmax(0,1fr) auto;}\n  html.sb-glass .app-content .sb-date-filter label {grid-column:1/-1;}\n  html.sb-glass .app-content .sb-date-filter input {width:100%;}\n  html.sb-glass .app-content .ct-money > div {min-width:0;flex-basis:130px;}\n  html.sb-glass .app-content .summary-card {position:static;}\n  html.sb-glass .app-content .plan-card {margin-top:8px;}\n}\n@media(prefers-contrast:more){\n  html.sb-glass .app-content :is(.card,.plan-card,.ct-card,.stat-card,.data-card,.mini-stat,.settings-menu) {background:#fff;border-color:#8289a2;}\n}\n";
      document.head.appendChild(style);
    }
    document.documentElement.classList.add('sb-glass');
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

    mountChristmasTheme(shell, opts.active);
    mountGlassTheme();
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

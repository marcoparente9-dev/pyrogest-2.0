(function () {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js').catch(function (err) {
        console.error('Service worker non registrato:', err);
      });
    });
  }

  // Chiede al browser di non cancellare i dati salvati quando serve spazio
  if (navigator.storage && navigator.storage.persist) {
    navigator.storage.persist().catch(function () {});
  }

  var deferredPrompt = null;
  var installBtn = null;

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferredPrompt = e;
    installBtn = document.createElement('button');
    installBtn.type = 'button';
    installBtn.id = 'pyro-install';
    installBtn.textContent = 'Installa app';
    installBtn.style.cssText = 'position:fixed;left:16px;bottom:88px;z-index:60;padding:10px 16px;border-radius:12px;background:#f98807;color:#0f172a;font-weight:800;font-size:13px;border:0;box-shadow:0 4px 14px rgba(0,0,0,.4)';
    installBtn.addEventListener('click', function () {
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then(function () {
        deferredPrompt = null;
        if (installBtn) installBtn.remove();
      });
    });
    document.body.appendChild(installBtn);
  });

  window.addEventListener('appinstalled', function () {
    if (installBtn) installBtn.remove();
  });
})();

/* ===== ASPETTO E COMODITÀ: temi, barra in basso, riquadri prodotto, carico merce, schede telefono ===== */
(function () {
  'use strict';

  /* ---------- Tema scuro / chiaro ---------- */
  var THEME_KEY = 'pyrogest_theme';
  function readTheme() {
    try { return localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark'; } catch (e) { return 'dark'; }
  }
  function applyTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', t === 'light' ? '#fff3df' : '#0c0a20');
    var b = document.getElementById('pyro-theme');
    if (b) b.textContent = t === 'light' ? '🌙 Scuro' : '☀️ Chiaro';
  }
  applyTheme(readTheme());

  /* ---------- CSS ---------- */
  // Selettori che riconoscono la classe Tailwind come parola intera (senza toccare "hover:bg-..." ecc.)
  function S(theme, names) {
    var out = [];
    names.forEach(function (n) {
      out.push('html[data-theme="' + theme + '"] [class^="' + n + '"]');
      out.push('html[data-theme="' + theme + '"] [class*=" ' + n + '"]');
    });
    return out.join(',');
  }
  function R(theme, names, decl) { return S(theme, names) + '{' + decl + '}\n'; }

  var P = {
    dark: {
      bg950: '#100d29', bg900: '#181435', bg800: '#262050',
      b800: 'rgba(167,139,250,.16)', b700: 'rgba(167,139,250,.28)', b600: 'rgba(167,139,250,.38)',
      t200: '#e6e3f8', t300: '#d2cdee', t400: '#aba6cd', t500: '#8f8ab4'
    },
    light: {
      bg950: '#f5ecfa', bg900: '#ffffff', bg800: '#efe5f8',
      b800: '#e8def3', b700: '#d9cdea', b600: '#cbbce0',
      t200: '#3a3157', t300: '#4a4168', t400: '#675e86', t500: '#7d7597'
    }
  };

  function themeCss(th) {
    var c = P[th];
    var s = '';
    s += R(th, ['bg-slate-950'], 'background-color:' + c.bg950);
    s += R(th, ['bg-slate-900'], 'background-color:' + c.bg900);
    s += R(th, ['bg-slate-800'], 'background-color:' + c.bg800);
    s += R(th, ['border-slate-800'], 'border-color:' + c.b800);
    s += R(th, ['border-slate-700'], 'border-color:' + c.b700);
    s += R(th, ['border-slate-600'], 'border-color:' + c.b600);
    s += 'html[data-theme="' + th + '"] [class*="divide-slate"] > * + *{border-color:' + c.b800 + ' !important}\n';
    s += R(th, ['text-slate-100', 'text-slate-200'], 'color:' + c.t200);
    s += R(th, ['text-slate-300'], 'color:' + c.t300);
    s += R(th, ['text-slate-400'], 'color:' + c.t400);
    s += R(th, ['text-slate-500'], 'color:' + c.t500);
    s += 'html[data-theme="' + th + '"] button[class*="hover:bg-"]:hover,html[data-theme="' + th + '"] label[class*="hover:bg-"]:hover{filter:brightness(' + (th === 'dark' ? '1.2' : '.95') + ')}\n';
    return s;
  }

  var CSS = '';
  CSS += themeCss('dark') + themeCss('light');

  CSS += `
  /* --- Tema scuro: notte di festa --- */
  html[data-theme="dark"]{color-scheme:dark;--nav-bg:rgba(14,11,36,.93);--nav-line:rgba(167,139,250,.22);--nav-fg:#aba6cd;--nav-on-bg:rgba(251,191,36,.16);--nav-on-fg:#fbbf24}
  html[data-theme="dark"] body{background-color:#0c0a20;background-image:radial-gradient(900px 500px at 5% -5%,rgba(251,191,36,.13),transparent 60%),radial-gradient(800px 520px at 100% 0%,rgba(236,72,153,.14),transparent 60%),radial-gradient(900px 600px at 50% 110%,rgba(56,189,248,.09),transparent 60%);background-attachment:fixed;color:#f4f1ff}
  html[data-theme="dark"] .glass-card{background:rgba(27,22,58,.86);box-shadow:0 10px 30px rgba(5,3,20,.35)}
  html[data-theme="dark"] .glass-card:not([class*="border-amber"]){border-color:rgba(167,139,250,.2)}
  html[data-theme="dark"] header[class]{background-color:rgba(12,10,32,.88);border-color:rgba(167,139,250,.18)}
  html[data-theme="dark"] #product-modal,html[data-theme="dark"] #confirm-modal,html[data-theme="dark"] #carico-modal{background-color:rgba(8,6,24,.8)}
  html[data-theme="dark"] header h1{background-image:linear-gradient(90deg,#fbbf24,#fb923c,#f472b6)}

  /* --- Tema chiaro: giorno di fiera --- */
  html[data-theme="light"]{color-scheme:light;--nav-bg:rgba(255,249,240,.95);--nav-line:rgba(124,92,180,.2);--nav-fg:#675e86;--nav-on-bg:rgba(245,158,11,.18);--nav-on-fg:#b45309}
  html[data-theme="light"] body{background-color:#fff7ec;background-image:radial-gradient(900px 500px at 5% -5%,rgba(251,191,36,.28),transparent 60%),radial-gradient(800px 520px at 100% 0%,rgba(244,114,182,.20),transparent 60%),radial-gradient(900px 600px at 50% 110%,rgba(56,189,248,.16),transparent 60%);background-attachment:fixed;color:#231b3a}
  html[data-theme="light"] .glass-card{background:rgba(255,255,255,.9);box-shadow:0 8px 24px rgba(90,60,140,.10)}
  html[data-theme="light"] .glass-card:not([class*="border-amber"]){border-color:rgba(124,92,180,.18)}
  html[data-theme="light"] header[class]{background-color:rgba(255,248,236,.92);border-color:rgba(124,92,180,.16)}
  html[data-theme="light"] #product-modal,html[data-theme="light"] #confirm-modal,html[data-theme="light"] #carico-modal{background-color:rgba(60,40,90,.45)}
  html[data-theme="light"] thead tr[class]{background-color:#f4eafa}
  html[data-theme="light"] input[type="date"]::-webkit-calendar-picker-indicator{filter:none}
  html[data-theme="light"] header h1{background-image:linear-gradient(90deg,#d97706,#ea580c,#db2777)}
  html[data-theme="light"] #toast-container > div{background:#fff !important;color:#231b3a !important;box-shadow:0 8px 24px rgba(90,60,140,.18)}
  `;

  CSS += R('light', ['text-amber-200', 'text-amber-300', 'text-amber-400'], 'color:#b45309');
  CSS += R('light', ['text-emerald-200', 'text-emerald-300', 'text-emerald-400'], 'color:#047857');
  CSS += R('light', ['text-sky-300', 'text-sky-400'], 'color:#0369a1');
  CSS += R('light', ['text-rose-300', 'text-rose-400'], 'color:#be123c');
  CSS += R('light', ['text-purple-300'], 'color:#7c3aed');
  CSS += R('light', ['text-white'], 'color:#231b3a');
  CSS += `
  html[data-theme="light"] [class*="bg-rose-600"],html[data-theme="light"] [class*="bg-rose-600"] *{color:#fff}
  html[data-theme="light"] [class*="to-red-600"] svg{color:#fff}

  /* --- Comune: titolo, pulsanti, riquadri riepilogo --- */
  header h1{-webkit-background-clip:text;background-clip:text;color:transparent !important}
  button[class~="bg-amber-500"],button[class*="from-amber-500"],[class*="from-amber-400"][class*="to-red-600"]{background-image:linear-gradient(135deg,#fbbf24 0%,#f97316 55%,#ec4899 100%)}
  button[class*="from-emerald-500"]{background-image:linear-gradient(135deg,#34d399 0%,#14b8a6 55%,#38bdf8 100%)}
  button[class~="bg-amber-500"]:hover,button[class*="from-amber-500"]:hover,button[class*="from-emerald-500"]:hover{filter:brightness(1.1)}
  [id^="kpi-"],[id^="calc-"],[id^="cart-total"]{font-variant-numeric:tabular-nums}

  section[aria-label] .grid > .glass-card{position:relative;overflow:hidden}
  section[aria-label] .grid > .glass-card::before{content:"";position:absolute;left:0;right:0;top:0;height:4px;background:var(--k)}
  section[aria-label] .grid > .glass-card::after{content:var(--e);position:absolute;right:14px;top:12px;font-size:1.4rem}
  section[aria-label] .grid > .glass-card:nth-child(1){--k:linear-gradient(90deg,#fbbf24,#f97316);--e:"💶"}
  section[aria-label] .grid > .glass-card:nth-child(2){--k:linear-gradient(90deg,#34d399,#14b8a6);--e:"📈"}
  section[aria-label] .grid > .glass-card:nth-child(3){--k:linear-gradient(90deg,#38bdf8,#6366f1);--e:"🎆"}
  section[aria-label] .grid > .glass-card:nth-child(4){--k:linear-gradient(90deg,#c084fc,#ec4899);--e:"📦"}
  section[aria-label] .grid > .glass-card > p:first-child{padding-right:30px}

  /* --- Riquadri prodotto --- */
  #pyro-tiles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-bottom:12px;max-height:340px;overflow-y:auto;padding:3px;-webkit-overflow-scrolling:touch}
  .pyro-tile{font-family:inherit;cursor:pointer;position:relative;text-align:left;padding:10px 10px 10px 12px;border-radius:16px;min-height:86px;display:flex;flex-direction:column;justify-content:space-between;gap:4px;color:inherit;border:2px solid hsla(var(--h),85%,60%,.38);background:linear-gradient(160deg,hsla(var(--h),85%,58%,.22),hsla(var(--h),85%,50%,.06));transition:transform .12s,box-shadow .12s}
  .pyro-tile:active{transform:scale(.97)}
  .pyro-tile.sel{border-color:hsl(var(--h),90%,58%);box-shadow:0 0 0 3px hsla(var(--h),90%,58%,.30),0 8px 22px hsla(var(--h),90%,50%,.25)}
  .pyro-tile .ic{font-size:1.25rem;line-height:1}
  .pyro-tile .nm{font-size:.82rem;font-weight:800;line-height:1.15;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
  .pyro-tile .mt{font-size:.7rem;font-weight:700;opacity:.8}
  .pyro-tile.low .mt{color:#f59e0b;opacity:1}
  .pyro-tile.out{opacity:.5}
  .pyro-tile.out .mt{color:#f43f5e;opacity:1}
  .pyro-empty{grid-column:1/-1;text-align:center;font-size:.8rem;opacity:.7;padding:14px 0}
  body.pyro-tiles-on #sale-product{display:none}

  #pyro-tilebar{display:flex;gap:8px;margin-bottom:8px}
  #pyro-tilebar input{flex:1;min-width:0;margin:0 !important}
  #pyro-reorder{flex:none;padding:0 12px;border-radius:12px;font-size:12px;font-weight:700;border:1px solid var(--nav-line);background:var(--nav-on-bg);color:var(--nav-on-fg);cursor:pointer;font-family:inherit}
  #pyro-reorder-tools{display:none;gap:8px;margin-bottom:8px;flex-wrap:wrap;align-items:center;font-size:11px;font-weight:600}
  body.pyro-reordering #pyro-reorder-tools{display:flex}
  #pyro-reorder-tools button{padding:6px 10px;border-radius:10px;border:1px solid var(--nav-line);background:var(--nav-on-bg);color:var(--nav-on-fg);font-family:inherit;font-size:11px;font-weight:700;cursor:pointer}
  .pyro-tile.moving{border-style:dashed;cursor:default}
  .pyro-arrows{display:flex;gap:6px;margin-top:4px}
  .pyro-arrows button{flex:1;min-height:36px;border-radius:10px;border:1px solid hsla(var(--h),85%,60%,.5);background:hsla(var(--h),85%,55%,.18);color:inherit;font-size:14px;font-weight:800;cursor:pointer;font-family:inherit}
  .pyro-arrows button:disabled{opacity:.3}

  /* --- Barra in basso --- */
  #pyro-nav{display:none;position:fixed;left:0;right:0;bottom:0;z-index:40;justify-content:space-around;gap:4px;padding:6px 8px calc(6px + env(safe-area-inset-bottom));background:var(--nav-bg);border-top:1px solid var(--nav-line);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px)}
  #pyro-nav button{border:0;background:transparent;font-family:inherit;cursor:pointer;position:relative;flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 2px;border-radius:14px;font-size:11px;font-weight:700;color:var(--nav-fg)}
  #pyro-nav button .ic{font-size:20px;line-height:1.1}
  #pyro-nav button.on{background:var(--nav-on-bg);color:var(--nav-on-fg)}
  #pyro-nav .cnt{position:absolute;top:0;left:calc(50% + 6px);min-width:17px;height:17px;padding:0 4px;border-radius:9999px;background:#ec4899;color:#fff;font-size:10px;font-weight:800;display:flex;align-items:center;justify-content:center}
  #pyro-nav .cnt.hide{display:none}
  #pyro-install{bottom:88px !important}
  @media (min-width:1024px){#pyro-install{bottom:16px !important}}
  @media (max-width:1023px){
    #pyro-nav{display:flex}
    .pyro-tabs-strip{display:none !important}
    html body[class]{padding-bottom:110px}
    #toast-container{bottom:90px !important}
  }

  /* --- Telefono: schede al posto delle tabelle, pulsanti grandi --- */
  @media (max-width:639px){
    section[aria-label] .grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
    section[aria-label] .glass-card{padding:12px}
    section[aria-label] .glass-card > p[class*="font-extrabold"]{font-size:1.3rem}
  }
  @media (max-width:640px){
    table,thead,tbody,tr,td{display:block}
    thead{display:none}
    tbody tr{margin:10px 0;padding:8px 14px;border:1px solid rgba(148,163,184,.25);border-radius:14px;background:rgba(127,127,170,.08)}
    tbody td{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:6px 0 !important;border:0;text-align:right !important;white-space:normal !important}
    tbody td[data-label]::before{content:attr(data-label);flex-shrink:0;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;opacity:.65;text-align:left}
    tbody td[colspan]{display:block;text-align:center !important}
    tr[data-stock="out"]{border-left:4px solid #fb7185 !important}
    tr[data-stock="low"]{border-left:4px solid #f59e0b !important}
    tr[data-stock="ok"]{border-left:4px solid #34d399 !important}
    #sale-form button,#sale-form select,#sale-form input,#btn-checkout-cart{min-height:48px}
    #btn-qty-minus,#btn-qty-plus{width:52px;height:52px}
    td .btn-delete-prod,td .btn-edit-prod,.btn-carico{min-height:40px;min-width:40px}
  }
  @media (min-width:641px){
    tr[data-stock="out"] > td:first-child{box-shadow:inset 4px 0 0 #fb7185}
    tr[data-stock="low"] > td:first-child{box-shadow:inset 4px 0 0 #f59e0b}
    tr[data-stock="ok"] > td:first-child{box-shadow:inset 4px 0 0 #34d399}
  }
  `;

  var st = document.createElement('style');
  st.id = 'pyro-style';
  st.textContent = CSS;
  document.head.appendChild(st);

  /* ---------- Utilità ---------- */
  function throttled(fn) {
    var q = false;
    return function () {
      if (q) return;
      q = true;
      requestAnimationFrame(function () {
        q = false;
        try { fn(); } catch (e) { console.error(e); }
      });
    };
  }
  function ready() { return typeof products !== 'undefined' && typeof getProductMetrics === 'function'; }

  /* ---------- Pulsante tema in testata ---------- */
  function buildThemeButton() {
    if (document.getElementById('pyro-theme')) return;
    var anchor = document.getElementById('btn-export-csv');
    if (!anchor || !anchor.parentNode) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.id = 'pyro-theme';
    b.className = 'px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition';
    b.addEventListener('click', function () {
      var t = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      try { localStorage.setItem(THEME_KEY, t); } catch (e) {}
      applyTheme(t);
    });
    anchor.parentNode.insertBefore(b, anchor.parentNode.firstChild);
    applyTheme(readTheme());
  }

  /* ---------- Barra di navigazione in basso ---------- */
  function goTab(tab) {
    var b = document.getElementById('tab-btn-' + tab);
    if (b) b.click();
  }
  function buildNav() {
    if (document.getElementById('pyro-nav')) return;
    var firstTab = document.getElementById('tab-btn-pos');
    if (firstTab && firstTab.parentNode) firstTab.parentNode.classList.add('pyro-tabs-strip');

    var nav = document.createElement('nav');
    nav.id = 'pyro-nav';
    nav.setAttribute('aria-label', 'Navigazione');
    var items = [
      { k: 'pos', ic: '🛒', lb: 'Vendita' },
      { k: 'cart', ic: '🧺', lb: 'Carrello' },
      { k: 'history', ic: '🧾', lb: 'Storico' },
      { k: 'daily', ic: '📅', lb: 'Chiusure' }
    ];
    items.forEach(function (it) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('data-nav', it.k);
      var i = document.createElement('span');
      i.className = 'ic';
      i.textContent = it.ic;
      var l = document.createElement('span');
      l.textContent = it.lb;
      b.appendChild(i);
      b.appendChild(l);
      if (it.k === 'cart') {
        var c = document.createElement('span');
        c.className = 'cnt hide';
        c.id = 'pyro-cart-count';
        b.appendChild(c);
      }
      b.addEventListener('click', function () {
        if (it.k === 'cart') {
          goTab('pos');
          setTimeout(function () {
            var cs = document.getElementById('cart-section');
            if (cs) cs.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 60);
        } else {
          goTab(it.k);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
      nav.appendChild(b);
    });
    document.body.appendChild(nav);
  }
  function syncNav() {
    var nav = document.getElementById('pyro-nav');
    if (!nav) return;
    var active = 'pos';
    ['pos', 'history', 'daily'].forEach(function (k) {
      var p = document.getElementById('tab-' + k);
      if (p && !p.classList.contains('hidden')) active = k;
    });
    nav.querySelectorAll('button[data-nav]').forEach(function (b) {
      var k = b.getAttribute('data-nav');
      b.classList.toggle('on', k === active);
    });
    var cc = document.getElementById('cart-items-count');
    var n = cc ? (parseInt(cc.textContent, 10) || 0) : 0;
    var badge = document.getElementById('pyro-cart-count');
    if (badge) {
      badge.textContent = String(n);
      badge.classList.toggle('hide', n === 0);
    }
  }

  /* ---------- Riquadri prodotto nel banco vendita ---------- */
  var CAT = [
    ['batterie', 335, '🎆'], ['razzi', 205, '🚀'], ['fontane', 160, '⛲'],
    ['petardi', 8, '💥'], ['candele romane', 45, '🕯️'], ['bengala', 275, '✨']
  ];
  function catInfo(name) {
    var n = String(name || '').trim().toLowerCase();
    for (var i = 0; i < CAT.length; i++) {
      if (CAT[i][0] === n) return { h: CAT[i][1], i: CAT[i][2] };
    }
    if (!n) return { h: 30, i: '🎇' };
    var h = 0;
    for (var j = 0; j < n.length; j++) h = (h * 31 + n.charCodeAt(j)) % 360;
    return { h: h, i: '🎇' };
  }

  /* ---------- Ordine dei riquadri (salvato sul telefono) ---------- */
  var ORDER_KEY = 'pyrogest_tile_order';
  var reorderOn = false;
  function loadOrder() {
    try {
      var a = JSON.parse(localStorage.getItem(ORDER_KEY) || '[]');
      return Array.isArray(a) ? a : [];
    } catch (e) { return []; }
  }
  function saveOrder(ids) {
    try { localStorage.setItem(ORDER_KEY, JSON.stringify(ids)); } catch (e) {}
  }
  function orderedList(list) {
    var order = loadOrder();
    var pos = {};
    order.forEach(function (id, i) { pos[id] = i; });
    var known = list.filter(function (p) { return pos[p.id] !== undefined; })
      .sort(function (a, b) { return pos[a.id] - pos[b.id]; });
    var fresh = list.filter(function (p) { return pos[p.id] === undefined; });
    return known.concat(fresh);
  }
  function moveTile(id, dir) {
    var ids = orderedList(products).map(function (p) { return p.id; });
    var i = ids.indexOf(id);
    var j = i + dir;
    if (i < 0 || j < 0 || j >= ids.length) return;
    ids.splice(j, 0, ids.splice(i, 1)[0]);
    saveOrder(ids);
    renderTiles();
  }
  function sortTiles(mode) {
    var list = products.slice().sort(function (a, b) {
      var ca = String(a.category || '').toLowerCase();
      var cb = String(b.category || '').toLowerCase();
      var na = String(a.name || '').toLowerCase();
      var nb = String(b.name || '').toLowerCase();
      if (mode === 'cat' && ca !== cb) return ca.localeCompare(cb, 'it');
      return na.localeCompare(nb, 'it');
    });
    saveOrder(list.map(function (p) { return p.id; }));
    renderTiles();
  }

  function buildTiles() {
    var sel = document.getElementById('sale-product');
    if (!sel || document.getElementById('pyro-tiles')) return;

    var search = document.createElement('input');
    search.type = 'search';
    search.id = 'sale-product-search';
    search.placeholder = 'Cerca prodotto...';
    search.className = 'w-full bg-slate-900/90 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-500';
    search.addEventListener('input', renderTiles);

    var rb = document.createElement('button');
    rb.type = 'button';
    rb.id = 'pyro-reorder';
    rb.textContent = '↕ Riordina';
    rb.addEventListener('click', function () {
      reorderOn = !reorderOn;
      document.body.classList.toggle('pyro-reordering', reorderOn);
      rb.textContent = reorderOn ? '✓ Fatto' : '↕ Riordina';
      search.disabled = reorderOn;
      if (reorderOn) search.value = '';
      renderTiles();
    });

    var bar = document.createElement('div');
    bar.id = 'pyro-tilebar';
    bar.appendChild(search);
    bar.appendChild(rb);

    var tools = document.createElement('div');
    tools.id = 'pyro-reorder-tools';
    var hint = document.createElement('span');
    hint.textContent = 'Usa ◀ ▶ per spostare. Ordina:';
    var bAz = document.createElement('button');
    bAz.type = 'button';
    bAz.textContent = 'A → Z';
    bAz.addEventListener('click', function () { sortTiles('az'); });
    var bCat = document.createElement('button');
    bCat.type = 'button';
    bCat.textContent = 'Per categoria';
    bCat.addEventListener('click', function () { sortTiles('cat'); });
    tools.appendChild(hint);
    tools.appendChild(bAz);
    tools.appendChild(bCat);

    var grid = document.createElement('div');
    grid.id = 'pyro-tiles';
    grid.addEventListener('click', function (e) {
      var mv = e.target.closest('[data-move]');
      if (mv) {
        moveTile(mv.getAttribute('data-pid'), parseInt(mv.getAttribute('data-move'), 10));
        return;
      }
      if (reorderOn) return;
      var t = e.target.closest('.pyro-tile');
      if (!t) return;
      sel.value = t.getAttribute('data-pid');
      sel.dispatchEvent(new Event('change', { bubbles: true }));
      renderTiles();
    });

    sel.parentNode.insertBefore(bar, sel);
    sel.parentNode.insertBefore(tools, sel);
    sel.parentNode.insertBefore(grid, sel);
    document.body.classList.add('pyro-tiles-on');
  }

  function renderTiles() {
    var grid = document.getElementById('pyro-tiles');
    var sel = document.getElementById('sale-product');
    if (!grid || !sel || !ready()) return;
    var search = document.getElementById('sale-product-search');
    var q = search ? search.value.trim().toLowerCase() : '';
    var cur = sel.value;
    var list = orderedList(products).filter(function (p) {
      return reorderOn || !q || String(p.name || '').toLowerCase().indexOf(q) !== -1;
    });

    grid.textContent = '';
    if (!list.length) {
      var em = document.createElement('p');
      em.className = 'pyro-empty';
      em.textContent = products.length ? 'Nessun prodotto trovato.' : 'Nessun prodotto: aggiungilo da "Nuovo Prodotto" nel catalogo.';
      grid.appendChild(em);
      return;
    }

    list.forEach(function (p, idx) {
      var m = getProductMetrics(p);
      var pack = m.packSize;
      var inCart = typeof getPiecesInCartForProduct === 'function' ? getPiecesInCartForProduct(p.id) : 0;
      var avail = Math.max(0, m.remainingPieces - inCart);
      var bat = isBatteryProduct(p);
      var info = catInfo(p.category);

      var b = document.createElement(reorderOn ? 'div' : 'button');
      if (!reorderOn) b.type = 'button';
      b.className = 'pyro-tile' + (reorderOn ? ' moving' : '') + (p.id === cur && !reorderOn ? ' sel' : '') + (avail === 0 ? ' out' : (avail <= Math.min(5, pack) ? ' low' : ''));
      b.style.setProperty('--h', String(info.h));
      b.setAttribute('data-pid', p.id);
      b.title = p.name;

      var ic = document.createElement('span');
      ic.className = 'ic';
      ic.textContent = info.i;
      var nm = document.createElement('span');
      nm.className = 'nm';
      nm.textContent = p.name;
      var mt = document.createElement('span');
      mt.className = 'mt';
      var stock = bat && pack > 1 ? Math.floor(avail / pack) + ' batt.' : avail + ' pz';
      var price = bat ? p.priceBox : p.priceSingle;
      mt.textContent = (avail === 0 ? 'Esaurito' : stock) + ' · ' + formatCurrency(price);

      b.appendChild(ic);
      b.appendChild(nm);
      b.appendChild(mt);
      if (reorderOn) {
        var ar = document.createElement('div');
        ar.className = 'pyro-arrows';
        [['◀', -1, idx === 0], ['▶', 1, idx === list.length - 1]].forEach(function (a) {
          var ab = document.createElement('button');
          ab.type = 'button';
          ab.textContent = a[0];
          ab.setAttribute('data-move', String(a[1]));
          ab.setAttribute('data-pid', p.id);
          ab.setAttribute('aria-label', a[1] < 0 ? 'Sposta prima' : 'Sposta dopo');
          ab.disabled = a[2];
          ar.appendChild(ab);
        });
        b.appendChild(ar);
      }
      grid.appendChild(b);
    });
  }

  /* ---------- Carico merce ---------- */
  function openCarico(id) {
    var p = products.find(function (x) { return x.id === id; });
    if (!p) return;
    var pack = Math.max(1, Number(p.packSize) || 1);
    var battery = isBatteryProduct(p);
    var old = document.getElementById('carico-modal');
    if (old) old.remove();
    var inputCls = 'w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-3 text-base text-white mb-3';
    var lblCls = 'block text-xs font-semibold text-slate-300 mb-1';
    var boxField = pack > 1
      ? '<label class="' + lblCls + '">' + (battery ? 'Batterie intere' : 'Scatole') + '</label><input id="carico-boxes" type="number" min="0" value="0" inputmode="numeric" class="' + inputCls + '" />'
      : '';
    var looseField = (pack === 1 || !battery)
      ? '<label class="' + lblCls + '">' + (pack === 1 ? 'Pezzi' : 'Pezzi sciolti') + '</label><input id="carico-loose" type="number" min="0" value="0" inputmode="numeric" class="' + inputCls + '" />'
      : '';
    var m = document.createElement('div');
    m.id = 'carico-modal';
    m.className = 'fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4';
    m.innerHTML = '<div class="bg-slate-900 border border-slate-700 rounded-2xl max-w-sm w-full p-5 shadow-2xl">' +
      '<h3 class="text-base font-extrabold text-white">Aggiungi pezzi</h3>' +
      '<p id="carico-name" class="text-xs text-slate-400 mt-1 mb-4"></p>' + boxField + looseField +
      '<div class="flex justify-end gap-2.5 mt-2">' +
      '<button type="button" id="carico-cancel" class="px-4 py-3 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold">Annulla</button>' +
      '<button type="button" id="carico-ok" class="px-4 py-3 rounded-xl bg-emerald-500 text-slate-950 text-xs font-extrabold">Aggiungi</button>' +
      '</div></div>';
    document.body.appendChild(m);
    document.getElementById('carico-name').textContent =
      p.name + ' — ora a magazzino: ' + getProductMetrics(p).remainingPieces + ' pz';
    document.getElementById('carico-cancel').onclick = function () { m.remove(); };
    document.getElementById('carico-ok').onclick = function () {
      var b = boxField ? (parseInt(document.getElementById('carico-boxes').value, 10) || 0) : 0;
      var l = looseField ? (parseInt(document.getElementById('carico-loose').value, 10) || 0) : 0;
      var add = Math.max(0, b) * pack + Math.max(0, l);
      m.remove();
      if (add <= 0) return;
      p.initialStock = (Number(p.initialStock) || 0) + add;
      saveAllData();
      refreshAllViews();
      showToast('Aggiunti ' + add + ' pz a ' + p.name, 'success');
    };
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.btn-carico');
    if (b) openCarico(b.getAttribute('data-carico'));
  });

  /* ---------- Tabelle: etichette per le schede, pulsante carico, colore giacenza ---------- */
  function enhance() {
    document.querySelectorAll('table').forEach(function (t) {
      var heads = [].slice.call(t.querySelectorAll('thead th')).filter(function (h) {
        return !h.classList.contains('hidden');
      });
      t.querySelectorAll('tbody tr').forEach(function (tr) {
        var tds = [].slice.call(tr.children);
        if (tds.length <= 1) return;
        tds.forEach(function (td, i) {
          var label = heads[i] ? heads[i].textContent.trim() : '';
          if (label && td.getAttribute('data-label') !== label) td.setAttribute('data-label', label);
          if (!td.firstElementChild || !td.firstElementChild.classList.contains('cell-val')) {
            var w = document.createElement('div');
            w.className = 'cell-val';
            while (td.firstChild) w.appendChild(td.firstChild);
            td.appendChild(w);
          }
        });

        var del = tr.querySelector('button.btn-delete-prod[data-delete-prod]');
        if (del) {
          if (!tr.querySelector('.btn-carico')) {
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'btn-carico px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-emerald-500/20 text-emerald-400 text-xs font-bold transition';
            btn.setAttribute('data-carico', del.getAttribute('data-delete-prod'));
            btn.textContent = '+ Carico';
            del.parentNode.insertBefore(btn, del.parentNode.firstChild);
          }
          var badge = tr.querySelector('span.inline-block.rounded-lg');
          var cls = badge ? badge.className : '';
          var level = cls.indexOf('rose') !== -1 ? 'out' : (cls.indexOf('amber') !== -1 ? 'low' : 'ok');
          if (tr.getAttribute('data-stock') !== level) tr.setAttribute('data-stock', level);
        }
      });
    });
  }

  /* ---------- Avvio ---------- */
  function watch(el, opts, fn) {
    if (el) new MutationObserver(fn).observe(el, opts);
  }

  function init() {
    buildThemeButton();
    buildNav();
    buildTiles();
    enhance();
    syncNav();
    renderTiles();

    var runEnhance = throttled(enhance);
    var runTiles = throttled(function () { renderTiles(); syncNav(); });
    var runNav = throttled(syncNav);

    watch(document.querySelector('main'), { childList: true, subtree: true }, runEnhance);
    watch(document.getElementById('sale-product'), { childList: true }, runTiles);
    watch(document.getElementById('cart-items-list'), { childList: true, subtree: true }, runTiles);
    ['pos', 'history', 'daily'].forEach(function (k) {
      watch(document.getElementById('tab-' + k), { attributes: true, attributeFilter: ['class'] }, runNav);
    });
    var sel = document.getElementById('sale-product');
    if (sel) sel.addEventListener('change', runTiles);

    if ('serviceWorker' in navigator && window.caches) {
      navigator.serviceWorker.ready.then(function () {
        setTimeout(function () {
          caches.match('https://cdn.tailwindcss.com').then(function (hit) {
            if (typeof showToast !== 'function') return;
            if (hit) {
              try {
                if (!localStorage.getItem('pyro_offline_ok')) {
                  localStorage.setItem('pyro_offline_ok', '1');
                  showToast('Pronta per l\'uso offline ✓', 'success');
                }
              } catch (e) {}
            } else {
              showToast('Per l\'uso offline apri l\'app una volta con internet e ricaricala.', 'info');
            }
          });
        }, 3000);
      });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

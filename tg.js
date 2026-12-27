// Мини-апп Telegram, часть 2: выполняется после sync.js
(() => {
  if (!TG) return;
  const root = document.documentElement;
  root.classList.add('tg');
  TG.ready(); TG.expand();
  if (tgHas('7.7')) TG.disableVerticalSwipes();   // иначе рисование и прокрутка сворачивают окно

  /* ---------- цвета ---------- */
  const theme = () => {
    root.dataset.theme = TG.colorScheme; const c = TG.colorScheme === 'dark' ? '#14161b' : '#ffffff';
    if (tgHas('6.1')) { TG.setHeaderColor(c); TG.setBackgroundColor(c); } if (tgHas('7.10')) TG.setBottomBarColor(c);
  };
  theme(); TG.onEvent('themeChanged', theme);

  /* ---------- кнопка «Назад» в шапке Telegram вместо стрелки на экране ---------- */
  if (tgHas('6.1')) {
    root.classList.add('tgb');
    const dlg = () => [...document.querySelectorAll('dialog[open]')].pop();
    const paint = () => { if (dlg() || $('back')) TG.BackButton.show(); else TG.BackButton.hide(); };
    TG.BackButton.onClick(() => { const d = dlg(), b = $('back'); if (d) d.close(); else if (b) b.click(); });
    let q = 0; const later = () => { if (!q) q = setTimeout(() => { q = 0; paint(); }, 30); };
    new MutationObserver(later).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['open'] }); paint();
  }

  /* ---------- ссылки ---------- */
  document.addEventListener('click', e => {
    const a = e.target.closest?.('a[target=_blank]'); if (!a) return; e.preventDefault();
    if (a.hostname === 't.me' && tgHas('6.1')) TG.openTelegramLink(a.href); else TG.openLink(a.href);
  });

  /* ---------- прогресс в облаке Telegram ---------- */
  // Одно значение не длиннее 4096, поэтому запись режется на части. Части пишутся в свободный слот (a или b),
  // и только потом m указывает на него: оборванная запись не портит прежнюю
  if (!tgHas('6.9')) return;
  const cs = TG.CloudStorage, N = 1300, call = (f, ...a) => new Promise((ok, no) => { const t = setTimeout(() => no(Error('timeout')), 10000); cs[f](...a, (e, r) => { clearTimeout(t); e ? no(Error(e)) : ok(r); }); });
  let seen = '';
  const pull = async () => {
    const raw = await call('getItem', 'm'); if (!raw || raw === seen) return raw || '';
    const m = JSON.parse(raw), keys = Array.from({ length: m.n }, (_, i) => m.s + i), r = await call('getItems', keys), txt = keys.map(k => r[k] || '').join('');
    if (txt.length !== m.l) throw Error('cut');
    const before = JSON.stringify(S); Object.assign(S, mergeS(S, JSON.parse(txt))); seen = raw;
    if (JSON.stringify(S) !== before) { keep(); settle(); if (!location.hash.includes('-') && !document.querySelector('dialog[open]')) render(); }
    return raw;
  };
  let sent = '', busy = false, again = false, tm, wait = 0;
  const send = async () => {
    clearTimeout(tm); if (busy) { again = true; return; } busy = true;
    try {
      const raw = await pull(), txt = JSON.stringify(S);
      if (txt !== sent) {
        const s = raw && JSON.parse(raw).s === 'a' ? 'b' : 'a', n = Math.ceil(txt.length / N);
        await Promise.all(Array.from({ length: n }, (_, i) => call('setItem', s + i, txt.slice(i * N, i * N + N))));
        const m = JSON.stringify({ s, n, l: txt.length, t: Date.now() }); await call('setItem', 'm', m); seen = m; sent = txt;
      }
      wait = 0;
    } catch { wait = Math.min(wait ? wait * 2 : 5000, 60000); tm = setTimeout(send, wait); }
    busy = false; if (again) { again = false; push(); }
  };
  push = () => { clearTimeout(tm); tm = setTimeout(send, 1500); };
  document.addEventListener('visibilitychange', () => { send(); });
  send();
})();

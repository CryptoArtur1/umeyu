// Навигация назад: стрелка сверху и свайп слева направо. Подключать до app.js.
// Экраны трёх уровней: вкладка (0), навык или курс (1), урок (2). Назад всегда ведёт на уровень выше, туда, откуда пришли
const N = (() => {
  const TABS = ['home', 'courses', 'search', 'album'], calm = matchMedia('(prefers-reduced-motion: reduce)');
  const cur = () => location.hash.slice(1) || 'home', lvl = h => h.includes('-') ? 2 : TABS.includes(h) || !(h === 'start' || by(h)) ? 0 : 1;
  const pos = {}; let trail = [], here = '', back = false;
  try { history.scrollRestoration = 'manual'; } catch { }
  addEventListener('scroll', () => { if (here === cur()) pos[here] = scrollY; }, { passive: true });
  // Вызывается из render: запоминает путь и возвращает прокрутку для нового экрана
  const enter = () => {
    const h = cur(), y = back && h !== here ? pos[h] || 0 : 0; back = false; here = h;
    trail = trail.filter(x => lvl(x) < lvl(h)); trail.push(h); return y;
  };
  const target = () => {
    const h = cur(), l = lvl(h), prev = trail[trail.length - 2];
    if (!l) return h === 'home' ? null : 'home';
    if (l === 2) return prev === 'search' ? prev : h.split('-')[0];
    return prev || (by(h)?.units ? 'courses' : 'home');
  };
  // Заменяем запись истории, чтобы системное «назад» не возвращало в закрытый урок
  const up = () => { const t = target(); if (!t) return; back = true; location.replace(location.href.split('#')[0] + '#' + t); };
  const arrow = '<button class="bk" id="back" aria-label="Назад"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12H5M11 5l-7 7 7 7"/></svg></button>';

  /* ---------- свайп ---------- */
  // Где горизонтальное движение нужно самому элементу: ползунки, рисование, видео, прокручиваемые ряды
  const busy = el => {
    if (document.querySelector('dialog[open],.stage')) return true;
    for (; el && el !== document.body; el = el.parentElement) {
      if (el.matches('input,select,textarea,canvas,video')) return true;
      const c = getComputedStyle(el); if (c.touchAction === 'none' || /auto|scroll/.test(c.overflowX) && el.scrollWidth > el.clientWidth + 1) return true;
    }
    return false;
  };
  const can = () => $('back') || !$('nav').hidden && target();
  const act = () => { const b = $('back'); if (b) b.click(); else up(); };
  let g = null, lock = false;
  const put = (x, ms) => { app.style.transition = ms ? `transform ${ms}ms ease-out` : 'none'; app.style.transform = x ? `translateX(${x}px)` : ''; };
  const home = () => { put(0, 180); setTimeout(() => { if (!g && !lock) app.style.transition = ''; }, 200); };
  const drop = () => { const on = g?.on; g = null; if (on) home(); };
  addEventListener('touchstart', e => {
    if (e.touches.length > 1) return drop(); if (lock) return;
    const t = e.touches[0]; g = !can() || busy(e.target) || window.visualViewport?.scale > 1.05 ? null : { x: t.clientX, y: t.clientY, t: e.timeStamp, h: cur(), on: false, d: 0 };
  }, { passive: true });
  addEventListener('touchmove', e => {
    if (!g) return; const t = e.touches[0], dx = t.clientX - g.x, dy = t.clientY - g.y;
    if (!g.on) {
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
      if (dx < 10 || dx < Math.abs(dy) * 1.5 || !e.cancelable || !getSelection().isCollapsed) { g = null; return; }
      g.on = true;
    }
    e.preventDefault(); g.d = Math.max(0, dx); if (!calm.matches) put(g.d);
  }, { passive: false });
  addEventListener('touchcancel', drop);
  addEventListener('touchend', e => {
    if (!g) return; const { on, d, t, h } = g; if (!on) { g = null; return; }
    const far = d > innerWidth * .3 || d > 50 && d / (e.timeStamp - t) > .5;
    if (!far || h !== cur()) return drop();
    g = null; if (calm.matches) return act();
    lock = true; put(innerWidth, 160);
    setTimeout(() => { if (h === cur()) act(); setTimeout(() => { put(-innerWidth * .2); app.offsetWidth; lock = false; home(); }, 30); }, 160);
  });
  return { enter, up, arrow };
})();

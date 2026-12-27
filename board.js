// Шахматная доска, мини-движок и шахматные задания. Правила проверяет vendor/chess.js
const PCS = {
  p: '<circle cx="22.5" cy="14" r="6"/><path d="M18 20h9l3 14H15z"/><path d="M12 34h21v5H12z"/>',
  r: '<path d="M11 8h6v4h3V8h5v4h3V8h6v10l-4 3 1 13H14l1-13-4-3z"/><path d="M9 34h27v5H9z"/>',
  b: '<circle cx="22.5" cy="7" r="3"/><path d="M22.5 10c8 6 9 13 4 18l3 6h-14l3-6c-5-5-4-12 4-18z"/><path d="M22.5 15v8M18.5 19h8" fill="none"/><path d="M11 34h23v5H11z"/>',
  n: '<path d="M14 34c0-9 7-9 7-15l-7 5-4-5 7-10 2-4 4 4c9 2 12 11 10 25z"/><circle cx="20" cy="14" r="1.2"/><path d="M11 34h25v5H11z"/>',
  q: '<path d="M8 14l7 8 1-13 6.500 12L29 9l1 13 7-8-4 20H12z"/><circle cx="8" cy="13" r="2.500"/><circle cx="16" cy="8" r="2.500"/><circle cx="29" cy="8" r="2.500"/><circle cx="37" cy="13" r="2.500"/><path d="M10 34h25v5H10z"/>',
  k: '<path d="M22.500 4v10M18.500 8h8" fill="none" stroke-width="3.500"/><path d="M22.500 18c3-7 14-6 13 2-1 6-4 8-5 14h-16c-1-6-4-8-5-14-1-8 10-9 13-2z"/><path d="M10 34h25v5H10z"/>'
};
const pcs = v => v ? `<svg viewBox="0 0 45 45" class="pc p${v[0]}">${PCS[v[1].toLowerCase()]}</svg>` : '';
const PN = { p: 'пешка', r: 'ладья', b: 'слон', n: 'конь', q: 'ферзь', k: 'король' };
const sqs = Array.from({ length: 64 }, (_, i) => 'abcdefgh'[i % 8] + (8 - (i >> 3)));
const fenMap = fen => { const m = {}; let i = 0; for (const c of fen.split(' ')[0]) { if (c === '/') continue; if (+c) i += +c; else m[sqs[i++]] = (c === c.toUpperCase() ? 'w' : 'b') + c.toLowerCase(); } return m; };
const bHTML = (m, { flip, mark = {}, tag = 'button' } = {}) => `<div class="cb">${(flip ? [...sqs].reverse() : sqs).map(s => { const dark = (s.charCodeAt(0) + +s[1]) % 2 === 0, l = s[1] === (flip ? '8' : '1') ? `<u>${s[0]}</u>` : '', n = s[0] === (flip ? 'h' : 'a') ? `<s>${s[1]}</s>` : ''; return `<${tag} class="${dark ? 'dk' : ''} ${mark[s] || ''}" data-q="${s}" ${tag === 'button' ? `aria-label="${s}${m[s] ? ', ' + PN[m[s][1]] + (m[s][0] === 'w' ? ' белых' : ' чёрных') : ''}"` : ''}>${l}${n}${pcs(m[s])}</${tag}>`; }).join('')}</div>`;
const fenFig = (fen, o) => () => bHTML(fenMap(fen), { ...o, tag: 'span' });

// Ходы одной фигуры на пустой доске: для уроков «собери звёзды»
const STEP = { r: [[1, 0], [-1, 0], [0, 1], [0, -1]], b: [[1, 1], [1, -1], [-1, 1], [-1, -1]], n: [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]] };
STEP.q = STEP.k = [...STEP.r, ...STEP.b];
const sq = (x, y) => x >= 0 && x < 8 && y >= 0 && y < 8 ? 'abcdefgh'[x] + (y + 1) : null;
function geo(p, at, wall = []) { const x = at.charCodeAt(0) - 97, y = +at[1] - 1, o = []; for (const [a, b] of STEP[p]) for (let k = 1; k < 8; k++) { const s = sq(x + a * k, y + b * k); if (!s || wall.includes(s)) break; o.push(s); if ('nk'.includes(p)) break; } return o; }
const collect = (p, at, stars, max, wall = []) => (el, done) => {
  let pos = at, left = [...stars], n = 0, end = false;
  const draw = msg => {
    const m = { [pos]: 'w' + p }, mark = {}; wall.forEach(s => m[s] = 'wp'); left.forEach(s => mark[s] = 'star'); if (!end) geo(p, pos, wall).forEach(s => mark[s] = (mark[s] || '') + ' dot');
    el.innerHTML = bHTML(m, { mark }) + `<div class="msg" role="status">${msg || `Ходов: ${n} из ${max}. Собери все звёзды`}</div><button class="btn alt">Сначала</button>`;
    el.querySelector('.btn').addEventListener('click', () => { pos = at; left = [...stars]; n = 0; end = false; draw(); });
    el.querySelectorAll('.cb button').forEach(b => b.addEventListener('click', () => {
      const s = b.dataset.q; if (end || !geo(p, pos, wall).includes(s)) return; pos = s; n++; left = left.filter(x => x !== s);
      if (!left.length) { end = true; draw('<span class="y0">Все звёзды собраны</span>'); done(); } else if (n >= max) { end = true; draw('<span class="n0">Ходы кончились. Есть путь короче</span>'); } else draw();
    }));
  };
  draw();
};

// Мини-движок: перебор на своей доске, корневые ходы берём у chess.js
const VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 };
function gen(b, c, caps) {
  const o = []; for (let i = 0; i < 64; i++) { const v = b[i]; if (!v || v[0] !== c) continue; const x = i % 8, y = i >> 3, t = v[1];
    const add = (X, Y, mode) => { if (X < 0 || X > 7 || Y < 0 || Y > 7) return false; const j = Y * 8 + X, w = b[j]; if (w ? w[0] !== c && mode !== 'm' : mode !== 'c' && !caps) o.push([i, j]); return !w; };
    if (t === 'p') { const d = c === 'w' ? -1 : 1; if (add(x, y + d, 'm') && y === (c === 'w' ? 6 : 1)) add(x, y + 2 * d, 'm'); for (const a of [-1, 1]) add(x + a, y + d, 'c'); }
    else for (const [a, e] of STEP[t]) for (let k = 1; k < 8; k++) if (!add(x + a * k, y + e * k) || 'nk'.includes(t)) break; }
  return o;
}
const ev = (b, c) => { let s = 0; for (let i = 0; i < 64; i++) { const v = b[i]; if (!v) continue; const x = i % 8, y = i >> 3, z = 7 - Math.abs(x - 3.5) - Math.abs(y - 3.5); let q = VAL[v[1]] + (v[1] === 'p' ? (v[0] === 'w' ? 6 - y : y - 1) * 6 + z * 2 : v[1] === 'k' ? -z * 3 : 'nb'.includes(v[1]) ? z * 5 : z); s += v[0] === c ? q : -q; } return s; };
const doM = (b, [i, j]) => { const n = [...b]; let v = b[i]; if (v[1] === 'p' && (j < 8 || j > 55)) v = v[0] + 'q'; n[j] = v; n[i] = null; return n; };
function srch(b, c, d, al, be) {
  const e = c === 'w' ? 'b' : 'w'; if (d <= 0) { const s = ev(b, c); if (s >= be || d < -3) return s; if (s > al) al = s; }
  const ms = gen(b, c, d <= 0).sort((x, y) => (b[y[1]] ? VAL[b[y[1]][1]] : 0) - (b[x[1]] ? VAL[b[x[1]][1]] : 0));
  for (const m of ms) { if (b[m[1]]?.[1] === 'k') return 15000 + d; const s = -srch(doM(b, m), e, d - 1, -be, -al); if (s > al) al = s; if (al >= be) break; }
  return al;
}
function think(g, lvl) {
  const c = g.turn(), ms = g.moves({ verbose: true }), idx = s => (8 - +s[1]) * 8 + s.charCodeAt(0) - 97, b = Array(64).fill(null), m = fenMap(g.fen()); for (const s in m) b[idx(s)] = m[s];
  if (lvl === 1 && Math.random() < .3) return pick(ms);
  const sc = ms.map(m => { g.move(m); let s; if (g.in_checkmate()) s = 1e6; else if (g.in_draw() || g.in_stalemate()) s = 0; else { const n = doM(b, [idx(m.from), idx(m.to)]); if (m.flags.includes('e')) n[idx(m.to[0] + m.from[1])] = null; if (/[kq]/.test(m.flags)) { const r = m.from[1]; n[idx((m.flags.includes('k') ? 'h' : 'a') + r)] = null; n[idx((m.flags.includes('k') ? 'f' : 'd') + r)] = c + 'r'; } s = -srch(n, c === 'w' ? 'b' : 'w', [0, 0, 1, 2][lvl], -1e6, 1e6) + (/[kq]/.test(m.flags) ? 35 : 0); } g.undo(); return s + Math.random() * [0, 90, 25, 8][lvl]; });
  return ms[sc.indexOf(Math.max(...sc))];
}
// Доска с правилами: tap -> onMove(move); возвращает draw
function chessUI(el, g, { flip, side, onMove }) {
  let sel = null, last = null, msg = '';
  const draw = (t, l) => {
    if (t !== undefined) msg = t; if (l !== undefined) last = l; const mark = {}; if (last) { mark[last.from] = 'last'; mark[last.to] = 'last'; }
    const ms = sel ? g.moves({ square: sel, verbose: true }) : []; if (sel) mark[sel] = 'sel'; ms.forEach(m => mark[m.to] = (mark[m.to] || '') + ' dot');
    el.innerHTML = bHTML(fenMap(g.fen()), { flip, mark }) + `<div class="msg" role="status">${msg}</div>`;
    el.querySelectorAll('.cb button').forEach(b => b.addEventListener('click', () => {
      const s = b.dataset.q, p = g.get(s); if (g.turn() !== side()) return; const m = ms.find(x => x.to === s && (!x.promotion || x.promotion === 'q'));
      if (m) { sel = null; g.move(m); draw(undefined, m); return onMove(m); } sel = p && p.color === g.turn() && s !== sel ? s : null; draw();
      if (sel) el.querySelector(`[data-q=${sel}]`).focus({ preventScroll: true });
    }));
  };
  return draw;
}
const newG = f => f ? new Chess(f) : new Chess();
// Найти ход: ok — список SAN, 'mate' или 'any'
const find = (fen, ok, y) => (el, done) => {
  const g = newG(fen), me = g.turn(); let end = false;
  const draw = chessUI(el, g, { flip: me === 'b', side: () => end ? '-' : me, onMove: m => { const good = ok === 'any' || (ok === 'mate' ? g.in_checkmate() : ok.includes(m.san)); if (good) { end = true; draw(`<span class="y0">${y}</span>`); done(); } else { end = true; draw('<span class="n0">Есть ход лучше. Возвращаю фигуру</span>'); later(() => { g.undo(); end = false; draw(undefined, null); }, 1000); } } });
  draw(me === 'w' ? 'Ход белых' : 'Ход чёрных');
};
// Провести дебют: ходы белых делает человек, чёрных — приложение
const lineW = (moves, tips) => (el, done) => {
  const g = newG(); let i = 0; const tip = () => tips[i >> 1];
  const draw = chessUI(el, g, { side: () => i < moves.length && i % 2 === 0 ? 'w' : '-', onMove: m => { if (m.san !== moves[i]) { const w = i; i = 1e9; draw('<span class="n0">Сейчас нужен другой ход</span>'); return later(() => { g.undo(); i = w; draw(tip(), null); }, 900); } i++; if (i >= moves.length) { draw('<span class="y0">Дебют разыгран</span>'); return done(); } later(() => { const r = g.move(moves[i++]); if (i >= moves.length) { draw('<span class="y0">Дебют разыгран</span>', r); done(); } else draw(tip(), r); }, 500); } });
  draw(tip());
};
// Партия. goal: 'mate' — надо выиграть, 'promo' — провести пешку, 'end' — доиграть
const versus = (fen, lvl, goal) => (el, done) => {
  let g, draw, over; const wrap = document.createElement('div'), ctl = document.createElement('div'); ctl.className = 'row'; el.append(wrap, ctl);
  const start = () => { g = newG(fen); over = false; ctl.innerHTML = '<button class="btn alt">Вернуть ход</button><button class="btn alt">Заново</button>'; const [u, n] = ctl.children; u.addEventListener('click', () => { if (g.turn() !== 'w' && !over || g.history().length < 1) return; if (g.turn() === 'w') g.undo(); g.undo(); over = false; draw('Твой ход', null); }); n.addEventListener('click', start);
    draw = chessUI(wrap, g, { side: () => over ? '-' : 'w', onMove: m => { if (state(m)) return; draw('Приложение думает'); const my = g; later(() => { if (g !== my) return; const r = g.move(think(g, lvl)); if (!state(r)) draw(g.in_check() ? '<span class="n0">Шах! Защити короля</span>' : 'Твой ход', r); }, 250); } }); draw('Ты играешь белыми', null); };
  const state = m => {
    let t, win; const mine = m.color === 'w';
    if (goal === 'promo' && m.promotion) { t = mine ? 'Пешка дошла до конца. Победа!' : 'Чужая пешка прошла первой'; win = mine; }
    else if (g.in_checkmate()) { t = mine ? 'Мат! Победа' : 'Мат. В этот раз выиграло приложение'; win = mine; }
    else if (g.in_stalemate()) t = 'Пат, ничья: у соперника нет ходов, но нет и шаха'; else if (g.insufficient_material()) t = 'Ничья: мат поставить нечем'; else if (g.in_draw() || g.in_threefold_repetition()) t = 'Ничья';
    if (!t) return false; over = true; draw(`<span class="${win ? 'y0' : 'n0'}">${t}</span>${win || goal === 'end' ? '' : '. Нажми «Заново»'}`, m); if (win || goal === 'end') done(); return true;
  };
  start();
};

// Помощники быстрых навыков. skl() добавляет навык; soon — как он назывался в очереди «Скоро» (чтобы отметка «Хочу» привела к нему)
const skl = (id, cat, g, i, soon, name, time, need, promise, steps, extra) => SKILLS.push({ id, cat, g, i, soon, name, time, need, promise, steps, extra });
const Sp = (h, p, w) => ({ h, p, w }), Ex = (p, w, h = 'Экзамен') => ({ h, exam: 1, p, w });
const pic = s => (el, done) => { el.innerHTML = `<div class="fig">${typeof s === 'function' ? s() : s}</div>`; done(); };
// Несколько тренажёров на одном шаге; шаг готов, когда готовы все
const all = (...ws) => (el, done) => { let left = ws.length; ws.forEach(w => { const d = document.createElement('div'); d.className = 'w'; el.append(d); let ok = 0; w(d, () => { if (!ok) { ok = 1; if (!--left) done(); } }); }); };
// Тренажёры по очереди
const ser = (...ws) => (el, done) => { let i = 0; const go = () => { el.innerHTML = '<div></div>'; let ok = 0; ws[i](el.firstChild, () => { if (ok) return; ok = 1; if (++i === ws.length) return done(); const b = document.createElement('button'); b.className = 'btn alt'; b.textContent = `Следующее задание, ${i + 1} из ${ws.length}`; b.addEventListener('click', go); el.append(b); }); }; go(); };
const R = (need, label) => (el, done) => reps(el, need, label, done);
const Tm = sec => (el, done) => timer(el, sec, done);
const D = (need, gen, row) => (el, done) => drill(el, { need, gen, row }, done);
const Tr = (base, todo, marks) => (el, done) => trace(el, { base, todo, marks }, done);
// Вопрос из большого курса; после ошибки можно ответить снова
const T = t => (el, done) => { const go = () => runTask(t, el, ok => { if (ok) return done(); const b = document.createElement('button'); b.className = 'btn alt'; b.textContent = 'Ещё раз'; b.addEventListener('click', go); el.append(b); }); go(); };
// Вопросы по списку пар [показать, ответ, почему]
const pairQ = (list, ask = '') => () => { const x = pick(list); return { q: `${ask}${x[0]}`, opts: opts4(x[1], [...new Set(list.map(y => y[1]))]), a: x[1], why: x[2] || `Правильно: ${x[1]}` }; };
const svg = (s, w = 400, h = 300, bg = '') => `<svg viewBox="0 0 ${w} ${h}" ${bg ? `style="background:${bg};border-radius:6px"` : ''}>${s}</svg>`;
const DK = '#17191f', SK = '#f6c99a';
const kard = (c, big) => `<span class="card ${/[♥♦]/.test(c) ? 'rd' : ''}" ${big ? 'style="font-size:40px;min-width:92px;padding:34px 8px"' : ''}>${c}</span>`;
const RK = ['Т', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'В', 'Д', 'К'], SU = ['♠', '♥', '♣', '♦'], DECK = SU.flatMap(s => RK.map(r => r + s));
// Раскрытая ладонь: пальцы толстыми линиями. extra рисуется поверх, under под пальцами
const FG = [[150, 226, 122, 92], [198, 214, 190, 54], [246, 218, 252, 68], [290, 236, 318, 122]];
const palm = (extra = '', { under = '', skin = SK } = {}) => { const l = (c, w) => `<g stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none">${FG.map(f => `<path d="M${f[0]} ${f[1]}L${f[2]} ${f[3]}"/>`).join('')}<path d="M150 330L66 246"/></g>`; return `${l(DK, 54)}<rect x="122" y="204" width="198" height="178" rx="48" fill="${DK}"/>${l(skin, 44)}<rect x="127" y="209" width="188" height="168" rx="43" fill="${skin}"/>${under}${extra}`; };
const fist = (x, y, c = SK) => `<g transform="translate(${x} ${y})"><rect x="-62" y="-52" width="124" height="112" rx="34" fill="${c}" stroke="${DK}" stroke-width="5"/><path d="M-30-50v52M0-52v54M30-50v52" stroke="${DK}" stroke-width="5" stroke-linecap="round"/><path d="M-60 18Q-10 4 34 24" fill="none" stroke="${DK}" stroke-width="5" stroke-linecap="round"/></g>`;
const coin = (x, y, r = 24) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffd23f" stroke="${DK}" stroke-width="5"/><circle cx="${x}" cy="${y}" r="${r * .6}" fill="none" stroke="#b97f00" stroke-width="4"/>`;
const arrow = (x1, y1, x2, y2, c = '#d8321f') => { const a = Math.atan2(y2 - y1, x2 - x1), p = k => [x2 - 22 * Math.cos(a + k), y2 - 22 * Math.sin(a + k)].map(v => v.toFixed(1)).join(' '); return `<path d="M${x1} ${y1}L${x2} ${y2}M${p(.5)}L${x2} ${y2}L${p(-.5)}" fill="none" stroke="${c}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`; };
const cap = (x, y, t, s = 20, c = DK, a = 'middle') => `<text x="${x}" y="${y}" text-anchor="${a}" font-size="${s}" font-weight="700" fill="${c}">${t}</text>`;

// Настоящие фото. Запись: { f: путь в photos/ без .webp, k: ответ, t: что видно, a: автор, u: адрес на flickr.com/photos/, sa: 1 если CC BY-SA, w, h }
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
// Фото лежат пачками в packs/*.js (их делает prototype-tests/pack.py) и подгружаются по мере надобности
const PH_IN = {}, PH_WAIT = {}, PH_0 = p => `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='${p.w}' height='${p.h}'/%3E`;
const phShow = () => document.querySelectorAll('img[data-ph]').forEach(i => { const u = PH_IN[i.dataset.ph]; if (u) { i.src = u; i.removeAttribute('data-ph'); } });
window.phGot = o => { Object.assign(PH_IN, o); phShow(); };
const phLoad = p => { const n = PH_MAP[p.f]; if (!PH_IN[p.f] && !PH_WAIT[n]) { PH_WAIT[n] = 1; const s = document.createElement('script'); s.src = `packs/${n}.js`; s.onerror = () => { delete PH_WAIT[n]; s.remove(); document.querySelectorAll('img[data-ph]').forEach(i => { if (PH_MAP[i.dataset.ph] === n) i.insertAdjacentHTML('afterend', '<p class="n0">Фото не загрузилось. Проверь интернет и открой шаг ещё раз.</p>'); }); }; document.head.append(s); } return p; };
const phImg = (p, alt = 'Фотография к заданию') => { phLoad(p); return `<img class="ph" ${PH_IN[p.f] ? '' : `data-ph="${p.f}"`} src="${PH_IN[p.f] || PH_0(p)}" width="${p.w}" height="${p.h}" alt="${esc(alt)}">`; };
const phBy = p => `<small class="by">Фото: <a href="https://www.flickr.com/photos/${esc(p.u)}/" target="_blank" rel="noopener">${esc(p.a)}</a>, <a href="https://creativecommons.org/licenses/${p.sa ? 'by-sa' : 'by'}/2.0/" target="_blank" rel="noopener">CC ${p.sa ? 'BY-SA' : 'BY'} 2.0</a>, уменьшено${/^stars/.test(p.f) ? ' и осветлено' : ''}</small>`;
// Вопросы по фото: снимок не повторяется, пока не показаны все; следующий загружается заранее
const phQ = (list, opts, ask = '') => { let q = [], last; const take = () => { if (!q.length) { q = shuffle(list); if (q.length > 1 && q[q.length - 1] === last) q.reverse(); } return last = q.pop(); }; let nx; return () => { const p = nx || take(); nx = phLoad(take()); return { q: phImg(p) + (ask ? `<div style="margin-top:10px">${ask}</div>` : ''), opts: typeof opts === 'function' ? opts(p) : opts4(p.k, opts), a: p.k, note: `${p.t}. ${phBy(p)}`, why: `${p.k}. ${p.t}. ${phBy(p)}` }; }; };
// Карточки: вкладки с названиями, признаки списком и листаемые фото. Готово, когда открыты все
const phCards = list => (el, done) => { const seen = new Set(); let i = 0, j = 0; const d = foc => { const c = list[i], p = c.ph[j]; seen.add(i); el.innerHTML = `<div class="tabs" role="group" aria-label="Что показать">${list.map((x, k) => `<button data-t="${k}" aria-pressed="${k === i}" class="${seen.has(k) ? 'seen' : ''}">${x.n}</button>`).join('')}</div><ul class="tells">${c.f.map(x => `<li>${x}</li>`).join('')}</ul>${p ? `<figure class="phf">${phImg(p, c.n + ': ' + p.t)}<figcaption>${p.t}. ${phBy(p)}</figcaption></figure>${c.ph.length > 1 ? `<button class="btn alt" data-n>Ещё фото, ${j + 1} из ${c.ph.length}</button>` : ''}` : ''}`; el.querySelectorAll('[data-t]').forEach(b => b.addEventListener('click', () => { i = +b.dataset.t; j = 0; d(`[data-t="${i}"]`); })); el.querySelector('[data-n]')?.addEventListener('click', () => { j = (j + 1) % c.ph.length; d('[data-n]'); }); if (foc) el.querySelector(foc)?.focus({ preventScroll: true }); if (seen.size === list.length) done(); }; d(); };
// Данные фото по темам: quick/ph-<тема>.js зовут phRows([[файл, ответ, что видно, автор, адрес, 1 = BY-SA, ширина, высота], …])
const PHD = {}, phRows = a => a.map(([f, k, t, a, u, sa, w, h]) => ({ f, k, t, a, u, sa, w, h }));
// Карточки и вопросы по теме: info = { ответ: [признаки] }
const topicCards = (list, info, names = Object.keys(info)) => phCards(names.map(n => ({ n, f: info[n], ph: list.filter(p => p.k === n) })));
const topicQ = (list, names, ask) => phQ(list.filter(p => names.includes(p.k)), names, ask);

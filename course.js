// Движок курсов. Курс = разделы -> уроки -> задания. Данные лежат в courses/*.js
const COURSES = [];
const CCATS = { game: 'Игры', body: 'Тело', music: 'Музыка и голос', art: 'Творчество', lang: 'Языки', head: 'Голова и речь', home: 'Дом', life: 'Жизнь' };
// Виды заданий. В Q первый вариант верный, в MM первый список верный, в OO порядок верный
const I = (h, p, fig) => ({ t: 'i', h, p, fig });
const Q = (q, o, y, fig) => ({ t: 'q', q, o, y, fig });
const MM = (q, a, n, y) => ({ t: 'm', q, a, n, y });
const OO = (q, o, y) => ({ t: 'o', q, o, y });
const PP = (q, o, y) => ({ t: 'p', q, o, y });
const DO = (h, p, x = {}) => ({ t: 'd', h, p, ...x });          // x: need — сколько раз, sec — таймер, note — подсказка
const WW = (h, p, w) => ({ t: 'w', h, p, w });
const L = (h, ...tasks) => ({ h, tasks });
const cBy = id => COURSES.find(c => c.id === id);
const lessons = c => c.units.flatMap(u => u.lessons);
const lKey = (c, i) => c.id + ':' + i;
const cDone = c => lessons(c).filter((_, i) => S.c[lKey(c, i)]).length;
const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

function runTask(t, el, res) {           // res(true|false) — ответ дан; повторный вызов не нужен
  const fig = t.fig ? `<div class="fig">${t.fig()}</div>` : '';
  if (t.t === 'i') { el.innerHTML = `<h2>${t.h}</h2>${fig}<div class="tx">${t.p}</div>`; return res(true); }
  if (t.t === 'w') { el.innerHTML = `<h2>${t.h}</h2><p>${t.p || ''}</p><div class="w"></div>`; return t.w(el.querySelector('.w'), () => res(true)); }
  if (t.t === 'd') {
    el.innerHTML = `<h2>${t.h}</h2>${fig}<div class="tx">${t.p}</div><div class="w"></div>`; const w = el.querySelector('.w');
    if (t.sec) return timer(w, t.sec, () => res(true));
    if (t.need) return reps(w, t.need, t.note || 'Повторов', () => res(true));
    w.innerHTML = '<button class="btn alt">Сделано</button>'; w.firstChild.addEventListener('click', e => { e.target.disabled = true; e.target.textContent = 'Отмечено'; res(true); }); return;
  }
  const end = ok => { const m = el.querySelector('.msg'); m.innerHTML = `<span class="${ok ? 'y0' : 'n0'}">${ok ? 'Верно.' : 'Не совсем.'}</span> ${t.y || ''}`; res(ok); };
  if (t.t === 'q') {
    const o = shuffle(t.o); el.innerHTML = `${fig}<h3 class="qq">${t.q}</h3><div class="ops one"></div><div class="msg" role="status"></div>`;
    const bs = o.map(x => { const b = document.createElement('button'); b.innerHTML = x; el.querySelector('.ops').append(b); return b; });
    bs.forEach((b, i) => b.addEventListener('click', () => { bs.forEach((x, j) => { x.disabled = true; if (o[j] === t.o[0]) x.classList.add('y'); }); const ok = o[i] === t.o[0]; if (!ok) b.classList.add('n'); end(ok); }));
  }
  if (t.t === 'm') {
    const o = shuffle([...t.a, ...t.n]); el.innerHTML = `<h3 class="qq">${t.q}</h3><p class="mut">Отметь все подходящие</p><div class="ops one">${o.map(x => `<button aria-pressed="false">${x}</button>`).join('')}</div><button class="btn alt" id="chk">Проверить</button><div class="msg" role="status"></div>`;
    const bs = [...el.querySelectorAll('.ops button')]; bs.forEach(b => b.addEventListener('click', () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true')));
    el.querySelector('#chk').addEventListener('click', e => { e.target.hidden = true; let ok = true; bs.forEach((b, i) => { const p = b.getAttribute('aria-pressed') === 'true', r = t.a.includes(o[i]); b.disabled = true; if (r) b.classList.add('y'); else if (p) b.classList.add('n'); if (p !== r) ok = false; }); end(ok); });
  }
  if (t.t === 'o') {
    let o; do o = shuffle(t.o); while (o.every((x, i) => x === t.o[i])); let k = 0, bad = 0;
    el.innerHTML = `<h3 class="qq">${t.q}</h3><p class="mut">Нажимай по порядку, с первого шага</p><div class="ops one">${o.map(x => `<button>${x}</button>`).join('')}</div><div class="msg" role="status"></div>`;
    el.querySelectorAll('.ops button').forEach((b, i) => b.addEventListener('click', () => { if (o[i] === t.o[k]) { b.classList.add('y'); b.disabled = true; b.innerHTML = `${++k}. ${o[i]}`; el.querySelector('.msg').textContent = ''; if (k === o.length) end(!bad); } else { bad++; el.querySelector('.msg').innerHTML = `<span class="n0">Пока рано. ${k ? 'Что идёт после шага ' + k + '?' : 'С чего начать?'}</span>`; } }));
  }
  if (t.t === 'p') {
    const l = shuffle(t.o.map(x => x[0])), r = shuffle(t.o.map(x => x[1])); let a = null, k = 0, bad = 0;
    el.innerHTML = `<h3 class="qq">${t.q}</h3><p class="mut">Нажми слева, потом справа</p><div class="pairs"><div class="ops one">${l.map(x => `<button>${x}</button>`).join('')}</div><div class="ops one">${r.map(x => `<button>${x}</button>`).join('')}</div></div><div class="msg" role="status"></div>`;
    const [A, B] = [...el.querySelectorAll('.ops')].map(x => [...x.children]);
    A.forEach((b, i) => b.addEventListener('click', () => { A.forEach(x => x.setAttribute('aria-pressed', x === b)); a = i; }));
    B.forEach((b, i) => b.addEventListener('click', () => { if (a === null) return; const m = el.querySelector('.msg'); if (t.o.some(x => x[0] === l[a] && x[1] === r[i])) { for (const x of [A[a], b]) { x.disabled = true; x.classList.add('y'); x.setAttribute('aria-pressed', false); } a = null; m.textContent = ''; if (++k === l.length) end(!bad); } else { bad++; m.innerHTML = '<span class="n0">Это не пара</span>'; } }));
  }
}
function timer(el, sec, done) {
  const f = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; let id, left = sec;
  el.innerHTML = `<div class="q"><span class="big">${f(sec)}</span></div><button class="btn alt">Запустить таймер</button>`;
  const b = el.querySelector('button'), n = el.querySelector('.big'), stop = () => { clearInterval(id); id = 0; };
  b.addEventListener('click', () => { if (id) { stop(); b.textContent = 'Продолжить'; return; } if (left <= 0) left = sec; const end = Date.now() + left * 1000; b.textContent = 'Пауза'; id = setInterval(() => { left = Math.max(0, Math.ceil((end - Date.now()) / 1000)); n.textContent = f(left); if (!left) { stop(); tone_beep(); b.textContent = 'Ещё раз'; done(); } }, 200); }); clean.push(stop);
}
const tone_beep = () => { const s = tone(); setTimeout(s, 350); };

const cLabel = c => { const n = lessons(c).length, d = cDone(c); return `<button class="lab s" ${st(c)} data-s="${c.id}"><span>${art(c.id)}<b>${c.name}</b><small>${S.got[c.id] ? 'Курс пройден' : d ? `${d} из ${n} ${plural(n, 'урока', 'уроков', 'уроков')}` : `${n} ${plural(n, 'урок', 'урока', 'уроков')}`}</small></span></button>`; };
let ccat = 'all';
function courses() {
  const w = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return d; }), n = w.filter(d => S.days[today(d)]).length;
  const list = COURSES.filter(c => ccat === 'all' || c.cat === ccat), soon = Object.entries(CSOON).filter(([k]) => ccat === 'all' || k === ccat).flatMap(x => x[1]);
  app.innerHTML = `<div class="wrap" style="padding-top:26px"><h1 style="font-size:52px">Большие навыки</h1><p style="margin-top:10px">Курсы из коротких уроков. Один урок в день, и через несколько недель это уже твоё.</p>
  <div class="week" role="img" aria-label="Дней с занятиями за неделю: ${n}">${w.map(d => `<span class="${S.days[today(d)] ? 'd' : ''}">${['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'][d.getDay()]}</span>`).join('')}</div></div>
  <div class="chips" role="group" aria-label="Темы">${[['all', 'Все'], ...Object.entries(CCATS)].map(([k, v]) => `<button data-c="${k}" aria-pressed="${k === ccat}">${v}</button>`).join('')}</div>
  <div class="wrap"><div class="grid">${list.map(cLabel).join('')}</div>${soon.length ? `<h2>Скоро</h2><ul class="list">${soon.map(x => `<li style="min-height:48px">${x}</li>`).join('')}</ul>` : ''}</div>`;
  app.querySelectorAll('[data-c]').forEach(b => b.addEventListener('click', () => { const x = b.parentNode.scrollLeft; ccat = b.dataset.c; courses(); app.querySelector('.chips').scrollLeft = x; app.querySelector(`[data-c=${ccat}]`).focus({ preventScroll: true }); }));
  labs();
}
function course(c) {
  const ls = lessons(c), d = cDone(c), nx = ls.findIndex((_, i) => !S.c[lKey(c, i)]), miss = Object.keys(S.miss).filter(k => k.startsWith(c.id + ':')).length; let i = 0;
  app.innerHTML = `<div class="s bar flat" ${st(c)}><div class="wrap">${N.arrow}<b>${CCATS[c.cat]}</b></div></div><section class="s hero sub" ${st(c)}><div class="wrap"><div><h1>${c.name}</h1><p>${c.promise}</p><p>${ls.length} ${plural(ls.length, 'урок', 'урока', 'уроков')} по 5–10 минут.${c.need ? `<br>Понадобится: ${c.need}.` : ''}</p><button class="btn" id="go">${nx < 0 ? 'Повторить главное' : d ? 'Продолжить' : 'Начать'}</button></div>${art(c.id)}</div></section>
  <div class="wrap nar" style="padding-top:26px">${c.warn ? `<p class="warn">${c.warn}</p>` : ''}${miss && nx >= 0 ? `<button class="btn alt" id="rep" style="margin-bottom:22px">Работа над ошибками: ${miss}</button>` : ''}
  ${c.units.map(u => `<h2 style="font-size:28px">${u.h}</h2><ol class="steps">${u.lessons.map(l => { const k = i++; return `<li><button data-k="${k}" class="${S.c[lKey(c, k)] ? 'd' : ''}" ${k === nx ? 'aria-current="step"' : ''}><i></i>${l.h}${vTag(c.id + ':' + k)}</button></li>`; }).join('')}</ol>`).join('')}
  ${c.src ? `<h3>На что опирается курс</h3><ul class="src">${c.src.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${t}</a></li>`).join('')}</ul>` : ''}</div>`;
  $('back').addEventListener('click', N.up);
  $('go').addEventListener('click', () => go(c.id + '-' + (nx < 0 ? 'rep' : nx))); $('rep')?.addEventListener('click', () => go(c.id + '-rep'));
  app.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => go(c.id + '-' + b.dataset.k)));
}
function lesson(c, l) {
  const rep = l === 'rep', ls = lessons(c), li = +l; let q;
  const key = (i, j) => c.id + ':' + i + ':' + j, back = () => go(c.id);
  if (rep) {
    const all = ls.flatMap((x, i) => x.tasks.map((t, j) => ({ t, k: key(i, j), i })).filter(x => 'qmop'.includes(x.t.t))), miss = shuffle(all.filter(x => S.miss[x.k]));
    q = [...miss, ...shuffle(all.filter(x => !S.miss[x.k] && S.c[lKey(c, x.i)]))].slice(0, 8);
  } else if (ls[li]) q = ls[li].tasks.map((t, j) => ({ t, k: key(li, j) }));
  if (!q?.length) return course(c);
  const base = q.length, bm = c.id + '-' + l; let p = rep ? 0 : Math.min(S.at[bm] || 0, base - 1), bad = 0;
  app.innerHTML = `<div class="s bar" ${st(c)}><div class="wrap">${N.arrow}<div class="pr" id="pr"></div><button id="huh"></button></div></div><section class="wrap nar les" id="les"></section>`;
  $('back').addEventListener('click', N.up);
  const paint = X.huhBtn(() => { const x = q[p], [, i, j] = x.k.split(':'); return [x.k, `${c.name}, урок «${ls[i].h}», задание ${+j + 1}: ${(x.t.h || x.t.q).replace(/<[^>]*>/g, '')}`]; });
  const stop = () => { clean.forEach(f => f()); clean = []; };
  const show = () => {
    stop(); $('pr').innerHTML = q.map((_, i) => `<i class="${i <= p ? 'd' : ''}"></i>`).join(''); $('pr').setAttribute('role', 'img'); $('pr').setAttribute('aria-label', `Задание ${p + 1} из ${q.length}`);
    const x = q[p], les = $('les'); let ans = false; paint();
    les.innerHTML = `<div id="task"></div><div class="foot">${p ? '<button class="lnk" id="prev">Назад</button>' : '<span></span>'}<span class="row">${'wd'.includes(x.t.t) ? '<button class="lnk" id="skip">Пропустить</button>' : ''}<button class="btn" id="next" disabled>Дальше</button></span></div>`;
    const step = d => { p += d; if (!rep && p < base) { S.at[bm] = p; save(); } if (p >= q.length) finish(); else { show(); scrollTo(0, 0); } };
    $('prev')?.addEventListener('click', () => step(-1)); $('skip')?.addEventListener('click', () => step(1)); $('next').addEventListener('click', () => step(1));
    runTask(x.t, $('task'), ok => {
      $('next').disabled = false; if ($('skip')) $('skip').hidden = true; if (ans) return; ans = true;
      if (!ok) { bad++; S.miss[x.k] = 1; if (!x.again) q.push({ ...x, again: 1 }); save(); } else if (rep && !x.again && S.miss[x.k]) { delete S.miss[x.k]; save(); }
      $('next').scrollIntoView({ block: 'nearest' });
    });
    if (!rep) video(x.k, $('task'));
  };
  const finish = () => {
    stop(); $('huh').hidden = true; S.days[today()] = (S.days[today()] || 0) + 1; S.last = c.id; delete S.at[bm]; let fin = false;
    if (!rep) { S.c[lKey(c, li)] = Date.now(); if (cDone(c) === ls.length && !S.got[c.id]) { fin = true; S.got[c.id] = Date.now(); S.rev[c.id] = { n: 0, at: Date.now() + DAY }; } }
    else if (S.rev[c.id] && dueIn(c.id) <= 0) { const r = S.rev[c.id]; r.n = Math.min(r.n + 1, GAP.length - 1); r.at = Date.now() + GAP[r.n] * DAY; }
    save(); const nx = ls.findIndex((_, i) => !S.c[lKey(c, i)]);
    $('pr').innerHTML = q.map(() => '<i class="d"></i>').join('');
    $('les').innerHTML = `<div class="done s" ${st(c)}>${art(c.id)}</div><h2>${fin ? 'Курс пройден, этикетка в альбоме' : rep ? 'Повторение закончено' : 'Урок пройден'}</h2><p>${bad ? `Ошибок: ${bad}. Эти вопросы вернутся в работе над ошибками.` : 'Без единой ошибки.'} ${rep ? '' : `Пройдено ${cDone(c)} из ${ls.length}.`}</p><div class="row">${!rep && nx >= 0 ? '<button class="btn" id="nx">Следующий урок</button>' : ''}<button class="btn alt" id="bk">${fin ? 'К альбому' : 'К курсу'}</button></div>`;
    $('nx')?.addEventListener('click', () => go(c.id + '-' + nx)); $('bk').addEventListener('click', () => fin ? go('album') : back()); scrollTo(0, 0);
  };
  show();
}

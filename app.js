// Экраны и прогресс. Прогресс хранится в браузере, а sync.js переносит его между устройствами
const S = { step: {}, pass: {}, got: {}, rev: {}, want: {}, c: {}, days: {}, miss: {}, at: {}, ...(() => { try { return JSON.parse(localStorage.umeyu || '{}'); } catch { return {}; } })() };
const keep = () => { try { localStorage.umeyu = JSON.stringify(S); } catch { } };
const save = () => { S.t = Date.now(); keep(); push(); };
const $ = id => document.getElementById(id), app = $('app'), by = id => SKILLS.find(s => s.id === id) || cBy(id);
const st = s => `style="--g:${s.g};--i:${s.i}"`;
const DAY = 864e5, GAP = [1, 3, 7, 21, 60];
const mid = t => new Date(t).setHours(0, 0, 0, 0);
const dueIn = id => Math.round((mid(S.rev[id].at) - mid(Date.now())) / DAY);
let cat = 'all', shown = null, review = false;
const plural = (n, a, b, c) => n % 10 === 1 && n % 100 !== 11 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? b : c;
const go = h => { if (location.hash === '#' + h) render(); else location.hash = h; };

function home() {
  const open = SKILLS.filter(s => !S.got[s.id]), fit = X.picks(), pool = fit?.length ? fit : open.length ? open : SKILLS;
  const going = x => S.step[x.id] || x.units && (cDone(x) || S.at[x.id + '-0']), s = pool.find(x => x.id === shown) || pool.find(x => x.id === S.last) || pool.find(going) || pool[0], n = Object.keys(S.got).length;
  const soon = Object.entries(SOON).filter(([c]) => cat === 'all' || c === cat), list = SKILLS.filter(x => cat === 'all' || x.cat === cat);
  app.innerHTML = `<section class="s hero" ${st(s)}><div class="wrap"><div class="top"><b>Умею</b><span>${n ? `${n} ${plural(n, 'навык', 'навыка', 'навыков')} в альбоме` : 'Альбом ждёт первый навык'}</span></div>
  <div>${fit ? `<b>${going(s) ? 'Продолжаем' : 'Навык на сегодня'}</b>` : ''}<h1>${s.name}</h1><p>${s.promise}</p><div class="row"><button class="btn" id="go">${S.got[s.id] ? 'Открыть' : going(s) ? 'Продолжить' : 'Научиться'}</button>${pool.length > 1 ? '<button class="lnk" id="other">Другой навык</button>' : ''}<button class="lnk" id="fit">${fit ? 'Изменить интересы' : 'Подобрать по интересам'}</button></div></div>${art(s.id)}</div></section>
  <a class="cband" href="#courses"><span class="wrap"><b>Большие навыки</b><span>${COURSES.length} ${plural(COURSES.length, 'курс', 'курса', 'курсов')}: ${COURSES.slice(0, 3).map(c => c.name.toLowerCase()).join(', ')}${COURSES.length > 3 ? ' и другие' : ''}</span></span></a>
  <div class="chips" role="group" aria-label="Категории">${[['all', 'Все'], ...Object.entries(CATS)].map(([k, v]) => `<button data-c="${k}" aria-pressed="${k === cat}">${v}</button>`).join('')}</div>
  <div class="wrap"><div class="grid">${list.map(label).join('')}</div>${soon.some(([, a]) => a.length) ? `<h2>Скоро в каталоге</h2><p class="mut" style="margin-top:8px">Отметь, чему хочется научиться. Отметки видны в альбоме.</p><ul class="list">${soon.flatMap(([, a]) => a).map(t => `<li><span>${t}</span><button data-w="${t}" aria-pressed="${!!S.want[t]}">${S.want[t] ? 'В планах' : 'Хочу'}</button></li>`).join('')}</ul>` : ''}</div>`;
  $('go').addEventListener('click', () => go(s.id));
  $('fit').addEventListener('click', X.openFit);
  $('other')?.addEventListener('click', () => { shown = pool[(pool.indexOf(s) + 1) % pool.length].id; home(); });
  app.querySelectorAll('[data-c]').forEach(b => b.addEventListener('click', () => { const x = b.parentNode.scrollLeft; cat = b.dataset.c; home(); const c = app.querySelector('.chips'); c.scrollLeft = x; c.querySelector(`[data-c=${cat}]`).focus({ preventScroll: true }); }));
  wants(); labs();
}
const label = s => `<button class="lab s" ${st(s)} data-s="${s.id}"><span>${art(s.id)}<b>${s.name}</b><small>${S.got[s.id] ? 'Уже умею' : S.step[s.id] ? `Шаг ${Math.min(S.step[s.id] + 1, s.steps.length)} из ${s.steps.length}` : s.time}</small></span></button>`;
const labs = () => app.querySelectorAll('[data-s]').forEach(b => b.addEventListener('click', () => go(b.dataset.s)));
const wants = () => app.querySelectorAll('[data-w]').forEach(b => b.addEventListener('click', () => { const t = b.dataset.w; if (S.want[t]) delete S.want[t]; else S.want[t] = 1; save(); b.setAttribute('aria-pressed', !!S.want[t]); b.textContent = S.want[t] ? 'В планах' : 'Хочу'; }));

function skill(s) {
  const k = S.step[s.id] || 0, got = S.got[s.id];
  app.innerHTML = `<div class="s bar flat" ${st(s)}><div class="wrap">${N.arrow}<b>${CATS[s.cat]}</b></div></div><section class="s hero sub" ${st(s)}><div class="wrap"><div><h1>${s.name}</h1><p>${s.promise}</p><p>Время: ${s.time}.<br>Понадобится: ${s.need}.</p><button class="btn" id="go">${got ? 'Повторить навык' : k ? 'Продолжить' : 'Начать'}</button></div>${art(s.id)}</div></section>
  <div class="wrap nar" style="padding-top:26px"><h2>Шаги</h2><ol class="steps">${s.steps.map(x => x.h).map((t, i) => `<li><button data-k="${i}" class="${got || i < k ? 'd' : ''}"><i></i>${t}${vTag(s.id + '/' + i)}</button></li>`).join('')}</ol>${got && s.extra ? '<h2>Показать другу</h2><div class="w" id="ex"></div>' : ''}</div>`;
  if ($('ex')) s.extra($('ex'));
  $('back').addEventListener('click', N.up);
  const ex = s.steps.findIndex(x => x.exam);
  $('go').addEventListener('click', () => { review = !!got; if (got) S.step[s.id] = ex; go(s.id + '-learn'); });
  app.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => { review = false; S.step[s.id] = +b.dataset.k; save(); go(s.id + '-learn'); }));
}

function learn(s) {
  const n = s.steps.length, k = Math.min(S.step[s.id] || 0, n), x = s.steps[k];
  app.innerHTML = `<div class="s bar" ${st(s)}><div class="wrap">${N.arrow}<div class="pr" role="img" aria-label="Шаг ${Math.min(k + 1, n)} из ${n}">${Array.from({ length: n }, (_, i) => `<i class="${i <= k ? 'd' : ''}"></i>`).join('')}</div><button id="huh"></button></div></div><section class="wrap nar les" id="les"></section>`;
  $('back').addEventListener('click', N.up);
  X.huhBtn(() => [s.id + '/' + k, `${s.name}, шаг ${k + 1} из ${n}: ${x?.h}`]);
  if (!x) return finale(s);
  const les = $('les');
  les.innerHTML = `<h2>${x.h}</h2><p>${x.p}</p><div class="w"></div><div class="foot">${k ? '<button class="lnk" id="prev">Назад</button>' : '<span></span>'}<span class="row"><button class="lnk" id="skip">Пропустить</button><button class="btn" id="next" disabled>Дальше</button></span></div>`;
  video(s.id + '/' + k, les);
  const move = d => { S.last = s.id; S.step[s.id] = k + d; save(); render(); };
  $('prev')?.addEventListener('click', () => move(-1)); $('skip').addEventListener('click', () => move(1));
  $('next').addEventListener('click', () => { if (review && x.exam) { review = false; return go('album'); } move(1); });
  x.w(les.querySelector('.w'), () => {
    if (x.exam && !$('next').dataset.ok) {
      S.pass[s.id] = 1; const had = S.got[s.id]; if (!had) award(s.id);
      if (had && review) { const r = S.rev[s.id], early = dueIn(s.id) > 0; if (!early) { r.n = Math.min(r.n + 1, GAP.length - 1); r.at = Date.now() + GAP[r.n] * DAY; } }
      save();
    }
    $('next').dataset.ok = 1; $('next').disabled = false; $('skip').hidden = true;
  });
}

// Экзамен сдан: этикетка сразу в альбоме, первое повторение завтра
const award = id => { S.got[id] = Date.now(); S.rev[id] = { n: 0, at: Date.now() + DAY }; };
// Экзамен сдан раньше, но этикетку не забрали (так было, когда последним шагом шло видео)
function settle() { const l = SKILLS.filter(s => S.pass[s.id] && !S.got[s.id]); l.forEach(s => award(s.id)); if (l.length) keep(); }

function finale(s) {
  const les = $('les'), exam = () => { S.step[s.id] = s.steps.findIndex(x => x.exam); save(); render(); };
  $('huh').hidden = true;
  if (!S.got[s.id]) {
    les.innerHTML = '<h2>Остался экзамен</h2><p>Сдай его, и этикетка попадёт в альбом.</p><div class="row"><button class="btn" id="fin">К экзамену</button></div>';
    return $('fin').addEventListener('click', exam);
  }
  les.innerHTML = `<div class="lab s card1" ${st(s)}><span>${art(s.id)}<b>${s.name}</b><small>Умею с ${new Date(S.got[s.id]).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })}</small></span></div>
  <h2>Теперь ты это умеешь</h2><p>Этикетка уже в альбоме. Приложение подскажет, когда повторить, чтобы навык не забылся.</p><div class="row"><button class="btn" id="fin">К альбому</button><button class="btn alt" id="more">Ещё навык</button></div>`;
  $('fin').addEventListener('click', () => go('album')); $('more').addEventListener('click', () => { shown = null; go('home'); });
}

function album() {
  const ALL = [...COURSES, ...SKILLS], got = ALL.filter(s => S.got[s.id]).sort((a, b) => S.got[b.id] - S.got[a.id]), w = Object.keys(S.want), ready = t => SKILLS.find(s => s.soon === t) || cBy({ 'Дворец памяти': 'memory', 'Играть в го': 'go' }[t]);
  const plan = w.filter(t => !S.got[ready(t)?.id]);
  const when = id => { const d = dueIn(id); return d <= 0 ? 'Пора повторить' : d === 1 ? 'Повторить завтра' : `Повторить через ${d} ${plural(d, 'день', 'дня', 'дней')}`; };
  app.innerHTML = `<div class="wrap" style="padding-top:26px"><h1 style="font-size:52px">Мой альбом</h1><p style="margin-top:10px">${got.length ? `Собрано ${got.length} из ${ALL.length}. Навыки забываются, поэтому приложение подскажет, когда повторить: через 1, 3, 7, 21 и 60 дней.` : 'За каждый освоенный навык сюда попадает этикетка. Начни с любой.'}</p>
  <div class="grid">${got.map(s => `<button class="lab s" ${st(s)} data-s="${s.id}"><span>${art(s.id)}<b>${s.name}</b><small>${when(s.id)}</small></span></button>`).join('')}${ALL.filter(s => !S.got[s.id] && (S.step[s.id] || s.units && cDone(s))).map(s => `<button class="lab off" data-s="${s.id}"><span>${art(s.id)}<b>${s.name}</b><small>${s.units ? `${cDone(s)} из ${lessons(s).length} уроков` : 'В процессе'}</small></span></button>`).join('')}</div>
  ${plan.length ? `<h2>В планах</h2><ul class="list">${plan.map(t => `<li><span>${t}</span>${ready(t) ? `<button data-s="${ready(t).id}">Уже готово, начать</button>` : `<button data-w="${t}" aria-pressed="true">В планах</button>`}</li>`).join('')}</ul>` : ''}<div id="huhs"></div></div>`;
  labs(); wants(); X.huhAlbum($('huhs'));
}

function render() {
  clean.forEach(f => f()); clean = []; const y = N.enter();
  const [id, l] = location.hash.slice(1).split('-'), s = by(id);
  const first = id === 'start' || !s && !['album', 'courses', 'search'].includes(id) && X.fresh();
  $('nav').hidden = !!l || first; if (first) X.start(); else if (id === 'album') album(); else if (id === 'search') X.search(); else if (id === 'courses') courses(); else if (s?.units) l ? lesson(s, l) : course(s); else if (s) l ? learn(s) : skill(s); else home();
  $('nav').querySelectorAll('a').forEach((a, i) => { if (i === (id === 'album' ? 3 : id === 'search' ? 2 : id === 'courses' || s?.units ? 1 : 0)) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  scrollTo(0, y);
}
settle(); addEventListener('hashchange', render); render();

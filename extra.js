// Короткий старт (подбор навыка), поиск по каталогу и отметки «Непонятно». Подключать до app.js
// Всё внутри X, чтобы имена не столкнулись с файлами курсов
const X = (() => {

/* ---------- короткий старт ---------- */
const TASTE = [['magic', 'Удивлять друзей фокусами'], ['draw', 'Рисовать и делать руками'], ['game', 'Игры и головоломки'], ['mind', 'Память и ум'], ['body', 'Ловкость и тело'], ['world', 'Открывать мир'], ['music', 'Музыка и голос'], ['lang', 'Языки'], ['home', 'Полезное для жизни']];
const TIMES = [['a', 'Минут 15–25', 'Освою что-то сразу'], ['b', 'От получаса', 'Готов посидеть подольше'], ['c', 'По 10 минут в день', 'Хочу идти к большому навыку']];
const HAVE = [['0', 'Только телефон', ''], ['1', 'Ещё бумага, ручка и мелочи из дома', 'Монеты, резинка, полотенце'], ['2', 'Найду или куплю, что нужно', 'Карты, кубик, мяч, инструменты']];
// время и что нужно: a до 25 минут, b до нескольких часов, c много дней; 0 телефон, 1 мелочи из дома, 2 особые вещи или условия
const FIT = Object.fromEntries(('number a0,matches a1,weekday b0,juggle c1,penrose a1,tictac a1,morse b0,predict a2,vanish c1,mathmind a1,riffle c2,band a1,words30 b0,names a0,multiply b0,cards c2,cipher b1,kanji b1,eye b2,vol a1,toon b1,graf b1,origami a1,rubik c2,mate b2,sudoku b0,four b0,pen c1,ball c2,whistle c0,yoyo c2,left c1,country b0,stars b2,sun a2,script b0,archi b0,' +
  'chess c0,go c0,poker c0,memory c0,korean c0,code c0,checkers c0,beatbox c0,count c0,nardy c0,mahjong c0,keys c0,notes c0,voice c0,viet c0,sign c0,morsepro c0,logic c0,fastread c0,photo c0,video c0,money c0,cyber c0,acting c0,speak c0,hstand c0,kana c1,aid c1,electro c1,draw c1,paper c1,nego c1,split c1').split(',').map(x => x.split(' ')));
const tasteOf = s => s.units ? { game: 'game', body: 'body', music: 'music', art: 'draw', lang: 'lang', head: 'mind', home: 'home', life: 'home' }[s.cat] : s.cat;
const fresh = () => !S.me && !['step', 'got', 'c', 'at', 'pass', 'want'].some(k => Object.keys(S[k] || {}).length);
// Все неосвоенные навыки, лучшие первыми. Порядок внутри равных меняется раз в день
function ranked() {
  const m = S.me, d = Math.floor(mid(Date.now()) / DAY), A = [...SKILLS, ...COURSES].filter(s => !S.got[s.id]);
  const score = s => { const [t, n] = FIT[s.id] || 'c2'; return (m.i.includes(tasteOf(s)) ? 8 : 0) + (+n <= +m.n ? 4 : 0) + (t === m.t ? 3 : m.t === 'b' && t === 'a' ? 1 : 0); };
  const g = {}; A.forEach(s => (g[score(s)] ||= []).push(s));
  return Object.keys(g).sort((a, b) => b - a).flatMap(k => { const x = g[k], r = d % x.length; return [...x.slice(r), ...x.slice(0, r)]; });
}
const picks = () => S.me?.i?.length ? ranked() : null;
let sq = 0, sa = { i: [], t: '', n: '' }, sk = 0;
function start() {
  const Qs = [['Что тебе интересно?', 'Можно выбрать несколько.'], ['Сколько времени готов уделить?', ''], ['Что есть под рукой?', '']];
  if (sq > 2) return today1();
  const o = [TASTE, TIMES, HAVE][sq], f = ['i', 't', 'n'][sq], on = k => sq ? sa[f] === k : sa.i.includes(k);
  app.innerHTML = `<div class="s bar" style="--g:var(--red);--i:#fff"><div class="wrap">${sq || S.me ? N.arrow : '<b class="logo">Умею</b>'}<div class="pr" role="img" aria-label="Вопрос ${sq + 1} из 3">${[0, 1, 2].map(i => `<i class="${i <= sq ? 'd' : ''}"></i>`).join('')}</div></div></div>
  <section class="wrap nar les">${sq ? '' : '<p>Три вопроса, и подберём навык на сегодня.</p>'}<h1 class="sth">${Qs[sq][0]}</h1>${Qs[sq][1] ? `<p class="mut">${Qs[sq][1]}</p>` : ''}
  <div class="ops one pick ${sq ? '' : 'duo'}">${o.map(([k, t, p]) => `<button data-o="${k}" aria-pressed="${on(k)}">${t}${p ? `<small>${p}</small>` : ''}</button>`).join('')}</div>
  <div class="foot" style="margin-top:22px"><button class="lnk" id="skip">Сразу в каталог</button>${sq ? '' : `<button class="btn" id="next" ${sa.i.length ? '' : 'disabled'}>Дальше</button>`}</div></section>`;
  const step = d => { sq += d; start(); scrollTo(0, 0); };
  $('back')?.addEventListener('click', () => sq ? step(-1) : N.up()); $('next')?.addEventListener('click', () => step(1));
  $('skip').addEventListener('click', () => { if (!S.me) { S.me = { i: [], t: '', n: '', at: Date.now() }; save(); } sq = 0; go('home'); });
  app.querySelectorAll('[data-o]').forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.o;
    if (!sq) { sa.i = sa.i.includes(k) ? sa.i.filter(x => x !== k) : [...sa.i, k]; b.setAttribute('aria-pressed', sa.i.includes(k)); $('next').disabled = !sa.i.length; return; }
    sa[f] = k; if (sq === 2) { S.me = { ...sa, at: Date.now() }; sk = 0; shown = null; save(); } step(1);
  }));
}
function today1() {
  const l = picks(); if (!l?.length) { sq = 0; return go('home'); }
  const s = l[sk % l.length], n = s.units && lessons(s).length;
  app.innerHTML = `<section class="s hero solo" ${st(s)}><div class="wrap"><div class="top"><span class="row">${N.arrow}<b>Навык на сегодня</b></span></div><div><h1>${s.name}</h1><p>${s.promise}</p><p>${n ? `Большой навык: ${n} ${plural(n, 'урок', 'урока', 'уроков')} по 5–10 минут. Сегодня только первый.` : `Время: ${s.time}.`}${s.need ? `<br>Понадобится: ${s.need}.` : ''}</p><div class="row"><button class="btn" id="go">Начать</button><button class="lnk" id="other">Другой навык</button></div><div class="row"><button class="lnk" id="redo">Изменить ответы</button><button class="lnk" id="all">Весь каталог</button></div></div>${art(s.id)}</div></section>`;
  $('go').addEventListener('click', () => { sq = 0; S.last = s.id; save(); go(s.id + (s.units ? '-0' : '-learn')); });
  $('other').addEventListener('click', () => { sk++; today1(); scrollTo(0, 0); });
  $('back').addEventListener('click', () => { sq = 2; start(); scrollTo(0, 0); });
  $('redo').addEventListener('click', () => { sq = 0; start(); scrollTo(0, 0); });
  $('all').addEventListener('click', () => { sq = 0; shown = s.id; go('home'); });
}

/* ---------- поиск ---------- */
const WORDS = {
  number: 'математика фокус дата', matches: 'ним монеты спор', weekday: 'календарь', juggle: 'жонглер мячики', penrose: 'иллюзия оптическая пенроуз', tictac: 'хо', predict: 'карточный фокус', vanish: 'монетка деньги', mathmind: 'ментализм телепатия', riffle: 'карточный покер врезка', band: 'резиночка', words30: 'мнемотехника запоминание', names: 'знакомство люди лица', multiply: 'математика умножение счет', cards: 'мнемотехника колода', cipher: 'код криптография шпион', kanji: 'японский кандзи каллиграфия', eye: 'портрет карандаш', vol: '3d 3д иллюзия', toon: 'мультик шарж комикс', graf: 'буквы леттеринг', origami: 'бумага', rubik: 'рубик', mate: 'шахматы', sudoku: 'цифры головоломка', four: 'четыре', pen: 'пенспиннинг карандаш', ball: 'баскетбол', whistle: 'свист', yoyo: 'йойо', left: 'левая рука левша', country: 'география путешествия geoguessr геогессер', stars: 'небо астрономия', sun: 'компас поход ориентирование', script: 'языки алфавит письменность', archi: 'здания город дома', morse: 'радио',
  chess: 'гроссмейстер мат', electro: 'розетка свет лампа провод электричество', aid: 'медицина спасение слр кровь', money: 'деньги бюджет инвестиции вклад кредит', cook: 'еда кухня рецепты суп', bike: 'велик колесо цепь', repair: 'дрель полка стена', plumb: 'кран унитаз труба засор', sew: 'одежда пуговица иголка', go: 'бадук', poker: 'карты вероятность', draw: 'рисунок карандаш', calli: 'леттеринг почерк', photo: 'фотки снимать камера', uke: 'гитара музыка аккорды', memory: 'мнемотехника запоминание', speak: 'речь сцена выступать', korean: 'корея хангыль', code: 'программист питон python код', jug: 'жонглер мячики', video: 'ролик capcut тикток рилс reels tiktok', keys: 'пианино фортепиано синтезатор музыка', beatbox: 'ритм рот', count: 'математика умножение', checkers: 'шашки', nardy: 'кости', mahjong: 'маджонг', speed: 'рубик', split: 'растяжка гибкость', hstand: 'гимнастика', defense: 'драка защита бой', notes: 'сольфеджио музыка', voice: 'пение вокал петь', knit: 'шарф пряжа спицы', paper: 'бумага', acting: 'театр актер кино', kana: 'япония японский хирагана катакана', viet: 'вьетнам', sign: 'глухие жестовый', morsepro: 'радио азбука', logic: 'критическое мышление ошибки', fastread: 'книги чтение', nego: 'торг зарплата спор', barista: 'кофе эспрессо латте', plants: 'цветы полив горшок', hike: 'лес палатка костер туризм', cyber: 'пароль мошенники взлом безопасность'
};
const plain = t => String(t ?? '').replace(/<[^>]*>/g, ' ').toLowerCase().replace(/ё/g, 'е');
const toks = t => plain(t).match(/[a-zа-я0-9]+/g) || [];
const stem = w => { if (w.length < 4) return w; const r = w.replace(/(ами|ями|ого|его|ому|ему|ыми|ими|ать|ять|ить|еть|ов|ев|ей|ой|ый|ий|ая|яя|ое|ее|ые|ие|ам|ям|ах|ях|ом|ем|ую|юю|а|я|о|е|у|ю|ы|и|ь|й)$/, ''); return r.length > 2 ? r : w.slice(0, 3); };
// одна опечатка в начале слова: замена, пропуск, лишняя буква или перестановка
const near = (a, w) => { let i = 0; while (i < a.length && a[i] === w[i]) i++; const p = x => w.startsWith(x); return i > 0 && (w.slice(i + 1).startsWith(a.slice(i + 1)) || w.slice(i + 1).startsWith(a.slice(i)) || p(a.slice(0, i) + a.slice(i + 1)) || p(a.slice(0, i) + (a[i + 1] || '') + a[i] + a.slice(i + 2))); };
let IDX = null, sText = '';
function find(q) {
  IDX ||= [...SKILLS, ...COURSES].map(s => ({ s, f: [[9, toks(s.name)], [6, toks(WORDS[s.id])], [4, toks((s.units ? CCATS : CATS)[s.cat])], [2, toks(s.promise + ' ' + (s.need || ''))]], in: s.units ? lessons(s).map((l, i) => ({ h: l.h, t: toks(l.h), i })) : [] }));
  const all = toks(q), use = all.filter(w => !/^(как|в|во|на|и|с|со|по|для|из|о|об|к|я|хочу|научиться|учиться|уметь|играть|играю)$/.test(w)), ws = (use.length ? use : all).map(stem); if (!ws.length) return null;
  const run = hit => { const a = [], b = []; for (const x of IDX) {
    const per = ws.map(w => Math.max(0, ...x.f.map(([p, t]) => t.some(v => hit(w, v)) ? p : 0)));
    if (per.every(Boolean)) a.push([per.reduce((m, v) => m + v), x.s]);
    for (const l of x.in) { const own = ws.filter(w => l.t.some(v => hit(w, v))).length; if (own && ws.every((w, i) => per[i] > 5 || l.t.some(v => hit(w, v)))) b.push([own, x.s, l]); }
  } return { a: a.sort((m, n) => n[0] - m[0]).map(x => x[1]), b: b.sort((m, n) => n[0] - m[0]) }; };
  const r = run((w, v) => w.length < 3 && ws.length + all.length > 2 ? v === w : v.startsWith(w)); if (r.a.length || r.b.length) return r;
  const f = run((w, v) => w.length > 3 && near(w, v)); f.fuzzy = 1; return f;
}
function search() {
  app.innerHTML = `<div class="wrap" style="padding-top:26px"><h1 style="font-size:52px">Поиск</h1><label class="vh" for="q">Чему хочешь научиться?</label><input id="q" type="search" enterkeyhint="search" autocomplete="off" placeholder="Например: карты, кофе, японский"><div id="res" aria-live="polite"></div></div>`;
  const q = $('q'), show = () => {
    sText = q.value; const r = find(sText), el = $('res');
    if (!r) { el.innerHTML = `<p class="mut">Ищет среди ${SKILLS.length} быстрых навыков, ${COURSES.length} курсов и всех уроков.</p><div class="row">${['фокусы', 'музыка', 'кофе', 'математика', 'бумага', 'велосипед'].map(x => `<button class="btn alt sm" data-q="${x}">${x}</button>`).join('')}</div><p style="margin-top:26px">Не знаешь, что искать? <button class="lnk ink" id="fit">Подобрать навык по интересам</button></p>`;
      el.querySelectorAll('[data-q]').forEach(b => b.addEventListener('click', () => { q.value = b.dataset.q; show(); })); $('fit').addEventListener('click', openFit); return; }
    const n = r.a.length, L = r.b.slice(0, 12);
    el.innerHTML = !n && !L.length ? '<p>Такого пока нет. Попробуй другое слово или <button class="lnk ink" id="fit">подбери навык по интересам</button>.</p>' :
      `${r.fuzzy ? '<p class="mut">Точного совпадения нет, вот похожее.</p>' : ''}${n ? `<div class="grid">${r.a.map(s => s.units ? cLabel(s) : label(s)).join('')}</div>` : ''}${L.length ? `<h2>Уроки в курсах</h2><ol class="steps">${L.map(([, s, l]) => `<li><button data-l="${s.id}-${l.i}"><span>${l.h}<small>${s.name}</small></span></button></li>`).join('')}</ol>${r.b.length > 12 ? `<p class="mut">И ещё ${r.b.length - 12}. Уточни запрос, чтобы увидеть их.</p>` : ''}` : ''}`;
    labs(); el.querySelectorAll('[data-l]').forEach(b => b.addEventListener('click', () => go(b.dataset.l))); $('fit')?.addEventListener('click', openFit);
  };
  q.value = sText; q.addEventListener('input', show); q.addEventListener('keydown', e => { if (e.key === 'Enter') q.blur(); }); show(); if (!sText) q.focus({ preventScroll: true });
}

/* ---------- «Непонятно» ---------- */
const HUH = ['Не понял объяснение', 'Не видно, как это делать руками', 'Слишком сложно', 'Ошибка или не работает'];
const APP_URL = TG_CONF.bot ? `https://t.me/${TG_CONF.bot}?startapp` : location.href.split('#')[0];
const huhs = () => Object.entries(S.huh || {}).filter(([, v]) => !v.x).sort((a, b) => b[1].t - a[1].t);
const huhText = l => `«Умею», ${l.length > 1 ? 'непонятные места' : 'непонятное место'}:\n` + l.map(([, v]) => `\n${v.h}\n${v.w || 'Непонятно'}${v.n ? `: ${v.n}` : ''}`).join('\n');
// Кнопки отправки. Отметки сами никуда не уходят: человек пересылает готовый текст
function sendRow(el, text) {
  el.innerHTML = `<pre class="outp want" id="huht"></pre><div class="row"><button class="btn" id="hcopy">Скопировать</button><a class="btn alt" target="_blank" rel="noopener" href="https://t.me/share/url?url=${encodeURIComponent(APP_URL)}&text=${encodeURIComponent(text)}">Telegram</a><a class="btn alt" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(text)}">WhatsApp</a></div>`;
  const pre = el.querySelector('pre'), b = el.querySelector('#hcopy'); pre.textContent = text;
  b.addEventListener('click', async () => { try { await navigator.clipboard.writeText(text); b.textContent = 'Скопировано'; } catch { getSelection().selectAllChildren(pre); b.textContent = 'Выделено, скопируй вручную'; } });
}
// info() возвращает [ключ, где это] для того, что сейчас на экране
function huhBtn(info) {
  const b = $('huh'), paint = () => { const v = S.huh?.[info()[0]]; b.textContent = v && !v.x ? 'Отмечено' : 'Непонятно'; };
  b.addEventListener('click', () => {
    const [k, h] = info(), old = S.huh?.[k], dr = (() => { try { return JSON.parse(localStorage.umeyuDraft || '{}'); } catch { return {}; } })(), was = dr.k === k ? dr : old && !old.x ? old : {};
    let w = was.w || ''; const d = document.createElement('dialog'); d.className = 'dlg'; d.setAttribute('aria-labelledby', 'dh');
    d.innerHTML = `<h2 id="dh">Что непонятно?</h2><p class="mut" id="dw"></p><div class="ops one">${HUH.map(x => `<button aria-pressed="${x === w}">${x}</button>`).join('')}</div><label for="dn">Можно добавить своими словами</label><textarea id="dn" rows="3" maxlength="400"></textarea><div class="foot"><button class="lnk" id="dx">Закрыть</button><button class="btn" id="dok">Отметить</button></div>`;
    document.body.append(d); d.querySelector('#dw').textContent = h; const n = d.querySelector('#dn'), ok = d.querySelector('#dok'); n.value = was.n || '';
    const can = () => { ok.disabled = !w && !n.value.trim(); }, keepD = () => { can(); try { localStorage.umeyuDraft = JSON.stringify({ k, w, n: n.value }); } catch { } }; can();
    d.querySelectorAll('.ops button').forEach((x, i, a) => x.addEventListener('click', () => { w = w === HUH[i] ? '' : HUH[i]; a.forEach((y, j) => y.setAttribute('aria-pressed', HUH[j] === w)); keepD(); }));
    n.addEventListener('input', keepD); d.querySelector('#dx').addEventListener('click', () => d.close());
    d.addEventListener('click', e => { if (e.target === d) d.close(); }); d.addEventListener('close', () => d.remove()); clean.push(() => d.remove());
    ok.addEventListener('click', () => {
      (S.huh ||= {})[k] = { t: Date.now(), w, n: n.value.trim(), h }; save(); try { delete localStorage.umeyuDraft; } catch { } paint();
      d.innerHTML = '<h2 id="dh">Отмечено</h2><p>Перешли это тому, кто дал тебе приложение: само оно не отправится. Отметка сохранена в альбоме, можно отправить все сразу позже.</p><div id="ds"></div><div class="foot"><span></span><button class="lnk" id="dx">Вернуться к уроку</button></div>';
      sendRow(d.querySelector('#ds'), huhText([[k, S.huh[k]]])); d.querySelector('#dx').addEventListener('click', () => d.close());
    });
    d.showModal();
  });
  paint(); return paint;
}
function huhAlbum(el) {
  const l = huhs(); if (!l.length) { el.innerHTML = ''; return; }
  el.innerHTML = `<h2>Непонятные места</h2><p class="mut" style="margin-top:8px">Перешли их тому, кто дал тебе приложение. Сами они не отправляются.</p><ul class="list one"></ul><div id="hs" style="margin-bottom:34px"></div>`;
  const ul = el.querySelector('ul'); l.forEach(([k, v]) => { const li = document.createElement('li'), s = document.createElement('span'), b = document.createElement('button'), m = document.createElement('small'); s.textContent = v.h; m.textContent = [v.w, v.n].filter(Boolean).join(': '); s.append(m); b.textContent = 'Убрать'; b.addEventListener('click', () => { S.huh[k] = { t: Date.now(), x: 1 }; save(); huhAlbum(el); }); li.append(s, b); ul.append(li); });
  sendRow($('hs'), huhText(l));
}
const openFit = () => { sq = 0; sa = { i: [...(S.me?.i || [])], t: S.me?.t || '', n: S.me?.n || '' }; go('start'); };
return { start, search, picks, fresh, huhBtn, huhAlbum, openFit, find, TASTE, TIMES, HAVE, FIT, WORDS, tasteOf };
})();

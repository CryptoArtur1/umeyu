// Тренажёры. Каждый получает (контейнер, done) и зовёт done(), когда задание выполнено
let clean = [];                       // что остановить при смене экрана
const later = (f, ms) => { const t = setTimeout(f, ms); clean.push(() => clearTimeout(t)); return t; };
const rnd = n => Math.floor(Math.random() * n);
const pick = a => a[rnd(a.length)];
const shuffle = a => { a = [...a]; for (let i = a.length; i > 1;) { const j = rnd(i--); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const dots = (k, n) => `<div class="dots" role="img" aria-label="${k} из ${n}">${Array.from({ length: n }, (_, i) => `<i class="${i < k ? 'd' : ''}"></i>`).join('')}</div>`;
const opts4 = (a, pool) => shuffle([a, ...shuffle(pool.filter(x => x !== a)).slice(0, 3)]);

function drill(el, o, done) {
  let ok = 0, last;
  const next = () => {
    let t; do t = o.gen(); while (t.q === last); last = t.q;
    el.innerHTML = dots(ok, o.need) + `<div class="q">${t.q}</div><div class="ops">${t.opts.map((x, i) => `<button data-i="${i}">${x}</button>`).join('')}</div><div class="msg" role="status">${o.row ? 'Нужно ' + o.need + ' верных подряд' : ''}</div>`;
    t.after?.(el);
    const bs = [...el.querySelectorAll('.ops button')], m = el.querySelector('.msg');
    bs.forEach((b, i) => b.addEventListener('click', () => {
      bs.forEach(x => x.disabled = true);
      bs[t.opts.indexOf(t.a)].classList.add('y');
      if (t.opts[i] === t.a) {
        ok++; el.querySelector('.dots').outerHTML = dots(ok, o.need);
        m.innerHTML = '<span class="y0">Верно</span>';
        const end = ok >= o.need, note = t.note ? `<p>${t.note}</p>` : '';
        if (end) { m.innerHTML = '<span class="y0">Готово, это задание выполнено</span>' + note; done(); }
        // С пояснением ждём нажатия, чтобы его успели прочитать
        else if (note) { m.innerHTML = `<span class="y0">Верно</span>${note}<button class="btn alt">Дальше</button>`; m.querySelector('button').addEventListener('click', next); }
        else later(next, 700);
      } else {
        b.classList.add('n'); if (o.row) ok = 0;
        m.innerHTML = `<p>${t.why}</p><button class="btn alt">Ещё раз</button>`;
        m.querySelector('button').addEventListener('click', next);
      }
    }));
  };
  next();
}

/* Числовые карты: на карте с ключом k стоят числа, в разложении которых есть k */
const KEYS = [1, 2, 4, 8, 16];
const cardNums = k => Array.from({ length: 31 }, (_, i) => i + 1).filter(n => n & k);
const cardHTML = (k, hi) => `<div class="nums">${cardNums(k).map((n, i) => `<b class="${hi && !i ? 'k' : ''}">${n}</b>`).join('')}</div>`;
function mindTrick(el, done) {
  let i = 0, sum = 0;
  const show = () => {
    if (i === 5) {
      el.innerHTML = sum ? `<div class="q">Твоё число<span class="big" style="font-size:120px">${sum}</span></div><button class="btn alt">Ещё раз</button>` : `<div class="q">Числа нет ни на одной карте. Загадай от 1 до 31.</div><button class="btn alt">Ещё раз</button>`;
      if (sum) done();
      el.querySelector('button').addEventListener('click', () => { i = sum = 0; show(); });
      return;
    }
    el.innerHTML = `<div class="q">Карта ${i + 1} из 5. Есть здесь твоё число?</div>${cardHTML(KEYS[i])}<div class="ops" style="margin-top:10px"><button>Есть</button><button>Нет</button></div>`;
    el.querySelectorAll('.ops button').forEach((b, j) => b.addEventListener('click', () => { if (!j) sum += KEYS[i]; i++; show(); }));
  };
  show();
}
function stageCards(el, done) {
  el.innerHTML = '<button class="btn">Открыть карты на весь экран</button>';
  el.firstChild.addEventListener('click', () => {
    let i = 0; const s = document.createElement('div'); s.className = 'stage'; document.body.append(s); clean.push(() => s.remove());
    const show = () => {
      s.innerHTML = `<div class="q" style="margin:0">Есть здесь твоё число?</div>${cardHTML(KEYS[i])}<div class="row"><button class="btn">Закрыть</button><button class="btn" style="flex:1">${i < 4 ? 'Следующая карта' : 'Готово'}</button></div>`;
      const [x, n] = s.querySelectorAll('button');
      x.addEventListener('click', () => s.remove());
      n.addEventListener('click', () => { if (++i > 4) { s.remove(); done(); } else show(); });
    };
    show();
  });
}
const mindQ = () => {
  const n = 1 + rnd(31), on = KEYS.filter(k => n & k), near = [...new Set(KEYS.map(k => n ^ k).filter(x => x > 0))];
  return { q: `Зритель сказал «есть» на картах<div class="minis" style="margin-top:8px">${KEYS.map(k => `<span class="${n & k ? '' : 'x'}"><span class="big">${k}</span><small>${n & k ? 'есть' : 'нет'}</small></span>`).join('')}</div>`, opts: opts4(n, near), a: n, why: `${on.join(' + ')} = ${n}` };
};

/* День недели */
const WD = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'];
const MG = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const NOW = new Date(), Y = NOW.getFullYear();
const leap = y => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
const keyDay = (m, y) => [leap(y) ? 4 : 3, leap(y) ? 29 : 28, 14, 4, 9, 6, 11, 8, 5, 10, 7, 12][m];
const wd = (y, m, d) => new Date(y, m, d).getDay();
const yearKey = y => wd(y, 3, 4);
const plusDays = n => `${n} ${n === 1 ? 'день' : n < 5 ? 'дня' : 'дней'}`;
const explain = (y, m, d) => {
  const k = keyDay(m, y), w = yearKey(y), diff = d - k, r = ((diff % 7) + 7) % 7;
  return `Ключ ${y} года: ${WD[w]}. ${k} ${MG[m]} тоже ${WD[w]}. ` + (r ? `До ${d} ${MG[m]} сдвиг ${diff > 0 ? '+' : '−'}${Math.abs(diff)}${Math.abs(diff) > 6 || diff < 0 ? `, без полных недель это +${r}` : ''}: ${WD[(w + r) % 7]}.` : `Разница ровно в недели, значит ${WD[w]}.`);
};
const yearWhy = y => { const c = y < 2000 ? 1900 : 2000, s = c === 1900 ? 3 : 2, n = y - c, q = Math.floor(n / 4), t = n + q; return `${n} + ${q} = ${t}. Остаток от деления на 7: ${t % 7}. ${WD[s]} + ${t % 7} = ${WD[(s + t) % 7]}.`; };
const rndDate = y => { const m = rnd(12); return [y, m, 1 + rnd(new Date(y, m + 1, 0).getDate())]; };
const week = WD.slice(1).concat(WD[0]);
const dateQ = yf => () => { const [y, m, d] = rndDate(yf()); return { q: `<span class="big">${d} ${MG[m]} ${y}</span>`, opts: week, a: WD[wd(y, m, d)], why: explain(y, m, d) }; };
function keyTable(el, done) {
  el.innerHTML = `<p><b>В ${Y} году все эти даты выпадают на один день: ${WD[yearKey(Y)]}.</b></p><div class="cal">${MG.map((g, m) => `<div><span class="big">${keyDay(m, Y)} ${g}</span>${WD[wd(Y, m, keyDay(m, Y))]}</div>`).join('')}</div>`; done();
}
function dateCheck(el) {
  const f = S.date || [9, 4, 2000];
  const sel = (id, a, v) => `<select id="${id}" aria-label="${{ cd: 'День', cm: 'Месяц', cy: 'Год' }[id]}">${a.map(([x, t]) => `<option value="${x}" ${x === v ? 'selected' : ''}>${t}</option>`).join('')}</select>`;
  el.innerHTML = `<p><b>Проверка для зрителя.</b> Он называет дату, ты отвечаешь, телефон подтверждает.</p><div class="row">${sel('cd', Array.from({ length: 31 }, (_, i) => [i + 1, i + 1]), f[0])}${sel('cm', MG.map((g, i) => [i, g]), f[1])}${sel('cy', Array.from({ length: 130 }, (_, i) => [2029 - i, 2029 - i]), f[2])}<button class="btn alt">Показать</button></div><div class="msg" role="status"></div>`;
  const g = () => ['cd', 'cm', 'cy'].map(i => +document.getElementById(i).value), m = el.querySelector('.msg');
  el.addEventListener('change', () => { S.date = g(); save(); m.textContent = ''; });
  el.querySelector('button').addEventListener('click', () => { const [d, mo, y] = g(); m.textContent = d > new Date(y, mo + 1, 0).getDate() ? 'Такой даты нет в календаре' : `${d} ${MG[mo]} ${y}: ${WD[wd(y, mo, d)]}`; });
}

/* Спички: берут 1–3, взявший последнюю выигрывает */
const M1 = '<svg viewBox="0 0 16 70" aria-hidden="true"><rect x="5" y="10" width="6" height="58" fill="#f6dfae"/><ellipse cx="8" cy="10" rx="6" ry="9" fill="#e2432e"/></svg>';
const heap = (n, gp) => { if (!gp) return `<div class="mt" role="img" aria-label="Спичек: ${n}">${M1.repeat(n)}</div>`; const r = n % 4; return `<div class="mt" role="img" aria-label="Спичек: ${n}">${M1.repeat(r)}${Array.from({ length: (n - r) / 4 }, () => `<span class="gp">${M1.repeat(4)}</span>`).join('')}</div>`; };
const word = n => n % 10 === 1 && n % 100 !== 11 ? 'спичка' : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? 'спички' : 'спичек';
const take = n => n === 1 ? '1 спичку' : `${n} спички`;
function nim(el, { start, choose, need }, done) {
  let wins = 0;
  const game = () => {
    let n = typeof start === 'function' ? start() : start, over = false;
    const draw = (msg, mine) => {
      el.innerHTML = (need ? dots(wins, need) : '') + `<div class="q">Осталось <b>${n}</b> ${word(n)}</div>${heap(n)}<div class="msg" role="status">${msg}</div><div class="ops"></div>`;
      const ops = el.querySelector('.ops');
      const add = (t, f, dis) => { const b = document.createElement('button'); b.textContent = t; b.disabled = !!dis; b.addEventListener('click', f); ops.append(b); };
      if (over) return add(need && wins >= need ? 'Сыграть просто так' : 'Новая партия', game);
      if (mine === null) { add('Я хожу первым ходом', () => draw('Твой ход', true)); add('Пусть начинает приложение', () => { draw('Приложение думает', false); later(app, 700); }); return; }
      [1, 2, 3].forEach(k => add('Взять ' + k, () => {
        n -= k;
        if (!n) { over = true; wins++; draw('<span class="y0">Последняя спичка твоя. Победа!</span>'); if (!need || wins >= need) done(); return; }
        draw(`Взято: ${k}. Ход приложения`, false); later(app, 700);
      }, !mine || k > n));
    };
    const app = () => {
      const k = n % 4 || 1 + rnd(Math.min(3, n)); n -= k;
      if (!n) { over = true; draw('<span class="n0">Последнюю спичку берёт приложение.</span> ' + (need ? 'Попробуй ещё раз.' : 'Сейчас узнаешь, почему так вышло.')); if (!need) done(); return; }
      draw(`Приложение берёт ${take(k)}. Твой ход`, true);
    };
    draw(choose ? 'Посчитай остаток и реши, кто начинает' : 'Твой ход', choose ? null : true);
  };
  game();
}

/* Крестики-нолики */
const LN = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
const win = b => LN.find(l => b[l[0]] && b[l[0]] === b[l[1]] && b[l[0]] === b[l[2]]);
const free = b => b.map((v, i) => v ? -1 : i).filter(i => i >= 0);
const oth = p => p === 'X' ? 'O' : 'X';
const memo = {};
function val(b, p) {              // оценка для ходящего p: быстрая победа лучше медленной
  const k = b.map(x => x || '-').join('') + p; if (k in memo) return memo[k];
  if (win(b)) return memo[k] = -10 + b.filter(Boolean).length / 10;
  const f = free(b); if (!f.length) return memo[k] = 0;
  return memo[k] = Math.max(...f.map(i => { const c = [...b]; c[i] = p; return -val(c, oth(p)); }));
}
const best = (b, p) => { const s = free(b).map(i => { const c = [...b]; c[i] = p; return [i, -val(c, oth(p))]; }), m = Math.max(...s.map(x => x[1])); return s.filter(x => x[1] === m).map(x => x[0]); };
const sign = v => v === 'X' ? '<svg viewBox="0 0 40 40"><path d="M10 10L30 30M30 10L10 30" stroke="#d8321f" stroke-width="7" stroke-linecap="round"/></svg>' : v === 'O' ? '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="11" fill="none" stroke="#fff" stroke-width="7"/></svg>' : '';
const board = (b, hit = []) => `<div class="tt">${b.map((v, i) => `<button data-i="${i}" class="${hit.includes(i) ? 'hit' : ''}" aria-label="Клетка ${i + 1}${v ? ', ' + (v === 'X' ? 'крестик' : 'нолик') : ''}">${sign(v)}</button>`).join('')}</div>`;
function puzzles(el, list, done) {
  let k = 0;
  const show = () => {
    const [X, O, me, q, why] = list[k], b = Array(9).fill(null); X.forEach(i => b[i] = 'X'); O.forEach(i => b[i] = 'O');
    const good = best(b, me);
    el.innerHTML = dots(k, list.length) + `<div class="q">${q}</div>${board(b)}<div class="msg" role="status">Ты играешь ${me === 'X' ? 'крестиками' : 'ноликами'}. Нажми на клетку</div>`;
    const m = el.querySelector('.msg');
    el.querySelectorAll('.tt button').forEach((c, i) => c.addEventListener('click', () => {
      if (b[i] || c.closest('.tt').dataset.end) return;
      if (!good.includes(i)) { m.innerHTML = '<span class="n0">Этот ход слабее. Подумай ещё.</span>'; return; }
      c.innerHTML = sign(me); c.classList.add('hit'); c.closest('.tt').dataset.end = 1; k++;
      el.querySelector('.dots').outerHTML = dots(k, list.length);
      m.innerHTML = `<p class="y0">${why}</p>`;
      if (k === list.length) return done();
      const n = document.createElement('button'); n.className = 'btn alt'; n.textContent = 'Следующая позиция'; n.addEventListener('click', show); m.append(n);
    }));
  };
  show();
}
function tttMatch(el, need, done) {
  let ok = 0, g = 0;
  const game = () => {
    const b = Array(9).fill(null), me = g++ % 2 ? 'X' : 'O', ai = oth(me); let over = false;
    const draw = (m, hit) => {
      el.innerHTML = dots(Math.min(ok, need), need) + board(b, hit) + `<div class="msg" role="status">${m}</div>`;
      if (over) { const n = document.createElement('button'); n.className = 'btn alt'; n.textContent = 'Следующая партия'; n.addEventListener('click', game); el.append(n); }
      else el.querySelectorAll('.tt button').forEach((c, i) => c.addEventListener('click', () => { if (b[i] || turn !== me) return; b[i] = me; step(); }));
    };
    let turn = 'X';
    const step = () => {
      const w = win(b);
      if (w || !free(b).length) {
        over = true; const lost = w && b[w[0]] === ai; ok = lost ? 0 : ok + 1;
        draw(lost ? '<span class="n0">Поражение. Счёт партий начинается заново.</span>' : `<span class="y0">${w ? 'Победа!' : 'Ничья: тебя не обыграть.'}</span>`, w || []);
        if (ok >= need) done(); return;
      }
      turn = oth(turn); draw(turn === me ? 'Твой ход' : 'Ход приложения'); if (turn === ai) later(ai1, 550);
    };
    const ai1 = () => { b[free(b).length === 9 ? pick([0, 2, 4, 6, 8]) : pick(best(b, ai))] = ai; step(); };
    draw(me === 'X' ? 'Ты начинаешь, играешь крестиками' : 'Начинает приложение, ты играешь ноликами'); if (ai === 'X') later(ai1, 700);
  };
  game();
}

/* Жонглирование: бросок на каждый счёт, мяч летит 1,7 счёта и 1,3 лежит в руке */
function jugglePos(k, t) {
  const c = t - k, n = Math.floor(c / 3), u = c - n * 3, s = ((k + n * 3) % 2 + 2) % 2 ? 1 : -1;
  if (u < 1.7) { const f = u / 1.7; return [200 + s * (48 + (-108 - 48) * f), 270 - 880 * .26 * 4 * f * (1 - f)]; }
  const f = (u - 1.7) / 1.3; return [200 - s * (108 - 60 * f), 270 + 34 * Math.sin(Math.PI * f)];
}
function handPos(h, t) {
  const u = ((t - h) % 2 + 2) % 2, s = h ? 1 : -1;
  if (u < .7) return [200 + s * (48 + 60 * u / .7), 270 - 8 * Math.sin(Math.PI * u / .7)];
  const f = (u - .7) / 1.3; return [200 + s * (108 - 60 * f), 270 + 34 * Math.sin(Math.PI * f)];
}
function juggle(el, balls) {
  const C = ['#fff', '#d8321f', '#ffd23f'];
  el.innerHTML = `<svg class="jg" viewBox="0 0 400 350" role="img" aria-label="Схема броска, мячей: ${balls}"><g class="h">${[0, 1].map(() => '<path d="M-28 6Q0 34 28 6L22 26Q0 44-22 26Z" fill="#17191f"/>').join('')}</g>${C.slice(0, balls).map(c => `<circle r="17" fill="${c}"/>`).join('')}</svg><div class="row" style="margin-top:10px"><button class="btn alt" id="jp"></button><button class="btn alt" id="js" aria-pressed="true">Медленно</button></div>`;
  const bs = el.querySelectorAll('circle'), hs = el.querySelectorAll('.h path'), jp = el.querySelector('#jp'), js = el.querySelector('#js');
  let on = !matchMedia('(prefers-reduced-motion:reduce)').matches, sp = 1.4, t = 2.6, p = 0, id;
  const put = () => { bs.forEach((b, k) => b.setAttribute('transform', `translate(${jugglePos(k, t)})`)); hs.forEach((h, k) => h.setAttribute('transform', `translate(${handPos(k, t)})`)); };
  const fr = now => { if (p) t += Math.min(.05, (now - p) / 1000) * sp; p = now; put(); if (on) id = requestAnimationFrame(fr); };
  const lab = () => jp.textContent = on ? 'Пауза' : 'Запустить';
  jp.addEventListener('click', () => { on = !on; p = 0; lab(); if (on) id = requestAnimationFrame(fr); else cancelAnimationFrame(id); });
  js.addEventListener('click', () => { const slow = sp > 2; sp = slow ? 1.4 : 3; js.textContent = slow ? 'Медленно' : 'В темпе'; });
  lab(); put(); if (on) id = requestAnimationFrame(fr); clean.push(() => { on = false; cancelAnimationFrame(id); });
}
function reps(el, need, label, done) {
  let n = 0;
  const draw = () => {
    el.innerHTML = `<div class="q">${label}<span class="big">${n} из ${need}</span></div><div class="row"><button class="btn">Получилось, +1</button><button class="btn alt" ${n ? '' : 'disabled'}>Отменить</button></div>`;
    const [a, b] = el.querySelectorAll('button');
    a.addEventListener('click', () => { n++; draw(); if (n >= need) done(); }); b.addEventListener('click', () => { n--; draw(); });
  };
  draw();
}

/* Морзе */
const MZ = { А: '.-', Б: '-...', В: '.--', Г: '--.', Д: '-..', Е: '.', Ж: '...-', З: '--..', И: '..', Й: '.---', К: '-.-', Л: '.-..', М: '--', Н: '-.', О: '---', П: '.--.', Р: '.-.', С: '...', Т: '-', У: '..-', Ф: '..-.', Х: '....', Ц: '-.-.', Ч: '---.', Ш: '----', Щ: '--.-', Ъ: '--.--', Ы: '-.--', Ь: '-..-', Э: '..-..', Ю: '..--', Я: '.-.-' };
const mz = s => `<span class="ms">${s.replace(/\./g, '•').replace(/-/g, '—')}</span>`;
let ac;
const tone = () => { try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = 620; g.gain.value = .12; o.connect(g).connect(ac.destination); o.start(); return () => { try { o.stop(); } catch { } }; } catch { return () => { }; } };
function play(code, lamp) {
  let t = 0; code.split('').forEach(c => { const d = c === '-' ? 420 : 140; later(() => { const s = tone(); lamp?.classList.add('on'); clean.push(s); later(() => { s(); lamp?.classList.remove('on'); }, d); }, t); t += d + 140; });
}
// Ключ: короткое касание — точка, долгое — тире. Пауза завершает букву
function morseKey(el, wordFn, need, hint, done) {
  let k = 0;
  const show = () => {
    const w = wordFn(k); let i = 0, cur = '', t0 = 0, stop, tm, end = false;
    el.innerHTML = (need > 1 ? dots(k, need) : '') + `<div class="q">Передай<span class="big">${w.split('').map(c => `<span>${c}</span>`).join('')}</span></div><div class="msg" role="status"></div><button class="key" type="button">Нажимай: коротко точка, долго тире</button>`;
    const m = el.querySelector('.msg'), key = el.querySelector('.key'), L = el.querySelectorAll('.q .big span');
    const st = x => { L.forEach((s, j) => s.style.opacity = j < i ? 1 : j === i ? 1 : .35); L.forEach((s, j) => s.style.textDecoration = j === i ? 'underline' : 'none'); m.innerHTML = x ?? (hint && w[i] ? `${w[i]} это ${mz(MZ[w[i]])}` : 'Подчёркнутая буква на очереди'); };
    const down = e => { if (e.type === 'keydown' && (e.repeat || ![' ', 'Enter'].includes(e.key))) return; e.preventDefault(); if (end || t0) return; clearTimeout(tm); t0 = performance.now(); key.classList.add('on'); stop = tone(); };
    const up = e => {
      if (e.type === 'keyup') e.preventDefault(); if (!t0) return; stop(); key.classList.remove('on'); cur += performance.now() - t0 < 230 ? '.' : '-'; t0 = 0; m.innerHTML = mz(cur);
      tm = later(() => {
        if (cur === MZ[w[i]]) { i++; cur = ''; if (i === w.length) { end = true; k++; st(''); m.innerHTML = '<span class="y0">Передано без ошибок</span>'; if (need > 1) el.querySelector('.dots').outerHTML = dots(k, need); if (k >= need) done(); else later(show, 1100); return; } st(); }
        else { const got = Object.keys(MZ).find(x => MZ[x] === cur); const c = cur; cur = ''; st(`<span class="n0">Вышло ${mz(c)}${got ? ', это ' + got : ''}. ${hint ? `Нужна ${w[i]}: ${mz(MZ[w[i]])}` : 'Ещё раз: ' + w[i]}</span>`); }
      }, 750);
    };
    key.addEventListener('pointerdown', down); key.addEventListener('keydown', down); key.addEventListener('contextmenu', e => e.preventDefault());
    for (const x of ['pointerup', 'pointercancel', 'pointerleave', 'keyup']) key.addEventListener(x, up);
    clean.push(() => stop?.()); st();
  };
  show();
}
const mTable = s => `<div class="tab">${s.map(([l, w]) => `<div><span class="big">${l}</span> ${mz(MZ[l])}<small>${w}</small></div>`).join('')}</div>`;
const morseQ = set => () => { const l = pick(set); return { q: `<button class="key" type="button" style="height:92px">Послушать ещё раз</button><span class="big" style="margin-top:12px">${mz(MZ[l])}</span>`, opts: opts4(l, set), a: l, why: `${mz(MZ[l])} это ${l}`, after: el => { const b = el.querySelector('.key'), go = () => play(MZ[l], b); b.addEventListener('click', go); go(); } }; };
function nameKey(el, done) {
  el.innerHTML = `<label for="nm"><b>Твоё имя русскими буквами</b></label><div class="row" style="margin:8px 0"><input type="text" id="nm" maxlength="12" autocomplete="off" style="flex:1"><button class="btn alt">Готово</button></div><div class="k"></div>`;
  const f = el.querySelector('input'), k = el.querySelector('.k'); f.value = S.name || '';
  f.addEventListener('input', () => { S.name = f.value; save(); });
  const go = () => { const w = [...f.value.toUpperCase().replace(/Ё/g, 'Е')].filter(c => MZ[c]).join(''); if (!w) { k.innerHTML = '<div class="msg">Нужна хотя бы одна русская буква</div>'; return; } morseKey(k, () => w, 1, true, done); };
  el.querySelector('button').addEventListener('click', go); if (S.name) go();
}

/* Рисование по направляющим: проверяем, что линии обведены и нет лишней мазни */
function trace(el, { base = [], todo, marks }, done) {
  const line = (l, a) => `<line x1="${l[0][0]}" y1="${l[0][1]}" x2="${l[1][0]}" y2="${l[1][1]}" ${a}/>`;
  const ends = marks ? [...new Map(todo.flat().map(p => [p.map(Math.round).join(), p])).values()] : [];
  el.innerHTML = `<svg class="pad" viewBox="0 0 400 400">${base.map(l => line(l, 'stroke="#17191f" stroke-width="4" stroke-linecap="round"')).join('')}${marks ? ends.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="#1f5fbf"/>`).join('') : todo.map(l => line(l, 'stroke="#9cc0f5" stroke-width="11" stroke-linecap="round"')).join('')}<g fill="none" stroke="#17191f" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"></g></svg><div class="row" style="justify-content:space-between"><div class="msg" role="status">${marks ? 'Соедини точки по памяти' : 'Веди пальцем по голубым линиям'}</div><div class="row"><button class="btn alt">Стереть линию</button></div></div>`;
  const svg = el.querySelector('svg'), g = svg.querySelector('g'), m = el.querySelector('.msg'); let str = [], cur;
  const smp = todo.flatMap(l => { const n = Math.ceil(Math.hypot(l[1][0] - l[0][0], l[1][1] - l[0][1]) / 6); return Array.from({ length: n + 1 }, (_, i) => [l[0][0] + (l[1][0] - l[0][0]) * i / n, l[0][1] + (l[1][1] - l[0][1]) * i / n]); });
  const R = marks ? 15 : 13, near = (p, a) => a.some(q => Math.hypot(p[0] - q[0], p[1] - q[1]) < R);
  const at = e => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 400, (e.clientY - r.top) / r.height * 400]; };
  const draw = () => g.innerHTML = str.map(s => `<polyline points="${pts(s)}"/>`).join('');
  const check = () => {
    const all = str.flat(); if (!all.length) { m.textContent = 'Чисто, начинай'; return; }
    const cov = smp.filter(p => near(p, all)).length / smp.length, pre = all.filter(p => near(p, smp)).length / all.length;
    if (cov > .88 && pre > .75) { m.innerHTML = '<span class="y0">Линии на месте</span>'; done(); }
    else m.textContent = pre < .75 ? 'Много лишних линий. Сотри неточные' : `Готово ${Math.round(cov * 100)}%`;
  };
  const add = p => { const q = cur.at(-1), n = q ? Math.ceil(Math.hypot(p[0] - q[0], p[1] - q[1]) / 6) : 1; for (let i = 1; i <= n; i++) cur.push(q ? [q[0] + (p[0] - q[0]) * i / n, q[1] + (p[1] - q[1]) * i / n] : p); };
  svg.addEventListener('pointerdown', e => { e.preventDefault(); try { svg.setPointerCapture(e.pointerId); } catch { } cur = []; str.push(cur); add(at(e)); draw(); });
  svg.addEventListener('pointermove', e => { if (cur) { add(at(e)); draw(); } });
  for (const x of ['pointerup', 'pointercancel']) svg.addEventListener(x, () => { if (cur) { cur = null; check(); } });
  el.querySelector('button').addEventListener('click', () => { str.pop(); draw(); check(); });
}
function shade(el, done) {
  const T = ['#fff', '#8fb4ea', '#12346e'], v = [0, 0, 0];
  el.innerHTML = `<svg class="pad" viewBox="0 0 400 400">${TRI.piece.map(p => `<polygon points="${pts(p)}" fill="#fff" stroke="#17191f" stroke-width="4" stroke-linejoin="round" style="cursor:pointer"/>`).join('')}</svg><div class="msg" role="status">Нажимай на детали, чтобы сменить тон. Нужны три разных</div>`;
  el.querySelectorAll('polygon').forEach((p, i) => p.addEventListener('click', () => { v[i] = (v[i] + 1) % 3; p.setAttribute('fill', T[v[i]]); if (new Set(v).size === 3) { el.querySelector('.msg').innerHTML = '<span class="y0">Объём появился</span>'; done(); } }));
}

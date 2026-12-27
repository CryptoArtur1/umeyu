// Обучающие видео. Ролики рисует prototype-tests/video-tools, подписи уже внутри кадра.
// Цифра 2 в имени: новая версия ролика, чтобы телефон не показал старую из памяти
// VT[имя] = [длина в секундах, есть ли звук, с каких секунд начинаются шаги]
const VT = {
  cat: [19.3, 0, [0,1.6,5,8.4,13.3,16.7]],
  heart: [24.2, 0, [0,1.6,5,8.4,11.8,15.2,21.6]],
  dog: [15.9, 0, [0,1.6,5,9.9,13.3]],
  mark: [17.8, 0, [0,1.6,5,8.4,11.8,15.2]],
  cup: [19.3, 0, [0,1.6,5,8.4,11.8,16.7]],
  hat: [17.4, 0, [0,1.6,5,9.9,14.8]],
  plane: [20.8, 0, [0,1.6,6.5,11.4,14.8,18.2]],
  square: [25, 0, [0,1.5,5,8.5,10.3,13.3,16.3,20.6,22.8]],
  bird: [25, 0, [0,1.8,5.6,7.6,10,12.6,15.2,17,21.8]],
  crane: [26, 0, [0,1.8,5.2,9.4,12.6,15.6,18,21.4]],
  knit2: [35, 0, [0,5,11,17.4,23.6,29]],
  purl2: [35, 0, [0,5,11,17.4,23.6,29]],
  bindoff2: [31, 0, [0,4.6,10.6,15.4,21,26.6]],
  caston2: [38, 0, [0,5.4,12,19.4,26,32.4]],
  running: [15, 0, [0,0.9,2.6,4.3,6,12.8]],
  backst: [25.5, 0, [0,0.9,2.7,4.5,6.3,9,22.6]],
  button: [25, 0, [0,2.6,4.8,8,12.6,15,17.6,21.4]],
  hem: [20, 0, [0,2.4,4.4,6,8.6,11.2,16.4]],
  coin: [27, 0, [0,2.6,4.4,6.6,9.2,11.8,14.6,17.6,20.4]],
  band: [23, 0, [0,2.4,5.4,8.6,11.8,14.4,16.4,19.4]],
  pen: [21, 0, [0,3,5.8,7.6,10.6,13.6,17]],
  yosleep: [12.5, 0, [0,2.4,4,7.6,9.6]],
  yofront: [12.5, 0, [0,2.4,3.4,5.4,6.6,8.4]],
  yodog: [14.5, 0, [0,3.4,5,10.6,11.8]],
  strum: [23.8, 1, [0,6.4,13.12,19.84]]
};
// Где показывать: быстрый навык «id/шаг», курс «id:урок:задание». Номера уроков не сдвигать
const VID = {
  'origami/1': 'cat', 'origami/2': 'heart', 'vanish/2': 'coin', 'band/1': 'band', 'pen/2': 'pen', 'yoyo/1': 'yosleep', 'yoyo/2': 'yofront', 'yoyo/3': 'yodog',
  'knit:1:0': 'caston2', 'knit:2:0': 'knit2', 'knit:3:0': 'purl2', 'knit:9:0': 'bindoff2',
  'sew:1:0': 'running', 'sew:1:1': 'backst', 'sew:2:0': 'button', 'sew:5:0': 'hem',
  'paper:1:0': 'dog', 'paper:2:0': 'mark', 'paper:3:0': 'cup', 'paper:4:0': 'hat', 'paper:5:0': 'plane', 'paper:6:0': 'square', 'paper:7:0': 'bird', 'paper:8:0': 'crane',
  'uke:6:0': 'strum'
};
const VB0 = {};      // уже скачанные ролики
const vTag = (...k) => k.some(x => Object.keys(VID).some(v => v === x || v.startsWith(x + ':'))) ? '<small class="vt">видео</small>' : '';
function video(key, root) {
  const id = VID[key]; if (!id) return;
  const [, sound, T] = VT[id], f = document.createElement('figure'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches; f.className = 'vid';
  f.innerHTML = `<video muted loop playsinline preload="auto" aria-label="Видео к шагу, подписи в кадре"></video><div class="vb"><button data-v="p">Смотреть</button><button data-v="s" aria-pressed="false">Медленнее</button><button data-v="-1">Шаг назад</button><button data-v="1">Шаг вперёд</button><button data-v="r" aria-pressed="false">Повторять шаг</button>${sound ? '<button data-v="m" aria-pressed="false">Звук</button>' : ''}</div><p class="mut" role="status">Загружаю видео…</p>`;
  const h = root.querySelector('h2'), v = f.querySelector('video'), msg = f.querySelector('p'); h ? h.after(f) : root.prepend(f); v.muted = true;
  const flip = () => v.paused ? v.play().catch(() => { }) : v.pause(), pb = f.querySelector('[data-v=p]'); v.addEventListener('click', flip);
  v.addEventListener('play', () => { pb.textContent = 'Пауза'; }); v.addEventListener('pause', () => { pb.textContent = 'Смотреть'; });
  let hold = -1; const now = () => Math.max(0, T.findLastIndex(x => x <= v.currentTime + .05)), end = i => T[i + 1] ?? v.duration;
  f.querySelectorAll('[data-v]').forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.v, on = b.getAttribute('aria-pressed') !== 'true';
    if (k === 'p') flip();
    else if (k === 'm') { v.muted = !on; b.setAttribute('aria-pressed', on); if (on) v.play().catch(() => { }); }
    else if (k === 's') { v.playbackRate = v.defaultPlaybackRate = on ? .5 : 1; b.setAttribute('aria-pressed', on); }
    else if (k === 'r') { hold = on ? now() : -1; b.setAttribute('aria-pressed', on); if (on) v.play().catch(() => { }); }
    else { const i = Math.max(0, Math.min(T.length - 1, now() + +k)); v.currentTime = T[i] + .06; if (hold >= 0) hold = i; }
  }));
  const tick = setInterval(() => { if (hold >= 0 && !v.seeking && (v.currentTime >= end(hold) - .12 || v.currentTime < T[hold] - .3)) { v.currentTime = T[hold] + .06; if (v.paused) v.play().catch(() => { }); } }, 60);
  v.addEventListener('seeking', () => { if (hold >= 0 && v.currentTime > end(hold) + .2) hold = now(); });
  clean.push(() => { clearInterval(tick); v.pause(); });
  const start = u => { v.src = u; v.addEventListener('loadeddata', () => { msg.hidden = true; if (!calm) v.play().catch(() => { }); }, { once: true }); v.addEventListener('error', () => { msg.hidden = false; msg.textContent = 'Видео не загрузилось. Проверь интернет и открой шаг ещё раз.'; }, { once: true }); };
  // Через blob: Safari на iPhone не играет ролик, если сервер не отдаёт его кусками
  if (VB0[id]) return start(VB0[id]);
  fetch(`videos/${id}.mp4`).then(r => { if (!r.ok) throw 0; return r.blob(); }).then(b => start(VB0[id] = URL.createObjectURL(new Blob([b], { type: 'video/mp4' })))).catch(() => start(`videos/${id}.mp4`));
}

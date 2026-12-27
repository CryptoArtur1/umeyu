// Прогресс между устройствами: личная запись в базе страницы, если человек вошёл в аккаунт.
// Без входа (или вне claude.ai) всё работает на localStorage.
const mergeS = (a, b) => {                 // a — это устройство, b — сохранённое в базе
  const o = { ...b, ...a }, max = (x = {}, y = {}) => { const r = { ...x }; for (const k in y) r[k] = Math.max(+r[k] || 0, +y[k] || 0); return r; };
  for (const k of ['step', 'pass', 'got', 'c', 'days', 'at']) o[k] = max(a[k], b[k]);
  o.rev = { ...a.rev }; for (const k in b.rev || {}) if (!o.rev[k] || b.rev[k].at > o.rev[k].at) o.rev[k] = b.rev[k];
  o.huh = { ...a.huh }; for (const k in b.huh || {}) if (!o.huh[k] || b.huh[k].t > o.huh[k].t) o.huh[k] = b.huh[k];
  if (a.me || b.me) o.me = (b.me?.at || 0) > (a.me?.at || 0) ? b.me : a.me;
  const nw = (b.t || 0) > (a.t || 0) ? b : a; o.want = { ...nw.want }; o.miss = { ...nw.miss }; if (nw.last) o.last = nw.last; o.t = Math.max(a.t || 0, b.t || 0);
  return o;
};
let push = () => { };
(async () => {
  try {
    const cl = window.claude; if (!cl?.use) return; const [db, user] = await Promise.all([cl.use('db'), cl.use('user')]); if (!db || !user) return;
    const id = await user.id(); if (!id) return; const doc = db.doc('data/users/' + id + '/progress'), snap = await doc.get(); if (snap.metadata?.fromCache) return;
    if (snap.exists) { const before = JSON.stringify(S); Object.assign(S, mergeS(S, JSON.parse(JSON.stringify(snap.data())))); keep(); settle(); if (JSON.stringify(S) !== before && !location.hash.includes('-')) render(); }
    let busy = false, again = false, tm; const send = async () => { if (busy) { again = true; return; } busy = true; try { await doc.set(JSON.parse(JSON.stringify(S))); } catch { } busy = false; if (again) { again = false; push(); } };
    push = () => { clearTimeout(tm); tm = setTimeout(send, 1500); }; push();
  } catch { }
})();

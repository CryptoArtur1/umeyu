// Мини-апп Telegram, часть 1: выполняется до app.js (адрес, аккаунт, скрытые курсы)
const TG = window.Telegram?.WebApp?.initData ? window.Telegram.WebApp : null;
const tgHas = v => !!TG?.isVersionAtLeast(v);
(() => {
  // Не const COURSES = ..., а правка на месте: на массив ссылаются остальные файлы
  for (let i = COURSES.length; i--;) if (TG_CONF.hide.includes(COURSES[i].id)) COURSES.splice(i, 1);
  // Telegram передаёт свои данные в адресе после #, а там у приложения имя экрана. SDK их уже прочитал
  if (/tgWebApp/.test(location.hash)) {
    const p = TG?.initDataUnsafe?.start_param || '', ok = [...SKILLS, ...COURSES].some(x => x.id === p);
    history.replaceState(null, '', location.pathname + location.search + (ok ? '#' + p : ''));
  }
  // Прогресс на устройстве свой у каждого аккаунта Telegram
  try {
    const id = String(TG?.initDataUnsafe?.user?.id || ''), was = localStorage.umeyuUser || '';
    if (id && was !== id) {
      if (was) for (const k of ['umeyu', 'umeyuDraft']) {
        if (localStorage[k]) localStorage[k + '_' + was] = localStorage[k];
        const v = localStorage[k + '_' + id]; if (v) localStorage[k] = v; else delete localStorage[k];
      }
      localStorage.umeyuUser = id;
    }
  } catch { }
})();

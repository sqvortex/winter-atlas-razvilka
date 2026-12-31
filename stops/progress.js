// Состояние карты. Прогресс не даёт доступа к главам.
(() => {
  const key = 'liza.progress';
  const stops = [0,1,2,3,4,5,6,7,9,10,11]; // август без карточки, 12 — небо
  const actions = ['sent','ember','letter','applause','window','b1','b2','reply','booking','call','finaleCards',
    'mc1','mc2','mc3','mc4','house1','house3','house4','house5'];
  const photos = ['jan/stop','apr/zakat','apr/ikarus','aug/flowers','aug/note',
    'jun/mc1','jun/mc2','jun/mc3','jun/mc4','jun/house1','jun/house2','jun/house3','jun/house4','jun/house5'];
  const validList = (list, allowed) => Array.isArray(list) && list.length <= allowed.length &&
    list.every(v => allowed.includes(v)) && new Set(list).size === list.length;
  function read() {
    try {
      const raw = localStorage.getItem(key);
      if (!raw || raw.length > 2048) return;
      const p = JSON.parse(raw);
      if (p?.version === 1 && p.intro === true && (stops.includes(p.last) || p.last === 12) &&
          validList(p.completed, stops) && validList(p.actions, actions) && validList(p.photos, photos)) {
        return { version:1, intro:true, last:p.last, completed:p.completed, actions:p.actions, photos:p.photos };
      }
    } catch { /* Хранилище недоступно или запись повреждена. */ }
  }
  const saved = read();
  const state = saved || { version:1, intro:false, last:0, completed:[], actions:[], photos:[] };
  function save() {
    if (!state.intro) return;
    try { localStorage.setItem(key, JSON.stringify(state)); } catch { /* остаёмся в памяти */ }
  }
  function add(list, value, allowed) {
    if (!allowed.includes(value) || list.includes(value)) return;
    list.push(value);
    save();
  }
  window.AtlasProgress = {
    resume: Boolean(saved) && !/[?&]intro(=|&|$)/.test(location.search),
    get last() { return state.last; },
    get completed() { return state.completed.slice(); },
    intro() { state.intro = true; save(); },
    arrive(i) {
      if (state.last === i || !(stops.includes(i) || i === 12)) return;
      state.last = i;
      save();
    },
    complete() { add(state.completed, state.last, stops); },
    has(id) { return state.actions.includes(id); },
    earn(id) { add(state.actions, id, actions); },
    view(src) {
      const id = src.split('media/').pop().replace(/\.jpg$/, '');
      add(state.photos, id, photos);
    },
    reset() {
      for (const k of [key,'liza.unlocked','liza.fork','liza.intro','liza.music']) {
        try { localStorage.removeItem(k); } catch { /* проверим результат ниже */ }
      }
      return !read();
    }
  };
})();

/* Глава «Развилка»: скрытое продолжение после новогоднего финала.
   Открывается только по второму слову, в коде лежит только его хэш. Сама по дате не открывается.
   Финал зовёт window.FORK.attach(foot, letter): когда новогоднее письмо закрыто, внизу появляются
   строка-намёк и зашитое поле.
   Анимации: anime.js v4. Карта — из map-data.js, геометрия пути — как в app.js. */
(() => {
  'use strict';
  const { animate, utils } = anime;
  const stagger = anime.stagger || utils.stagger;
  const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg';
  const M = window.MAP;
  let unlocked = false; // только до перезагрузки страницы
  const HASH = 4687159810566382;

  // ---------- утилиты ----------
  let fast = false;
  const D = (ms) => REDUCE ? 0 : fast ? ms * .16 : ms;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const play = (t, p) => new Promise((r) => animate(t, { ...p, onComplete: () => r() }));
  const el = (t, a, p) => { const n = document.createElementNS(NS, t); for (const k in a) n.setAttribute(k, a[k]); if (p) p.appendChild(n); return n; };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const sm = (t) => t * t * (3 - 2 * t);
  const norm = (s) => s.normalize('NFC').toLowerCase().replace(/[\s.,!?…«»"'\-]+/g, '');
  const cyrb53 = (str, seed = 2026) => {
    let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed;
    for (let i = 0, ch; i < str.length; i++) { ch = str.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507); h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507); h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return 4294967296 * (2097151 & h2) + (h1 >>> 0);
  };
  const isWord = (v) => cyrb53(norm(v)) === HASH;
  const grainURL = window.atlasGrainURL;

  // ================= намёк в финале =================
  let hintObs = null;
  function attach(foot, letter) {
    if (hintObs) { hintObs.disconnect(); hintObs = null; }
    if (!foot) return;
    if (unlocked || !letter) { buildHint(foot); return; }
    // строка появляется, только когда новогоднее письмо прочитано и закрыто
    let wasOpen = letter.classList.contains('is-open');
    hintObs = new MutationObserver(() => {
      const open = letter.classList.contains('is-open');
      if (wasOpen && !open && foot.isConnected) { hintObs.disconnect(); hintObs = null; buildHint(foot); }
      wasOpen = open;
    });
    hintObs.observe(letter, { attributes: true, attributeFilter: ['class'] });
  }

  // 07.12: строка и поле не выпрыгивают — блок плавно раскрывается по высоте, остальное съезжает мягко
  function grow(box) {
    const h = box.offsetHeight; if (!h || REDUCE) return;
    box.style.overflow = 'hidden'; box.style.height = '0px';
    animate(box, { height: [0, h], duration: 1100, ease: 'inOutSine', onComplete: () => { box.style.height = ''; box.style.overflow = ''; } });
  }
  function buildHint(foot) {
    if (foot.querySelector('.fk-hint')) return;
    const box = document.createElement('div');
    box.className = 'fk-hint';
    if (unlocked) {
      box.innerHTML = '<p class="fk-hint-line">Это ещё не конец пути</p><button class="fn-btn fk-again" type="button">Следующая глава</button>';
      foot.appendChild(box); grow(box);
      box.querySelector('.fk-again').addEventListener('click', () => open());
      animate(box.children, { opacity: [0, 1], translateY: [8, 0], duration: D(900), delay: stagger(D(200)), ease: 'outCubic' });
      return;
    }
    box.innerHTML = `
      <p class="fk-hint-line">Это ещё не конец пути. Однажды здесь откроется следующая глава</p>
      <div class="fk-seal">
        <div class="fk-word" aria-hidden="true"><i class="fk-caret"></i></div>
        <svg class="fk-seam" viewBox="0 0 230 16" aria-hidden="true"></svg>
        <input class="fk-input" type="text" aria-label="Слово для следующей главы" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="go" maxlength="16">
      </div>
      <p class="fk-msg" aria-live="polite"></p>`;
    foot.appendChild(box); grow(box);
    const line = box.querySelector('.fk-hint-line'), seal = box.querySelector('.fk-seal'), word = box.querySelector('.fk-word');
    const caret = box.querySelector('.fk-caret'), seam = box.querySelector('.fk-seam'), input = box.querySelector('.fk-input'), msg = box.querySelector('.fk-msg');

    // шов: стежки тянутся слева направо, как на входе
    const sts = [];
    el('circle', { cx: 4, cy: 8, r: 1.1 }, seam); el('circle', { cx: 226, cy: 8, r: 1.1 }, seam);
    for (let x = 10; x + 9 <= 222; x += 15) {
      const g = el('g', {}, seam);
      el('line', { x1: x, y1: 8.9, x2: x + 9, y2: 8.5, class: 'fk-st fk-st--sh' }, g);
      el('line', { x1: x, y1: 8, x2: x + 9, y2: 7.6, class: 'fk-st' }, g);
      sts.push(g);
    }
    utils.set([line, msg], { opacity: 0 });
    utils.set(sts, { opacity: 0, scaleX: 0 });
    animate(line, { opacity: [0, 1], translateY: [8, 0], duration: D(1100), ease: 'outCubic' });
    animate(sts, { opacity: 1, scaleX: [0, 1], duration: D(260), delay: stagger(D(70), { start: D(700) }), ease: 'outQuad' });
    if (!REDUCE) animate(caret, { opacity: [1, 0.12], duration: 620, loop: true, alternate: true, ease: 'inOutSine' });

    let busy = false, msgT = 0;
    const render = () => {
      const v = input.value, spans = [...word.querySelectorAll('.fk-ch')];
      let i = 0;
      while (i < spans.length && i < v.length && spans[i].dataset.c === v[i]) i++;
      spans.slice(i).forEach((s) => s.remove());
      for (let j = i; j < v.length; j++) {
        const s = document.createElement('span');
        s.className = 'fk-ch'; s.dataset.c = v[j]; s.textContent = v[j] === ' ' ? ' ' : v[j];
        word.insertBefore(s, caret);
        animate(s, { opacity: [0, 1], translateY: [7, 0], duration: D(380), ease: 'outCubic' });
      }
    };
    const say = (t) => {
      clearTimeout(msgT); msg.textContent = t;
      animate(msg, { opacity: [0, 1], duration: D(300) });
      msgT = setTimeout(() => animate(msg, { opacity: 0, duration: D(600) }), 2600);
    };
    async function wrong() {
      busy = true;
      const shake = [{ to: -6 }, { to: 5 }, { to: -3 }, { to: 1.2 }, { to: 0 }];
      animate([seam, word], { translateX: shake, duration: D(520), ease: 'outSine' });
      say('Пока не то слово');
      await wait(D(380));
      const chs = [...word.querySelectorAll('.fk-ch')];
      await play(chs, { opacity: 0, translateX: 8, duration: D(240), delay: stagger(D(30), { from: 'last' }), ease: 'inQuad' });
      chs.forEach((s) => s.remove());
      input.value = ''; busy = false; input.focus();
    }
    async function right() {
      if (busy || !isWord(input.value) || !box.isConnected) return;
      busy = true; input.readOnly = true; input.blur();
      if (!await loadChapter()) { input.readOnly = false; busy = false; return; }
      caret.remove();
      unlocked = true;
      // шов распарывается от середины, слово поднимается
      await play(sts, { opacity: 0, translateY: -5, rotate: () => utils.random(-30, 30), duration: D(420), delay: stagger(D(45), { from: 'center' }), ease: 'inQuad' });
      animate(word, { opacity: 0, translateY: -10, duration: D(500), ease: 'inQuad' });
      await wait(D(450));
      if (!box.isConnected) return;
      box.remove();
      buildHint(foot);
      open();
    }
    const submit = () => { if (busy) return; if (!norm(input.value)) { input.focus(); return; } isWord(input.value) ? right() : wrong(); };
    input.addEventListener('input', () => { if (busy) return; render(); if (isWord(input.value)) setTimeout(right, 320); });
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); submit(); } });
    input.addEventListener('focus', () => word.classList.add('is-focus'));
    input.addEventListener('blur', () => word.classList.remove('is-focus'));
    seal.addEventListener('click', () => { if (!busy) input.focus(); });
  }

  // ================= глава =================
  let LETTER;
  async function loadChapter() {
    try {
      LETTER ??= (await import('./fork-letter.js?v=20')).default;
      return true;
    } catch {
      const hint = document.querySelector('.fk-hint-line');
      if (hint) hint.textContent = 'Глава пока недоступна. Попробуй позже.';
      return false;
    }
  }


  const STOPS = [
    ['Декабрь 2025', 'Можно вернусь?'], ['Январь 2026', 'Метель на остановке'], ['Февраль 2026', 'Безумно ценное время'],
    ['Март 2026', 'Стихи тебе рассказывать буду'], ['Апрель 2026', 'А Владик выйдет погулять?'], ['Май 2026', 'Представляю, что тебя обнимаю'],
    ['Июнь 2026', 'Дом в Майнкрафте'], ['Июль 2026', 'Туман сгущается'], ['Август 2026', 'Туман стоит'],
    ['Сентябрь 2026', 'Туман рассеивается'], ['Октябрь 2026', 'Можно забронировать твоё время?'], ['Ноябрь 2026', 'Первая ночь на звонке'],
  ];
  const FOG = (i) => i >= 7 && i <= 9;

  let root = null, ui = null, geo = null, running = false, onKey = null;

  // ---------- геометрия пути (как в app.js: нить от Нижнего Новгорода к Минску) ----------
  function geometry() {
    const OFFSET = [-30, 26, -24, 34, -12, 30, -22, 58, -52, 46, -16, 10];
    const A = M.ends.nn, B = M.ends.minsk;
    const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy);
    const u = [dx / L, dy / L], nrm = [-u[1], u[0]];
    const at = (t, off) => [A[0] + u[0] * L * t + nrm[0] * off, A[1] + u[1] * L * t + nrm[1] * off];
    const stopT = STOPS.map((_, i) => 0.075 + i * (0.85 / 11));
    const stopPts = STOPS.map((_, i) => at(stopT[i], OFFSET[i]));
    const pts = [A], stopIdx = [];
    stopPts.forEach((p, i) => {
      pts.push(p); stopIdx.push(pts.length - 1);
      if (i === 8) { const t = (stopT[8] + stopT[9]) / 2; pts.push(at(t + 0.012, -18), at(t + 0.004, -62), at(t - 0.022, -40), at(t + 0.02, -6)); }
    });
    pts.push(B);
    let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`; const segs = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      const s = `C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
      segs.push(s); d += s;
    }
    return { A, B, nrm, stopPts, pts, stopIdx, segs, d, fogPts: [stopPts[7], stopPts[8], stopPts[9], at((stopT[7] + stopT[8]) / 2, 10), at((stopT[8] + stopT[9]) / 2, -40)] };
  }

  // ---------- сборка ----------
  function build() {
    geo = geometry();
    root = document.createElement('div');
    root.id = 'fork'; root.hidden = true; root.tabIndex = -1;
    root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'Развилка');
    root.innerHTML = `
      <div class="fk-stage" aria-hidden="true">
        <svg class="fk-map"></svg>
        <div class="fk-vignette"></div>
        <div class="fk-night"></div>
        <svg class="fk-sky"></svg>
        <div class="fk-labels"></div>
        <div class="fn-grain"></div>
      </div>
      <div class="fk-caption" aria-hidden="true"><p class="fk-month"></p><p class="fk-name"></p></div>
      <div class="fk-title"><h1>${[...'Развилка'].map((c) => `<span>${c}</span>`).join('')}</h1></div>
      <div class="fk-foot"></div>
      <button class="fn-close fk-close" type="button" aria-label="Вернуться к финалу"><svg viewBox="0 0 24 24"><path d="M14.5 5.5 8 12l6.5 6.5"/></svg></button>
      <div class="fn-letter" aria-hidden="true">
        <div class="fn-veil"></div>
        <article class="fn-sheet" role="document" aria-label="Письмо">
          <div class="fn-grain" aria-hidden="true"></div>
          <p class="fn-hi">${LETTER.hi}</p>
          ${LETTER.body.map((p) => `<p>${p}</p>`).join('')}
          <p class="fn-sign">${LETTER.sign}</p>
          <button class="fn-sheet-close" type="button">Закрыть письмо</button>
        </article>
      </div>
      <div class="fk-dark" aria-hidden="true"></div>`;
    document.body.appendChild(root);
    const g = grainURL();
    root.querySelectorAll('.fn-grain').forEach((n) => { n.style.backgroundImage = `url(${g})`; });

    // карта: тот же атлас, что на пути
    const svg = root.querySelector('.fk-map');
    svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    const terrain = el('svg', {class:'fk-map', preserveAspectRatio:'none'});
    // One mask for both layers preserves the fade as the thread unwinds.
    const mapLayer = document.createElement('div');
    mapLayer.style.cssText = 'position:absolute;inset:0;overflow:hidden';
    svg.replaceWith(mapLayer);
    mapLayer.append(terrain, svg);
    const defs = el('defs', {}, svg);
    const hatch = el('pattern', { id: 'fkHatch', patternUnits: 'userSpaceOnUse', width: 4, height: 2.2 }, el('defs', {}, terrain));
    el('rect', { width: 4, height: 2.2, fill: '#D5E0E3' }, hatch);
    el('line', { x1: 0, y1: 1.1, x2: 4, y2: 1.1, stroke: '#7E97AB', 'stroke-width': .35 }, hatch);
    const fogG = el('radialGradient', { id: 'fkFog' }, defs);
    el('stop', { offset: 0, 'stop-color': '#F0F4F4', 'stop-opacity': .8 }, fogG);
    el('stop', { offset: .6, 'stop-color': '#F0F4F4', 'stop-opacity': .45 }, fogG);
    el('stop', { offset: 1, 'stop-color': '#F0F4F4', 'stop-opacity': 0 }, fogG);
    el('rect', { class: 'water', x: -3000, y: -3000, width: M.w + 6000, height: M.h + 6000, fill: 'url(#fkHatch)' }, terrain);
    M.land.forEach((d) => el('path', { class: 'land', d }, terrain));
    el('path', { class: 'lake', d: M.lakes.join('') }, terrain);
  function groupedPaths(cls, paths) {
    const groups = new Map();
    for (const d of paths) {
      const [x, y] = d.slice(1).split(/[ ,]/, 2).map(Number);
      const key = Math.floor(x / 160) + ':' + Math.floor(y / 160);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(d);
    }
    for (const parts of groups.values()) el('path', { class: cls, d: parts.join('') }, terrain);
  }
  for (const d of M.grat) el('path', { class: 'grat', d }, terrain);
  groupedPaths('region', M.regions);
  el('path', { class: 'border-halo', d: M.borders.join('') }, terrain);
  groupedPaths('border', M.borders);
    const rw = (r) => (r <= 3 ? 1.9 : r <= 5 ? 1.4 : r <= 7 ? 1.05 : .7), byRank = {};
    M.rivers.forEach((r) => { const k = rw(r.r); (byRank[k] = byRank[k] || []).push(r.d); });
    Object.keys(byRank).forEach((k) => el('path', { class: 'river', d: byRank[k].join(''), 'stroke-width': k }, terrain));
    // за пределами листа атласа — чистая бумага, как в обзоре карты
    const [px0, py0, px1, py1] = M.plate;
    el('path', { class: 'plate-mask', 'fill-rule': 'evenodd', d: `M-4000,-4000H${M.w + 4000}V${M.h + 4000}H-4000Z M${px0},${py0}V${py1}H${px1}V${py0}Z` }, svg);
    const plate = svg.querySelector('.plate-mask');
    const neat = el('rect', { class: 'neat', x: px0, y: py0, width: px1 - px0, height: py1 - py0 }, svg);
    geo.fogPts.forEach((p, i) => el('circle', { cx: p[0], cy: p[1], r: [80, 105, 85, 85, 95][i], fill: 'url(#fkFog)' }, svg));

    // нить: видимая часть задаётся маской [0, eL] и [eR, конец]
    const mask = el('mask', { id: 'fkThreadMask', maskUnits: 'userSpaceOnUse', x: -3000, y: -3000, width: M.w + 6000, height: M.h + 6000 }, defs);
    const reveal = el('path', { class: 'reveal', d: geo.d }, mask);
    el('path', { class: 'plan', d: geo.d }, svg);
    const shadow = el('path', { class: 'thread-shadow', d: geo.d, mask: 'url(#fkThreadMask)', transform: 'translate(0.6 0.9)' }, svg);
    const thread = el('path', { class: 'thread', d: geo.d, mask: 'url(#fkThreadMask)' }, svg);
    const probe = el('path', { d: geo.d, fill: 'none', stroke: 'none' }, svg);
    const TOTAL = probe.getTotalLength();
    const lenAt = [0];
    { let d = `M${geo.pts[0][0]},${geo.pts[0][1]}`; for (const s of geo.segs) { d += s; probe.setAttribute('d', d); lenAt.push(probe.getTotalLength()); } probe.setAttribute('d', geo.d); }
    const stopLen = geo.stopIdx.map((i) => lenAt[i]);
    const ptAt = window.pathTable(geo.d, lenAt).at;   // точки по длине таблицей (см. thread.js)

    // остановки
    const stopsG = el('g', { class: 'fk-stops' }, svg);
    const stops = geo.stopPts.map((p, i) => {
      const gg = el('g', { class: 'fk-stop' + (FOG(i) ? ' is-fog' : '') }, stopsG);
      const ring = el('circle', { cx: p[0], cy: p[1], class: 'fk-stop-ring' }, gg);
      const dot = el('circle', { cx: p[0], cy: p[1], class: 'fk-stop-dot' }, gg);
      return { ring, dot };
    });

    // свободные концы нити: хвост, который расплетается на две пряди и волокна
    const tails = [0, 1].map(() => {
      const tg = el('g', { class: 'fk-tail-g' }, svg);
      return { g: tg, base: el('path', { class: 'fk-tail' }, tg), plies: [el('path', { class: 'fk-ply' }, tg), el('path', { class: 'fk-ply fk-ply--dk' }, tg)], hairs: [el('path', { class: 'fk-hair' }, tg), el('path', { class: 'fk-hair' }, tg)] };
    });

    // подписи концов пути
    const labels = root.querySelector('.fk-labels');
    const ends = [['nn', 'Нижний Новгород', 'Лиза'], ['minsk', 'Минск', 'Владислав']].map(([k, city, who]) => {
      const e = M.ends[k], west = e[0] < (geo.A[0] + geo.B[0]) / 2;
      const mk = document.createElement('div'); mk.className = 'lb mk-end'; labels.appendChild(mk);
      const lb = document.createElement('div'); lb.className = 'lb lb-end'; lb.style.textAlign = west ? 'left' : 'right';
      lb.innerHTML = west ? `${city}<small>${who}</small>` : `<small>${who}</small>${city}`; labels.appendChild(lb);
      return { k, e, mk, lb, west };
    });
    const stopsGroup = stopsG;

    ui = { terrain, mapLayer,
      svg, neat, plate, stopsG: stopsGroup, reveal, thread, shadow, probe, ptAt, TOTAL, stopLen, stops, tails, ends,
      sky: root.querySelector('.fk-sky'), night: root.querySelector('.fk-night'), dark: root.querySelector('.fk-dark'),
      caption: root.querySelector('.fk-caption'), month: root.querySelector('.fk-month'), name: root.querySelector('.fk-name'),
      title: root.querySelector('.fk-title'), chars: [...root.querySelectorAll('.fk-title span')], foot: root.querySelector('.fk-foot'),
      close: root.querySelector('.fk-close'), letter: root.querySelector('.fn-letter'), veil: root.querySelector('.fn-veil'), sheet: root.querySelector('.fn-sheet'),
    };
    ui.close.addEventListener('click', close);
    root.querySelector('.fn-sheet-close').addEventListener('click', closeLetter);
    ui.veil.addEventListener('click', closeLetter);
    addEventListener('resize', () => { if (!root.hidden) { layout(); if (root.classList.contains('is-kept')) Object.assign(cam,frame); applyCam(); placeBalls(); } });
  }

  // ---------- камера ----------
  const cam = { x: 0, y: 0, s: 1 };
  let W = innerWidth, H = innerHeight, sTour = 1, frame = { x: 0, y: 0, s: 1 };
  const st = { eL: 0, eR: 0, tail: 0, spread: 0, t: 0, ends:[1,1] };
  const toScreen = (x, y) => [(x - cam.x) * cam.s + W / 2, (y - cam.y) * cam.s + H / 2];

  function layout() {
    anchor = null;
    W = innerWidth; H = innerHeight;
    ui.ends.forEach(o=>{o.width=0;});
    sTour = Math.min(W, H * 0.75) / 300;
    // общий план: весь путь в верхней части экрана, внизу место для надписи
    const xs = geo.pts.map((p) => p[0]), ys = geo.pts.map((p) => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const kept=root.classList.contains('is-kept');
    const top=kept ? ui.close.offsetTop + ui.close.offsetHeight : 70;
    const bottom=kept ? Math.max(top+170,ui.foot.offsetTop - 18) : H*.64;
    const padX=kept ? Math.max(W*.16,(W-460)/2) : Math.min(90,W*.16);
    if(kept){
      const plate=ui.neat.getBBox();
      const s=Math.min((W-padX*2)/(x1-x0),(bottom-top)/plate.height);
      frame={x:plate.x+plate.width/2,y:plate.y+plate.height/2+(H-top-bottom)/(2*s),s};
      return;
    }
    const s = Math.min((W - padX * 2) / (x1 - x0), (bottom - top) / Math.max(1, y1 - y0 + 60));
    frame = { x: (x0 + x1) / 2, y: (y0 + y1) / 2 - ((top + bottom) / 2 - H / 2) / s, s };
  }
  const camAtLen = (len) => { const p = ui.ptAt(clamp(len, 0, ui.TOTAL)); return { x: p.x, y: p.y + (H * 0.06) / sTour, s: sTour }; };

  let anchor = null;
  function moveTerrain(vw, vh, settle = false) {
    const terrain = ui.terrain;
    const pad = cam.s === sTour ? Math.min(224, Math.round(W * .52)) : 0;
    const dx = anchor && (anchor.x - cam.x) * cam.s;
    const dy = anchor && (anchor.y - cam.y) * cam.s;
    if (!settle && anchor && anchor.s === cam.s && anchor.pad === pad &&
        Math.abs(dx) <= pad && Math.abs(dy) <= pad) {
      terrain.style.transform = `translate3d(${dx - pad}px,${dy - pad}px,0)`;
      return;
    }
    const margin = pad / cam.s;
    if (anchor?.pad !== pad) {
      terrain.style.willChange = pad ? 'transform' : 'auto';
      terrain.style.width = W + pad * 2 + 'px';
      terrain.style.height = H + pad * 2 + 'px';
    }
    anchor = { ...cam, pad };
    terrain.style.transform = pad ? `translate3d(${-pad}px,${-pad}px,0)` : 'none';
    terrain.setAttribute('viewBox', `${cam.x - vw/2 - margin} ${cam.y - vh/2 - margin} ${vw + 2*margin} ${vh + 2*margin}`);
  }
  function settleTerrain() {
    // По прибытии убираем дробный сдвиг слоя для резкости мелких деталей.
    if (!anchor || !anchor.pad) return;
    moveTerrain(W / cam.s, H / cam.s, true);
  }
  function applyCam() {
    const vw = W / cam.s, vh = H / cam.s;
    moveTerrain(vw, vh);
    ui.svg.setAttribute('viewBox', `${cam.x - vw / 2} ${cam.y - vh / 2} ${vw} ${vh}`);
    const winding = root.classList.contains('is-winding');
    if (ui.lastScale !== cam.s || ui.lastFrame !== frame.s || ui.winding !== winding) {
      ui.lastScale = cam.s; ui.lastFrame = frame.s; ui.winding = winding;
    const tw = 2.6 / cam.s;
    ui.thread.style.strokeWidth = tw; ui.shadow.style.strokeWidth = tw;
    ui.thread.style.strokeDasharray = winding ? 'none' : `${7 / cam.s} ${3.6 / cam.s}`;
    ui.reveal.style.strokeWidth = 16 / cam.s;
    ui.plate.style.opacity = clamp((frame.s * 1.45 - cam.s) / (frame.s * .45), 0, 1);
    ui.neat.style.opacity = clamp((frame.s * 2.2 - cam.s) / (frame.s * 1.2), 0, 1); // рамка листа видна только на общем плане
    ui.stops.forEach((s) => { s.ring.setAttribute('r', 5.5 / cam.s); s.dot.setAttribute('r', 3.2 / cam.s); });
    }
    for (const o of ui.ends) {
      const [sx, sy] = toScreen(o.e[0], o.e[1]);
      o.mk.style.transform = `translate(${sx.toFixed(1)}px,${sy.toFixed(1)}px) translate(-50%,-50%)`;
      const left = o.west ? .2 : .8;
      const width = o.width ||= o.lb.offsetWidth;
      const x = clamp(sx, 8 + left * width, W - 8 - (1-left) * width);
      o.lb.style.visibility = sx < 0 || sx > W ? 'hidden' : 'visible';
      o.lb.style.transform = `translate(${x.toFixed(1)}px,${(sy + (o.west ? 15 : -15)).toFixed(1)}px) translate(${o.west ? -20 : -80}%,${o.west ? 0 : -100}%)`;
    }
    drawThread();
  }

  function flyTo(target, duration, ease = 'inOutCubic') {
    const epoch=generation;
    const from = { ...cam }, ls0 = Math.log(from.s), ls1 = Math.log(target.s), o = { k: 0 };
    return play(o, {
      k: 1, duration: D(duration), ease,
      onUpdate: () => {
        if(epoch!==generation)return;
        const s = Math.exp(ls0 + (ls1 - ls0) * o.k);
        const w = (1 / from.s - 1 / s) / ((1 / from.s - 1 / target.s) || 1);
        const kk = Math.abs(ls1 - ls0) > 0.01 ? w : o.k;
        cam.s = s; cam.x = from.x + (target.x - from.x) * kk; cam.y = from.y + (target.y - from.y) * kk;
        applyCam();
      },
    });
  }

  // ---------- нить и её свободные концы ----------
  function drawThread() {
    st.t=performance.now();
    const { eL, eR, TOTAL } = { ...st, TOTAL: ui.TOTAL };
    ui.reveal.style.strokeDasharray = `${Math.max(0, eL)} ${Math.max(0, eR - eL)} ${TOTAL + 20}`;
    ui.tails.forEach((t, i) => drawTail(t, i === 0 ? eL : eR, i === 0 ? 1 : -1));
  }
  function drawTail(t, len, dir) {
    if (st.tail <= 0.001) { t.g.style.display = 'none'; return; }
    t.g.style.display = '';
    const k = 1 / cam.s, P = ui.ptAt(clamp(len, 0, ui.TOTAL)), Q = ui.ptAt(clamp(len + dir * 2, 0, ui.TOTAL));
    let tx = Q.x - P.x, ty = Q.y - P.y; const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
    if (len >= ui.TOTAL - 0.5 && dir > 0) { tx = -tx; ty = -ty; }
    const nx = -ty * dir, ny = tx * dir;
    const Lt = 46 * k * st.tail * st.ends[dir>0?0:1], sway = REDUCE ? 0 : Math.sin(st.t / 900 + (dir > 0 ? 0 : 2)) * 0.12;
    // хвост — мягкая дуга, на конце распадается на две пряди и пару волокон
    const N = 18, base = [], pt = (u, off) => {
      const bend = (0.32 + sway) * u * u, cx = tx + nx * bend, cy = ty + ny * bend;
      return [P.x + cx * Lt * u + nx * off, P.y + cy * Lt * u + ny * off];
    };
    const split = 0.5;
    for (let i = 0; i <= N; i++) { const u = (i / N) * split; base.push(pt(u, 0)); }
    const strand = (sideMul, from, to, len2) => {
      const a = [];
      for (let i = 0; i <= N; i++) {
        const u = from + (to - from) * (i / N) * len2, f = clamp((u - from) / (to - from), 0, 1);
        a.push(pt(u, sideMul * 11 * k * st.spread * Math.pow(f, 1.5)));
      }
      return a;
    };
    const dPath = (a) => 'M' + a.map((p) => `${p[0].toFixed(2)},${p[1].toFixed(2)}`).join('L');
    t.base.setAttribute('d', dPath(base)); t.base.style.strokeWidth = 2.6 * k;
    t.plies[0].setAttribute('d', dPath(strand(1, split, 1, 1))); t.plies[1].setAttribute('d', dPath(strand(-1, split, 1, 0.94)));
    t.plies.forEach((p) => { p.style.strokeWidth = 1.45 * k; });
    t.hairs[0].setAttribute('d', dPath(strand(2.1, split + 0.1, 1, 0.72))); t.hairs[1].setAttribute('d', dPath(strand(-1.7, split + 0.14, 1, 0.6)));
    t.hairs.forEach((p) => { p.style.strokeWidth = 0.6 * k; p.style.opacity = 0.8 * st.spread; });
  }
  // На лицевой стороне сферы видны только верхние витки каждой пряди.
  let balls = null;
  function buildBalls() {
    const sky = ui.sky;
    sky.replaceChildren();
    const defs = el('defs', {}, sky);
    const clip = el('clipPath', {id:'fkSpool'}, defs);
    el('circle',{r:40},clip);
    const light = el('radialGradient',{id:'fkLight',cx:'.34',cy:'.27',r:'.76'},defs);
    for(const [offset,color,opacity] of [[0,'#fff6df',.22],[.46,'#fff6df',0],[.6,'#280616',0],[.88,'#280616',.34],[1,'#280616',.6]]){
      el('stop',{offset,'stop-color':color,'stop-opacity':opacity},light);
    }
    function make(west){
      const g=el('g',{class:'fk-ball'},sky);
      const dir=west?1:-1;
      const tail=el('path',{class:'fk-ball__tail',pathLength:1,
        d:`M${-dir*24} 79 C${-dir*28} 62 ${dir*11} 67 ${dir*6} 51 S${-dir*18} 46 ${-dir*11} 27 Q${-dir*7} 11 0 0`},g);
      const roll=el('g',{class:'fk-roll'},g);
      const wool=el('g',{'clip-path':'url(#fkSpool)'},roll);
      el('circle',{r:40,fill:'var(--thread)'},wool);
      const layers=[];
      function band(angle,first,last,bend) {
        const bundle=el('g',{transform:`rotate(${angle})`},wool);
        const strands=[];
        for(let i=first;i<=last;i++){
          const a=i*.066, y=40*Math.sin(a), x=40*Math.cos(a);
          const sag=bend*x*.69;
          const d=`M${-x} ${y} C${-x*.79} ${y+sag} ${x*.79} ${y+sag} ${x} ${y}`;
          strands.push(d);
        }
        // Закрытый край пучка скрывает предыдущую намотку, не оставляя сетки.
        const layer=el('g',{'stroke-linecap':'round',fill:'none'},bundle);
        for (const [i,d] of strands.entries()){
          const wind=el('g',{},layer);
          const path=(stroke,width,opacity,dy,dash)=>el('path',{d,stroke,'stroke-width':width,opacity,
            transform:'translate(0 '+dy+')','stroke-dasharray':dash||'none'},wind);
          path('#290519',3.65,i===0 ? .62 : .5,.25);
          path('var(--thread)',2.85,1,0);
          path('#ffe5d4',.66,.44,-.58);
          path('#fff1dc',.48,.33,-.18,'1.2 2.4');
        }
        layers.push(layer);
      }
      band(12,-23,23,.32);
      band(west?-38:-55,-14,5,-.4);
      band(west?49:38,-8,12,.48);
      band(west?-34:-49,-5,2,.52);
      el('circle',{r:40,fill:'url(#fkLight)'},roll);
      const turns=layers.slice(1).flatMap(layer=>Array.from(layer.children));
      for(const turn of turns){
        turn.style.visibility='hidden';
        for(const strand of turn.children){
          strand.setAttribute('pathLength','1');
          strand.removeAttribute('stroke-dasharray');
        }
      }
      const ball={g,tail,roll,turns,done:0};
      wind(ball,0,1);
      return ball;
    }
    const name=ui.ends.find(o=>!o.west).lb;
    const before=name.getBoundingClientRect();
    balls={list:ui.ends.map(o=>make(o.west))};
    placeBalls();
    if(!REDUCE){
      const after=name.getBoundingClientRect();
      name.animate([{translate:(before.x-after.x)+'px '+(before.y-after.y)+'px'},{translate:'0px 0px'}],
        {duration:680,easing:'cubic-bezier(.22,.6,.35,1)'});
    }
    return balls;
  }
  function placeBalls(){
    if(!balls)return;
    const k=clamp(Math.min(W/485,H/880,cam.s*2.88),.48,.98);
    ui.ends.forEach((o,i)=>{
      const [x,y]=toScreen(...o.e);
      const cx=x+(o.west?24:-24)*k, cy=y-79*k;
      balls.list[i].g.setAttribute('transform',`translate(${cx} ${cy}) scale(${k})`);
      if(!o.west) o.lb.style.transform=`translate(${cx-40*k-11}px,${cy}px) translate(-100%,-50%)`;
    });
  }
  // Ход каждого клубка зависит от длины уже убранной с карты нити.
  function wind(ball, amount, side){
    const {tail,roll,turns}=ball;
    const take=clamp(amount/.14,0,1);
    tail.style.strokeDashoffset=1-take;
    const f=clamp((amount-.09)/.91,0,1);
    const radius=Math.pow(f,.54);
    roll.style.visibility=f>0?'visible':'hidden';
    roll.style.transform='rotate('+(side*300*(1-Math.pow(f,.74)))+'deg) scale('+radius+')';
    // Верхние слои укладываются по одному витку, от переднего края до обратной стороны.
    const n=turns.length*f;
    const last=Math.floor(n);
    for(let i=ball.done;i<last;i++){
      const turn=turns[i];
      turn.style.visibility='';
      turn.removeAttribute('stroke-dasharray');
      turn.lastElementChild.removeAttribute('pathLength');
      turn.lastElementChild.setAttribute('stroke-dasharray','1.2 2.4');
    }
    ball.done=last;
    if(last<turns.length){
      const turn=turns[last];
      turn.style.visibility='';
      turn.setAttribute('stroke-dasharray',(n-last)+' 2');
    }
  }

  const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
  async function unwind(alive){
    const halves=buildBalls().list;
    const starts=[st.eL,st.eR];
    ui.thread.style.strokeDasharray='none';
    const jobs=halves.map(async (ball,i)=>{
      const state={t:0};
      const start=starts[i], length=i?ui.TOTAL-start:start;
      const duration=4350+2400*Math.sqrt(length/ui.TOTAL);
      function update(){
        if(!alive())return;
        const t=state.t;
        const progress=smooth(t);
        const travel=smooth(t/.94);
        if(i)st.eR=start+length*travel;
        else st.eL=start-length*travel;
        st.ends[i]=Math.min(1,length*(1-travel)*cam.s/27)*(1-.55*smooth(t/.26));
        wind(ball,progress,i?-1:1);
        // Обе половины меняются одновременно. Достаточно одного обновления контура за кадр.
        if(!i || state.t===1)drawThread();
      }
      if(!REDUCE) await play(state,{t:1,duration,ease:'linear',onUpdate:update});
      state.t=1;update();
    });
    await Promise.all(jobs);
    if(!alive())return;
    root.classList.remove('is-winding');
    animate(ui.night,{opacity:.52,duration:D(1000),ease:'inOutSine'});
    st.tail=0;drawThread();
  }

  // ---------- письмо ----------
  let letterDone = null;
  function openLetter() {
    ui.close.inert=true;ui.foot.inert=true;ui.letter.inert=false;
    ui.letter.classList.add('is-open'); ui.letter.setAttribute('aria-hidden', 'false'); ui.sheet.scrollTop = 0;
    animate(ui.veil, { opacity: [0, 1], duration: D(500) });
    animate(ui.sheet, { translateY: ['105%', '0%'], duration: D(900), ease: 'outQuart' });
    ui.sheet.tabIndex = -1; ui.sheet.focus({ preventScroll: true });
    return new Promise((r) => { letterDone = r; });
  }
  function closeLetter() {
    if (!letterDone || !running) return;
    const id=generation, resolve=letterDone; letterDone=null;
    animate(ui.veil, { opacity: 0, duration: D(400) });
    animate(ui.sheet, { translateY: '105%', duration: D(600), ease: 'inQuart' }).then(() => {
      if (running && id===generation) {
        ui.close.inert=false;
        ui.foot.inert=false;
        ui.foot.style.visibility='';
        ui.foot.querySelector('.fn-btn')?.focus({preventScroll:true});
        ui.letter.inert=true;
        ui.letter.classList.remove('is-open');
        ui.letter.setAttribute('aria-hidden','true');
      }
      resolve();
    });
  }

  // ---------- сцена ----------
  function reset() {
    fast = false;
    root.querySelector('.fk-speed')?.remove();
    ui.lastScale = null;
    root.classList.remove('is-night','is-kept','is-winding');
    st.ends=[1,1];ui.mapLayer.style.maskImage='';
    st.eL = st.eR = ui.TOTAL; st.tail = 0; st.spread = 0;
    utils.set(ui.dark, { opacity: 0 }); utils.set(ui.night, { opacity: 0 });
    utils.set([ui.caption, ui.foot], { opacity: 0 }); ui.close.style.pointerEvents = '';ui.close.inert=false;
    utils.set(ui.chars, { opacity: 0, translateY: 14 }); utils.set(ui.title, { opacity: 1, translateY: 0 }); utils.set(ui.stopsG, { opacity: 1 }); ui.foot.innerHTML = ''; ui.foot.style.visibility=''; ui.foot.inert=false;
    ui.sky.innerHTML = ''; balls = null;
    ui.letter.inert=true; ui.letter.classList.remove('is-open'); ui.letter.setAttribute('aria-hidden', 'true'); ui.sheet.style.transform = ''; ui.veil.style.opacity = 0;
    layout(); Object.assign(cam, camAtLen(0)); applyCam();
  }
  const setCaption = (i) => {
    animate(ui.caption, { opacity: 0, duration: D(140), ease: 'inQuad' }).then(() => {
      ui.month.textContent = STOPS[i][0]; ui.name.textContent = STOPS[i][1];
      ui.caption.classList.toggle('is-fog', FOG(i));
      animate(ui.caption, { opacity: [0, 1], translateY: [6, 0], duration: D(320), ease: 'outCubic' });
    });
  };
  const pulse = (i) => {
    if (REDUCE) return;
    const p = ui.stops[i].ring, r0 = 5.5 / cam.s;
    const c = el('circle', { cx: p.getAttribute('cx'), cy: p.getAttribute('cy'), r: r0, class: 'fk-pulse' }, p.parentNode);
    animate(c, { r: [r0, r0 * 3.6], opacity: [0.7, 0], duration: 1100, ease: 'outQuart' }).then(() => c.remove());
  };

  let generation = 0;
  async function scene() {
    const run = ++generation;
    const alive = () => running && run === generation;
    // 1. экран тихо темнеет, музыка затихает
    if (window.BGM) window.BGM.fadeOut(3200);
    await play(ui.dark, { opacity: [0, 1], duration: D(950), ease: 'inOutSine' });
    if (!alive()) return;
    // 2. карта снова появляется, камера проходит по остановкам, как воспоминание
    animate(ui.dark, { opacity: 0, duration: D(1600), ease: 'inOutSine' });
    await wait(D(900));
    if (!alive()) return;
    const speed = document.createElement('button');
    speed.className = 'fk-speed';
    speed.textContent = 'Ускорить';
    speed.onclick = () => { fast = true; speed.remove(); };
    if (!REDUCE) root.appendChild(speed);
    let len = 0;
    for (let i = 0; i < STOPS.length; i++) {
      if (!alive()) return;
      const to = ui.stopLen[i], o = { l: len };
      await play(o, { l: to, duration: D(i === 0 ? 1200 : FOG(i) ? 1900 : 1100), ease: 'inOutSine', onUpdate: () => { if(!alive())return; Object.assign(cam, camAtLen(o.l)); applyCam(); } });
      if (!alive()) return;
      len = to; setCaption(i); pulse(i);
      if (alive()) settleTerrain();
      await wait(D(i === STOPS.length - 1 ? 1200 : FOG(i) ? 900 : 520));
    }
    if(!alive())return;
    animate(ui.caption, { opacity: 0, duration: D(500) });
    await wait(D(600));
    // Декабрь. Сначала выбирается слабина, после чего расходятся два коротких конца.
    if(!alive())return;
    const last=ui.stopLen[STOPS.length-1],mid=last+(ui.TOTAL-last)*.45;
    const point=ui.ptAt(mid);
    ui.month.textContent='Декабрь 2026';ui.name.textContent='Развилка';
    ui.caption.classList.remove('is-fog');
    animate(ui.caption,{opacity:[0,1],duration:D(700),delay:D(300)});
    await flyTo({x:point.x,y:point.y+H*.08/sTour,s:sTour*1.35},1500);
    if(!alive())return;
    speed.remove();fast=false;
    const gap=Math.min(25/cam.s,(ui.TOTAL-mid)*.38);
    const left=ui.ptAt(mid-gap),right=ui.ptAt(mid+gap);
    const slack=el('path',{class:'fk-tail'},ui.svg);
    st.eL=mid-gap;st.eR=mid+gap;
    ui.thread.style.strokeDasharray='none';drawThread();
    const tension={k:0};
    const tighten=()=>{
      const k=tension.k;
      const x=(left.x+right.x)/2, y=(left.y+right.y)/2;
      slack.setAttribute('d',`M${left.x} ${left.y} Q${x} ${y+13*(1-k)/cam.s} ${right.x} ${right.y}`);
      slack.style.strokeWidth=(2.65-.95*k)/cam.s;
    };
    tighten();
    if(!REDUCE) await play(tension,{k:1,duration:1350,ease:'inOutSine',onUpdate:tighten});
    slack.remove();
    if(!alive())return;
    const recoil={k:0};
    const split=()=>{
      if(!alive())return;
      const k=recoil.k;
      st.tail=gap*cam.s/46*(1-.64*k);
      st.spread=.28*k;drawThread();
    };
    split();
    if(!REDUCE) await play(recoil,{k:1,duration:610,ease:'outCubic',onUpdate:split});
    if(!alive())return;
    animate(ui.caption,{opacity:0,duration:D(520)});
    animate(ui.stopsG,{opacity:.3,duration:D(1800),ease:'inOutSine'});
    // Размер будущей подписи учитывается до отъезда камеры. Сам текст скрыт до закрытия письма.
    ui.foot.innerHTML = '<p class="fk-coda"><span>Теперь у каждого свой путь.</span> Но я надеюсь: когда-нибудь, вспоминая этот год, ты невольно улыбнёшься. И среди всех воспоминаний найдётся маленькое место для нашей истории. <em>Спасибо тебе за то, что она вообще была.</em></p><button class="fn-btn" type="button">Перечитать письмо</button>';
    ui.foot.inert=true;ui.foot.style.visibility='hidden';
    ui.foot.querySelector('.fn-btn').addEventListener('click',openLetter);
    root.classList.add('is-kept','is-winding');
    layout();
    animate(ui.night,{opacity:[0,.24],duration:D(2200),ease:'inOutSine'});
    const move={t:0},initial={...cam};
    const zoom=()=>{
      if(!alive())return;
      const k=move.t;
      ui.mapLayer.style.maskImage=k<.96 ? 'linear-gradient(180deg, #000 50%, rgba(0,0,0,'+smooth((k-.55)/.41)+') 73%)' : '';
      cam.s=Math.exp(Math.log(initial.s)*(1-k)+Math.log(frame.s)*k);
      const mix=(1/initial.s-1/cam.s)/((1/initial.s-1/frame.s)||1);
      cam.x=initial.x+(frame.x-initial.x)*mix;
      cam.y=initial.y+(frame.y-initial.y)*mix;
      st.eL=(mid-gap)*(1-.065*k);
      st.eR=mid+gap+(ui.TOTAL-mid-gap)*.13*k;
      st.tail=Math.min(9/cam.s,(ui.TOTAL-st.eR)*.45)*cam.s/46;
      applyCam();
    };
    if(!REDUCE) await play(move,{t:1,duration:2500,ease:'inOutSine',onUpdate:zoom});
    if(!alive())return;
    move.t=1;zoom();Object.assign(cam,frame);applyCam();
    animate(ui.chars,{opacity:[0,1],translateY:[8,0],duration:D(850),delay:stagger(D(70)),ease:'outCubic'});
    await unwind(alive);
    if(!alive())return;
    // Отсчёт паузы начинается только после двух завершённых намоток.
    await wait(REDUCE?450:1750);
    if(!alive())return;
    await openLetter();
    if(!alive())return;
    utils.set(ui.title,{opacity:0});
    ui.foot.inert=false;
    ui.foot.style.visibility='';
    animate(ui.foot,{opacity:[0,1],translateY:[8,0],duration:D(830),ease:'outCubic'});
  }

  async function open() {
    if (running || !await loadChapter()) return;
    if (running || document.getElementById('finale').hidden) return;
    if (!root) build();
    running = true;
    root.hidden = false;
    reset();
    utils.set(ui.dark, { opacity: 0 });
    root.focus({ preventScroll: true });

    scene();
  }
  function close() {
    if (!root || root.hidden) return;
    if(!running)return;
    running = false; generation++; fast = false;
    const finishLetter=letterDone;letterDone=null;finishLetter?.();
    animate(root, { opacity: 0, duration: D(600), ease: 'inSine' }).then(() => {
      root.hidden = true; root.style.opacity = '';
      ui.terrain.style.willChange = 'auto'; anchor = null;

      if (window.BGM) window.BGM.fadeIn(2500);
      const f = document.getElementById('finale');
      if (f && !f.hidden) f.focus({ preventScroll: true });
    });
  }

  // Escape: сначала письмо, потом глава. Слушатель ставится раньше финального, чтобы финал не закрылся под главой.
  addEventListener('keydown', (e) => {
    if (!root || root.hidden || e.key !== 'Escape') return;
    e.stopImmediatePropagation(); e.preventDefault();
    if (ui.letter.classList.contains('is-open')) closeLetter(); else close();
  }, true);

  window.FORK = { attach, close };
})();

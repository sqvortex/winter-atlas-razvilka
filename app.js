/* Путь друг к другу — карта. Анимации: anime.js v4 (lib/anime.umd.min.js). */
(() => {
  'use strict';
  const { animate, createTimeline, utils } = anime;
  const M = window.MAP;
  const NS = 'http://www.w3.org/2000/svg';
  const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- настройки ----------
  const CONFIG = {
    from: 'nn',               // нить идёт от Лизы (Нижний Новгород) к Владиславу (Минск): она приедет в Минск
    totalKm: 1077,            // по прямой, формула гаверсинуса (R = 6371 км): 1077,1 км
  };
  const CITY = { minsk: 'Минск', nn: 'Нижний Новгород' };
  const WHO = { minsk: 'Владислав', nn: 'Лиза' };
  const FOG = 7, SEPTEMBER = 9;
  const STOPS = [
    { month: 'Декабрь 2025', short: 'декабрь', name: 'Первая искра' },
    { month: 'Январь 2026', short: 'январь', name: 'Метель на остановке' },
    { month: 'Февраль 2026', short: 'февраль', name: 'Безумно ценное время' },
    { month: 'Март 2026', short: 'март', name: 'Стихи тебе рассказывать буду' },
    { month: 'Апрель 2026', short: 'апрель', name: 'А Владик выйдет погулять?' },
    { month: 'Май 2026', short: 'май', name: 'Представляю, что тебя обнимаю' },
    { month: 'Июнь 2026', short: 'июнь', name: 'Дом в Майнкрафте' },
    // Август нужен для геометрии, расстояний и прежней нумерации месяцев.
    { month: 'Июль — август 2026', short: 'июль — август', name: 'Туман', fog: true },
    { month: 'Август 2026', short: 'август', name: 'Туман', fog: true, skip: true },
    { month: 'Сентябрь 2026', short: 'сентябрь', name: 'Возвращение', fog: true },
    { month: 'Октябрь 2026', short: 'октябрь', name: 'Можно забронировать твоё время?' },
    { month: 'Ноябрь 2026', short: 'ноябрь', name: 'Первая ночь на звонке' },
  ];
  // смещение остановок поперёк прямой (км): тропинка петляет, в тумане — сбивается
  const OFFSET = [-30, 26, -24, 34, -12, 30, -22, 58, -52, 46, -16, 10];

  // ---------- элементы ----------
  const $ = (s) => document.querySelector(s);
  const app = $('#app'), svg = $('#map'), labelsEl = $('#labels'), fogCv = $('#fog');
  const kmCount = $('#kmCount'), scaleFill = $('.scale__fill'), scaleCaption = $('.scale__cap');
  const hudKm = $('#hudKm'), hudBar = $('#hudBar');
  const cardMonth = $('#cardMonth'), cardName = $('#cardName'), cardCount = $('#cardCount');
  const btnStart = $('#btnStart'), btnPrev = $('#btnPrev'), btnNext = $('#btnNext'), btnOverview = $('#btnOverview');
  const intro = $('.intro'), legend = $('.legend');
  const knotsEl = $('#knots'), btnOpen = $('#btnOpen');

  const el = (tag, attrs = {}, parent) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  };
  // один форматтер на всё: toLocaleString создавал его заново в каждом кадре счётчика километров
  const NF = new Intl.NumberFormat('ru-RU');
  const fmt = (n) => NF.format(Math.round(n));

  // ---------- геометрия пути ----------
  const A = M.ends[CONFIG.from], B = M.ends[CONFIG.from === 'minsk' ? 'nn' : 'minsk'];
  const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy);
  const u = [dx / L, dy / L], nrm = [-u[1], u[0]];
  const at = (t, off) => [A[0] + u[0] * L * t + nrm[0] * off, A[1] + u[1] * L * t + nrm[1] * off];
  const stopT = STOPS.map((_, i) => 0.075 + i * (0.85 / 11));
  const stopPts = STOPS.map((_, i) => at(stopT[i], OFFSET[i]));

  // точки сплайна: старт, остановки, в тумане — петля между августом и сентябрём, финиш
  const pts = [A], stopIdx = [];
  stopPts.forEach((p, i) => {
    pts.push(p); stopIdx.push(pts.length - 1);
    if (i === 8) {
      const t = (stopT[8] + stopT[9]) / 2;
      pts.push(at(t + 0.012, -18), at(t + 0.004, -62), at(t - 0.022, -40), at(t + 0.02, -6));
    }
  });
  pts.push(B);

  function spline(p) {
    let d = `M${p[0][0].toFixed(1)},${p[0][1].toFixed(1)}`;
    const segs = [];
    for (let i = 0; i < p.length - 1; i++) {
      const p0 = p[i - 1] || p[i], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2] || p2;
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      const s = `C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
      segs.push(s); d += s;
    }
    return { d, segs };
  }
  const route = spline(pts);
  // Разделяем только рисунок нити. Камера, игла и километры следуют исходному сплайну.
  const section = (start, end) => 'M' + pts[start].map(v => v.toFixed(1)).join(',') + route.segs.slice(start, end).join('');
  const stitched = section(0, stopIdx[FOG]) + section(stopIdx[SEPTEMBER]);
  const silent = section(stopIdx[FOG], stopIdx[SEPTEMBER]);

  // ---------- построение SVG ----------
  // Общая рамка сохраняет стили #map. География и маршрут движутся
  // синхронно, но стежки не инвалидируют слой с границами и реками.
  const frame = document.createElement('div');
  frame.setAttribute('aria-hidden', 'true');
  svg.replaceWith(frame);
  svg.removeAttribute('id');
  frame.id = 'map';
  const terrain = el('svg', {}, frame);
  frame.appendChild(svg);
  for (const layer of [terrain, svg]) {
    layer.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:hidden';
    layer.setAttribute('preserveAspectRatio', 'none');
  }

  const terrainDefs = el('defs', {}, terrain);
  const defs = el('defs', {}, svg);
  const hatch = el('pattern', { id: 'hatch', patternUnits: 'userSpaceOnUse', width: 4, height: 2.2 }, terrainDefs);
  el('rect', { width: 4, height: 2.2, fill: '#D5E0E3' }, hatch);
  el('line', { x1: 0, y1: 1.1, x2: 4, y2: 1.1, stroke: '#7E97AB', 'stroke-width': .35 }, hatch);

  el('rect', { class: 'water', x: -3000, y: -3000, width: M.w + 6000, height: M.h + 6000, fill: 'url(#hatch)' }, terrain);
  M.land.forEach((d) => el('path', { class: 'land', d }, terrain));
  el('path', { class: 'lake', d: M.lakes.join('') }, terrain);
  // Штриховые линии вне экрана браузер отсекает по границам групп.
  // Сохраняем полные подконтуры, чтобы не сдвигать начало штрихов.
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
  const rw = (r) => (r <= 3 ? 1.9 : r <= 5 ? 1.4 : r <= 7 ? 1.05 : .7);
  const byRank = {};
  M.rivers.forEach((r) => { const k = rw(r.r); (byRank[k] = byRank[k] || []).push(r.d); });
  Object.keys(byRank).forEach((k) => el('path', { class: 'river', d: byRank[k].join(''), 'stroke-width': k }, terrain));

  // маски: проявление нити и пунктира-плана
  const mkMask = (id) => {
    const m = el('mask', { id, maskUnits: 'userSpaceOnUse', x: -3000, y: -3000, width: M.w + 6000, height: M.h + 6000 }, defs);
    return el('path', { class: 'reveal', d: route.d }, m);
  };
  const mapLight = MemoryAtlas.light(svg,defs,null);
  const planReveal = mkMask('planMask');
  const threadReveal = mkMask('threadMask');

  const plan = el('path', { class: 'plan', d: route.d, mask: 'url(#planMask)' }, svg);
  threadReveal.style.strokeLinecap = 'butt';
  const threadShadow = el('path', { class: 'thread-shadow', d: stitched, mask: 'url(#threadMask)', transform: 'translate(0.6 0.9)' }, svg);
  const thread = el('path', { class: 'thread', d: stitched, mask: 'url(#threadMask)' }, svg);
  el('path', { class: 'silent-thread', d: silent, mask: 'url(#threadMask)' }, svg);

  // Блик на стежках и короткая петля до ушка иглы.
  const silk = el('path',{d:stitched,mask:'url(#threadMask)',fill:'none',stroke:'#ffd3be','stroke-linecap':'round',opacity:.68},svg);
  const needle = el('g', { class: 'needle' }, svg);
  const needleIn = el('g', {}, needle);
  el('path',{d:'M0 0Q5 3.4 12 0',fill:'none',stroke:'#9d2340','stroke-width':1.85,'stroke-linecap':'round'},needleIn);
  el('path',{d:'M2 .8Q6 2.45 11 .2',fill:'none',stroke:'#ffcfab','stroke-width':.55,'stroke-dasharray':'1.4 1.3'},needleIn);
  const carriage=el('g',{transform:'translate(12 0)'},needleIn);
  THREAD.drawNeedle(carriage,'map-steel');
  needle.style.opacity = 0;

  // лист атласа для обзора: маска вне рамки, рамка, засечки
  const [px0, py0, px1, py1] = M.plate;
  const plateG = el('g', { class: 'plate' }, svg);
  el('path', { class: 'plate-mask', 'fill-rule': 'evenodd', d: `M-4000,-4000H${M.w + 4000}V${M.h + 4000}H-4000Z M${px0},${py0}V${py1}H${px1}V${py0}Z` }, plateG);
  const neatIn = el('rect', { class: 'neat', x: px0, y: py0, width: px1 - px0, height: py1 - py0, 'stroke-width': .8 }, plateG);
  const neatOut = el('rect', { class: 'neat', 'stroke-width': 1.4 }, plateG);
  const tickEls = M.ticks.map((t) => ({ t, line: el('line', { class: 'tick' }, plateG) }));

  // тестовый путь для длин
  const probe = el('path', { d: route.d, fill: 'none', stroke: 'none' }, svg);
  const TOTAL = probe.getTotalLength();
  const lenAtPt = [0];
  { let d = `M${pts[0][0]},${pts[0][1]}`; for (let i = 0; i < route.segs.length; i++) { d += route.segs[i]; probe.setAttribute('d', d); lenAtPt.push(probe.getTotalLength()); } probe.setAttribute('d', route.d); }
  // точки нити по длине — таблицей (stops/thread.js pathTable): probe.getPointAtLength на длинном пути был
  // самым дорогим вызовом в каждом кадре полёта камеры (замер: больше половины времени кадра)
  const ptAt = window.pathTable(route.d, lenAtPt).at;
  const stopLen = stopIdx.map((i) => lenAtPt[i]);
  const lastStopLen = stopLen[stopLen.length - 1];
  const lastStop = ptAt(lastStopLen);
  const lastStopToCity = Math.hypot(B[0] - lastStop.x, B[1] - lastStop.y);
  const stopKm = stopT.map((t) => t * CONFIG.totalKm);
  [planReveal, threadReveal].forEach((p) => { p.style.strokeDasharray = `${TOTAL} ${TOTAL + 10}`; });

  const kmAtLen = (len) => {
    if (len <= 0) return 0;
    if (len <= stopLen[0]) return stopKm[0] * len / stopLen[0];
    for (let i = 1; i < stopLen.length; i++) if (len <= stopLen[i]) {
      const k = (len - stopLen[i - 1]) / (stopLen[i] - stopLen[i - 1]);
      return stopKm[i - 1] + k * (stopKm[i] - stopKm[i - 1]);
    }
    const k = (len - stopLen[11]) / (TOTAL - stopLen[11]);
    return stopKm[11] + k * (CONFIG.totalKm - stopKm[11]);
  };

  // ---------- подписи и маркеры (HTML, постоянный размер) ----------
  const labels = [];
  const addLabel = (cls, text, x, y, opt = {}) => {
    const n = document.createElement(opt.tag || 'div');
    n.className = 'lb ' + cls; if (text) n.textContent = text;
    labelsEl.appendChild(n);
    const o = { n, x, y, ax: opt.ax ?? 0, ay: opt.ay ?? -50, ox: opt.ox || 0, oy: opt.oy || 0, rot: opt.rot || 0, min: opt.min ?? 0, max: opt.max ?? 99, plate: opt.plate, clamp: !!opt.clamp, w: 0, secondary: /^lb-(city|river|country)/.test(cls), month: cls.startsWith('lb-month'), lb: cls.startsWith('lb-') };
    labels.push(o); return o;
  };

  let sT = 1, sO = 0.3; // масштабы пути и обзора (px на км) — считаются в layout()

  M.clabels.forEach((c) => addLabel('lb-country', c.n, c.x, c.y, { ax: -50, min: .5, max: 1.6 }));
  M.rlabels.forEach((r) => addLabel('lb-river', r.n, r.x, r.y, { ax: -50, rot: r.a, min: .62 }));
  const endName = { [CONFIG.from]: A, [CONFIG.from === 'minsk' ? 'nn' : 'minsk']: B };
  M.cities.forEach((c) => {
    const near = Object.values(M.ends).some((e) => Math.hypot(e[0] - c.x, e[1] - c.y) < 35);
    if (near) return;
    addLabel('lb-city r' + c.r, c.n, c.x, c.y, { min: c.r >= 4 ? .9 : .62 });
  });
  // концы пути
  const endMk = [], endLabels = [];
  Object.entries(M.ends).forEach(([k, e]) => {
    const m = addLabel('mk-end', '', e[0], e[1], { ax: -50, ay: -50 });
    endMk.push(m);
    const west = e[0] < (A[0] + B[0]) / 2;
    const lbl = addLabel('lb-end', '', e[0], e[1], { ax: west ? -20 : -100, ay: west ? 0 : -100, ox: west ? 0 : 6, oy: west ? 15 : -15, clamp: true });
    lbl.n.style.textAlign = west ? 'left' : 'right';
    lbl.n.innerHTML = west ? `${CITY[k]}<small>${WHO[k]}</small>` : `<small>${WHO[k]}</small>${CITY[k]}`;
    endLabels.push({ label: lbl, west });
  });
  // остановки
  const stopMk = STOPS.map((s, i) => {
    const p = stopPts[i];
    const side = Math.sign(OFFSET[i]) || 1;
    const mk = addLabel('mk-stop' + (s.fog ? ' is-fog' : '') + (s.skip ? ' is-skip' : ''), '', p[0], p[1], { tag: 'button', ax: -50, ay: -50 });
    mk.pin=true;
    mk.n.tabIndex=-1;
    mk.n.type = 'button'; mk.n.setAttribute('aria-label', `${s.month}: ${s.name}`);
    mk.n.innerHTML = '<i></i>';
    mk.n.addEventListener('click', (e) => { e.stopPropagation(); if (mode === 'travel') go(i); });
    const ml = addLabel('lb-month' + (s.fog ? ' is-fog' : '') + (s.skip ? ' is-skip' : ''), s.short, p[0] + nrm[0] * side * 17 / 1.08, p[1] + nrm[1] * side * 17 / 1.08, { ax: -50, ay: -50, min: .55 });
    ml.pinX=mk.x;
    return { mk, ml };
  });
  // Порог пересечения подписей зависит только от масштаба, а не от центра камеры.
  for (const o of labels) if (o.secondary) {
    const threshold = ([x, y], w, h) => Math.min(w / Math.abs(x - o.x), h / Math.abs(y - o.y));
    o.clearScale = Math.max(0,
      ...Object.values(M.ends).map(p => threshold(p, 114, 58)),
      ...stopPts.map((p, i) => STOPS[i].skip ? 0 : threshold(p, 78, 32)));
  }
  // засечки рамки
  const topTickOffset = -12, bottomTickOffset = 17;
  const tickLabelEdges = { t: [], b: [], l: [], r: [] };
  M.ticks.forEach((t) => {
    const horizontal = t.e === 't' || t.e === 'b';
    const x = horizontal ? t.v : (t.e === 'l' ? px0 : px1);
    const y = horizontal ? (t.e === 't' ? py0 : py1) : t.v;
    const o = addLabel('lb-tick', t.l, x, y, {
      ax: t.e === 'l' ? -100 : t.e === 'r' ? 0 : -50, ay: t.e === 't' ? -100 : t.e === 'b' ? 0 : -50,
      ox: t.e === 'l' ? -12 : t.e === 'r' ? 12 : 0, oy: t.e === 't' ? topTickOffset : t.e === 'b' ? bottomTickOffset : 0, max: 'o',
    });
    o.tickShift = 0;
    o.tickHorizontal = horizontal;
    const guide = el('line', { class: 'tick-guide', visibility: 'hidden' }, plateG);
    tickLabelEdges[t.e].push({ o, guide, value: t.v });
  });
  Object.values(tickLabelEdges).forEach(edge => edge.sort((a, b) => a.value - b.value));

  function layoutTickLabels(scale) {
    let changed = false;
    for (const edge of Object.values(tickLabelEdges)) {
      let end = -Infinity;
      const shifts = edge.map(({ o, value }) => {
        const half = (o.tickHorizontal ? o.n.offsetWidth : o.n.offsetHeight) / 2;
        const target = value * scale;
        const center = Math.max(target, end + 2 + half);
        end = center + half;
        return center - target;
      });
      // Расширяем ряд симметрично, сохраняя порядок и привязку к засечкам.
      const lastShift = shifts[shifts.length - 1];
      let centerShift = lastShift / 2;
      const first = edge[0].o, last = edge[edge.length - 1].o;
      if (!first.tickHorizontal) {
        // На короткой рамке боковые столбцы не должны заходить в углы к рядам долгот.
        const top = first.y * scale - centerShift - first.n.offsetHeight / 2;
        const bottom = last.y * scale + lastShift - centerShift + last.n.offsetHeight / 2;
        const minShift = py0 * scale + topTickOffset + 2 - top;
        const maxShift = py1 * scale + bottomTickOffset - 2 - bottom;
        centerShift -= Math.max(minShift, Math.min(0, maxShift));
      }
      edge.forEach(({ o, guide }, index) => {
        const shift = (shifts[index] - centerShift) / scale;
        if (shift === o.tickShift && (!shift || scale === overviewCam.s)) return;
        changed ||= shift !== o.tickShift;
        o.tickShift = shift;
        guide.setAttribute('visibility', shift ? 'visible' : 'hidden');
        if (!shift) return;
        const direction = Math.sign(o.tickHorizontal ? o.oy : o.ox);
        guide.setAttribute('x1', o.x + (o.tickHorizontal ? 0 : direction * 6 / scale));
        guide.setAttribute('y1', o.y + (o.tickHorizontal ? direction * 6 / scale : 0));
        guide.setAttribute('x2', o.x + (o.tickHorizontal ? shift : (o.ox - direction * 2) / scale));
        guide.setAttribute('y2', o.y + (o.tickHorizontal ? (o.oy - direction * 2) / scale : shift));
      });
    }
    return changed;
  }

  // ---------- камера ----------
  const cam = { x: (px0 + px1) / 2, y: (py0 + py1) / 2, s: 0.3 };
  let W = innerWidth, H = innerHeight, DPR = Math.min(devicePixelRatio || 1, 2), hudBottom = 0, cardTop = Infinity;
  const toScreen = (x, y) => [(x - cam.x) * cam.s + W / 2, (y - cam.y) * cam.s + H / 2];
  let overviewCam = { ...cam }, focus = { x: 0, y: 0 };

  const titleViewport = window.visualViewport;
  function layoutOverviewEndLabels(scale, resumeTitle) {
    const frameWidth = (px1 - px0) * scale;
    const compact = (resumeTitle || W <= 360) && frameWidth < 180;
    if (compact) app.style.setProperty('--overview-end-width', Math.max(1, Math.floor(frameWidth - 8)) + 'px');
    else app.style.removeProperty('--overview-end-width');
    app.classList.toggle('has-compact-end-labels', compact);

    let changed = false;
    for (const { label: o, west } of endLabels) {
      let dx = 0, dy = 0;
      if (mode === 'overview' && (compact || resumeTitle)) {
        const width = o.n.offsetWidth, height = o.n.offsetHeight;
        const naturalLeft = o.x * scale + o.ox + o.ax * width / 100;
        const naturalTop = o.y * scale + o.oy + o.ay * height / 100;
        const minLeft = px0 * scale + 4, maxLeft = px1 * scale - 4 - width;
        // На титуле продолжения держим названия у городов и в пределах рамки.
        const left = resumeTitle ? Math.max(minLeft, Math.min(naturalLeft, maxLeft)) : west ? minLeft : maxLeft;
        const top = resumeTitle
          ? Math.max(py0 * scale + 4, Math.min(naturalTop, py1 * scale - 4 - height))
          : west ? py1 * scale + bottomTickOffset - 4 - height : py0 * scale + topTickOffset + 4;
        dx = (left - naturalLeft) / scale;
        dy = (top - naturalTop) / scale;
        o.w = width;
      }
      changed ||= dx !== (o.overviewDx ?? 0) || dy !== (o.overviewDy ?? 0);
      o.overviewDx = dx;
      o.overviewDy = dy;
    }
    return changed;
  }

  function layoutOverview() {
    const viewport = titleViewport?.scale <= 1.01 ? titleViewport : null;
    const visibleTop = Math.max(0, viewport?.offsetTop ?? 0);
    const visibleHeight = Math.min(H - visibleTop, viewport?.height || H);
    app.style.setProperty('--title-top', visibleTop + 'px');
    app.style.setProperty('--title-bottom', H - visibleTop - visibleHeight + 'px');
    app.style.setProperty('--title-height', visibleHeight + 'px');

    // offset* измеряет блоки без временных смещений анимации.
    const resumeTitle = mode === 'overview' && app.classList.contains('has-resume-title');
    // На титуле продолжения внешние поля нужны только для рамки и засечек.
    const verticalMargin = resumeTitle ? 18 : 30;
    const horizontalMargin = resumeTitle ? 32 : 64;
    const top = intro.offsetTop + intro.offsetHeight + verticalMargin;
    const bottom = legend.offsetTop - verticalMargin;
    const pw = px1 - px0, ph = py1 - py0;
    sO = Math.min((Math.min(W, 640) - horizontalMargin) / pw, Math.max(1, bottom - top) / ph);
    const cyScreen = (top + bottom) / 2;
    const y = (py0 + py1) / 2 - (cyScreen - H / 2) / sO;
    const tickLabelsChanged = !resumeTitle && layoutTickLabels(sO);
    const endLabelsChanged = layoutOverviewEndLabels(sO, resumeTitle);
    if (sO === overviewCam.s && y === overviewCam.y) return tickLabelsChanged || endLabelsChanged;
    overviewCam = { x: (px0 + px1) / 2, y, s: sO };
    // рамка и засечки в единицах карты (постоянные пиксели при обзоре)
    const gap = 5 / sO, tl = 6 / sO;
    neatOut.setAttribute('x', px0 - gap); neatOut.setAttribute('y', py0 - gap);
    neatOut.setAttribute('width', px1 - px0 + gap * 2); neatOut.setAttribute('height', py1 - py0 + gap * 2);
    tickEls.forEach(({ t, line }) => {
      let a;
      if (t.e === 't') a = [t.v, py0, t.v, py0 - tl];
      else if (t.e === 'b') a = [t.v, py1, t.v, py1 + tl];
      else if (t.e === 'l') a = [px0, t.v, px0 - tl, t.v];
      else a = [px1, t.v, px1 + tl, t.v];
      line.setAttribute('x1', a[0]); line.setAttribute('y1', a[1]); line.setAttribute('x2', a[2]); line.setAttribute('y2', a[3]);
    });
    return true;
  }

  function layout() {
    W = innerWidth; H = innerHeight;
    sT = Math.min(W, H * 0.75) / 340;
    layoutOverview();
    cardTop = cardEl.offsetTop;
    hudBottom = document.querySelector('.hud').getBoundingClientRect().bottom;
    anchor = null;
    labels.forEach((o) => { o.w = o.secondary || o.clamp || o.month ? o.n.offsetWidth : 0; o.tf = ''; }); lastS = 0;
    // фокус пути: центр свободной от картуша области
    const card = document.querySelector('.card__inner').getBoundingClientRect();
    if (W >= 760) focus = { x: (W - 428) / 2 - W / 2, y: 0 };
    else focus = { x: 0, y: (70 + (H - card.height - 24)) / 2 - H / 2 };
    fogCv.width = Math.round(W * DPR * 0.5); fogCv.height = Math.round(H * DPR * 0.5);
    maskCv.width = fogCv.width; maskCv.height = fogCv.height;
  }

  // В пути масштаб постоянный. Запас вокруг экрана нужен только для
  // панорамирования. При зуме рисуем исходные векторы в точном масштабе.
  let anchor;
  function moveTerrain(vw, vh, settle = false) {
    const pad = cam.s === sT ? Math.min(224, Math.round(W * .52)) : 0;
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
  let lastS = 0;
  function applyCam() {
    const vw = W / cam.s, vh = H / cam.s;
    moveTerrain(vw, vh);
    mapLight(cam.x-vw/2,cam.y-vh/2,vw,vh,cam.s);
    svg.setAttribute('viewBox', `${cam.x - vw / 2} ${cam.y - vh / 2} ${vw} ${vh}`);
    // толщина нити и стежки в пикселях; пишем в стили только когда масштаб изменился
    // (при перелёте между остановками масштаб тот же — лишние записи заставляли браузер пересчитывать стили карты в каждом кадре)
    if (cam.s !== lastS) {
      lastS = cam.s;
      const tw = 3.1 / cam.s;
      thread.style.strokeWidth = tw; threadShadow.style.strokeWidth = tw * 1.22;
      threadShadow.setAttribute('transform',`translate(${.55/cam.s} ${1.45/cam.s})`);
      thread.style.strokeDasharray = `${8.1/cam.s} ${5.1/cam.s}`;
      silk.style.strokeWidth = .82/cam.s;
      silk.style.strokeDasharray = [1.35,2.1,1.35,2.1,1.2,5.1].map(n=>n/cam.s).join(' ');
      silk.setAttribute('transform',`translate(0 ${-.46/cam.s})`);
      threadReveal.style.strokeWidth = planReveal.style.strokeWidth = 14 / cam.s;
      plateG.style.opacity = Math.max(0, Math.min(1, (sO * 2.2 - cam.s) / (sO * 1.2)));
    }
    // в пути верхняя полоса под счётчиком километров свободна от подписей
    const hudLine = mode === 'travel' ? hudBottom + 12 : -1e9;
    for (const o of labels) {
      let [sx, sy] = toScreen(o.x, o.y);
      if (o.tickShift && mode === 'overview') {
        if (o.tickHorizontal) sx += o.tickShift * cam.s;
        else sy += o.tickShift * cam.s;
      }
      if (o.overviewDx !== undefined && mode === 'overview') {
        sx += o.overviewDx * cam.s;
        sy += o.overviewDy * cam.s;
      }
      const min = o.min === 'o' ? 0 : o.min * sT, max = o.max === 'o' ? sO * 1.5 : o.max * sT;
      const outPlate = o.plate && cam.s < sO * 1.5 && (o.x < px0 + 40 || o.x > px1 - 40 || o.y < py0 + 20 || o.y > py1 - 20);
      const markerX = o.month ? (o.pinX-cam.x)*cam.s+W/2 : sx;
      const edge = (o.month || o.pin) && (markerX<16 || markerX>W-16);
      const crowded = mode === 'travel' && o.secondary && sx > -90 && sx < W + 90 && cam.s < o.clearScale;
      // У края карты не оставляем обрывки подписей и не кладём их под кнопки.
      let clipped=false;
      if(mode==='travel' && o.secondary && sx>-120 && sx<W+120 && sy>-30 && sy<H+30){
        if(!o.w) o.w=o.n.offsetWidth;
        const l=sx+o.ox+o.ax*o.w/100;
        clipped=l<10 || l+o.w>W-10 || sy<84 || (sy<177 && l+o.w>W-64) || sy>H-60 ||
          (W<760 && sy+o.oy>cardTop-20 && l+o.w>12 && l<W-12);
      }
      const hide = clipped || crowded || edge || outPlate || cam.s < min || cam.s > max || sx < -150 || sx > W + 150 || sy < -60 || sy > H + 60 || (o.lb && sy + o.oy < hudLine);
      if (o.hid !== hide) { o.hid = hide; o.n.classList.toggle('is-hidden', hide); }
      if (hide) continue;
      // подписи концов пути не уходят за край экрана: прижимаются внутрь
      let dx = 0;
      if (o.clamp || o.month) {
        if (!o.w) o.w = o.n.offsetWidth;
        const left = sx + o.ox + o.ax / 100 * o.w;
        if (left < 10) dx = 10 - left; else if (left + o.w > W - 10) dx = W - 10 - left - o.w;
      }
      const tf = `translate(${(sx + o.ox + dx).toFixed(1)}px,${(sy + o.oy).toFixed(1)}px) translate(${o.ax}%,${o.ay}%)${o.rot ? ` rotate(${o.rot}deg)` : ''}`;
      // anime.js тоже пишет transform маркерам (появление концов пути): сверяемся с тем, что стоит в стиле сейчас
      if (o.tf !== tf || o.n.style.transform !== o.tfs) { o.tf = tf; o.n.style.transform = tf; o.tfs = o.n.style.transform; }
    }
    placeNeedle();
    fogDirty = true;
  }

  // ---------- нить и игла ----------
  const state = { len: 0 };
  let current = -1, mode = 'overview';
  // Берём касательную с обеих сторон стежка. На резком изгибе игла
  // разворачивается плавно, а ушко остаётся на конце проложенной нити.
  function pose() {
    const l=Math.max(0,Math.min(TOTAL,state.len)), d=8/cam.s;
    const a=ptAt(Math.max(0,l-d)), b=ptAt(Math.min(TOTAL,l+d));
    return {p:ptAt(l),angle:Math.atan2(b.y-a.y,b.x-a.x)};
  }
  function placeNeedle() {
    const {p, angle} = pose();
    const scale = THREAD.NK / cam.s;
    let heading = angle, length = 1;
    if (state.len > lastStopLen) {
      const x = B[0] - p.x, y = B[1] - p.y;
      const distance = Math.hypot(x, y);
      const reach = 12 * scale + THREAD.NL / cam.s;
      // Перед проколом доворачиваем остриё к городу. Затем оно стоит в
      // проколе, а игла и петля укорачиваются по мере дошивания нити.
      const start = Math.min(2 * reach, lastStopToCity);
      const t = distance <= reach ? 1 : distance < start ? (start - distance) / (start - reach) : 0;
      const turn = Math.atan2(y, x) - angle;
      heading += Math.atan2(Math.sin(turn), Math.cos(turn)) * t * t * (3 - 2 * t);
      length = Math.min(1, distance / reach);
    }
    needle.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${heading * 180 / Math.PI}) scale(${scale * length} ${scale * Math.sqrt(length)})`);
  }
  let needleMotion;
  function tiltNeedle(inward) {
    needleMotion?.pause();
    const set=k=>needleIn.setAttribute('transform',`rotate(${(1-k)*-22}) scale(${k} ${.64+.36*k})`);
    if(REDUCE) {set(inward?0:1);return;}
    const o={k:inward?1:0};
    set(o.k);
    needleMotion=animate(o,{k:1-o.k,duration:inward?275:440,ease:inward?'inQuad':'outCubic',onUpdate:()=>set(o.k)});
  }
  // игла снова выходит из карты: растёт из прокола у нити.
  // Картуш появляется только теперь, когда лист остановки уже ушёл (раньше он проступал сквозь текст сцены).
  // Остановка пройдена до конца — нить сразу ведёт к следующей, без паузы на пустой карте.
  function markComplete(completed) {
    const {mk,ml}=stopMk[completed];
    MemoryAtlas.stitch(completed,mk.n,knotsEl.children[completed].querySelector('button'));
    ml.n.classList.add('is-stitched');
    ml.n.style.setProperty('--pin-shift',(ml.y<mk.y?-11:11)+'px');
  }
  function needleBack(done) {
    app.inert = false;
    if (done !== true && !btnOpen.hidden) btnOpen.focus({preventScroll:true});
    if (current < STOPS.length) {
      needle.classList.remove('is-away');
      sewMarker();
      tiltNeedle(false);
      if (current >= 0) pulse(current);
    }
    animate(cardEl, { opacity: 1, translateY: 0, duration: REDUCE ? 0 : 450, ease: 'outCubic' });
    if(done===true && mode==='travel' && current>=0 && current<STOPS.length) {
      const completed=current;
      markComplete(completed);
      departureTimer = setTimeout(()=>{
        if(current===completed && mode==='travel' && !opening && !document.querySelector('.stop')) go(completed+1, completed===FOG);
      }, REDUCE?0:570);
    }
  }
  const cardEl = document.querySelector('.card');
  function openFinale() {
    clearTimeout(finaleTimer);
    app.inert = true;
    window.FINALE.open(needleBack);
  }
  hudBar.style.width = '100%';
  hudBar.style.transformOrigin = 'left';
  let replied = false;
  function tintNeedle(len) {
    needle.classList.toggle('is-silent', len >= stopLen[FOG] && (len < stopLen[SEPTEMBER] || (!replied && len === stopLen[SEPTEMBER])));
  }
  function onReply() {
    AtlasProgress.earn('reply');
    replied = true;
    tintNeedle(state.len);
    stopMk[SEPTEMBER].mk.n.classList.remove('is-fog');
    knotsEl.children[SEPTEMBER].classList.add('has-reply');
  }
  function setLen(len) {
    state.len = len;
    needle.style.visibility = len >= TOTAL ? 'hidden' : '';
    tintNeedle(len);
    threadReveal.style.strokeDashoffset = TOTAL - len;
    const km = kmAtLen(len);
    const value = fmt(km);
    if (hudKm.textContent !== value) hudKm.textContent = value;
    hudBar.style.transform = `scaleX(${km / CONFIG.totalKm})`;
    stopMk.forEach((s, i) => s.mk.n.classList.toggle('is-passed', len >= stopLen[i] - 0.5));
  }

  // ---------- туман ----------
  const maskCv = document.createElement('canvas');
  const fctx = fogCv.getContext('2d'), mctx = maskCv.getContext('2d');
  const fogTex = makeFogTexture(256);
  let fogPattern = fctx.createPattern(fogTex, 'repeat');
  const fogBlobs = [
    { p: stopPts[7], r: 90 }, { p: stopPts[8], r: 120 }, { p: stopPts[9], r: 95 },
    { p: at((stopT[7] + stopT[8]) / 2, 10), r: 95 }, { p: at((stopT[8] + stopT[9]) / 2, -40), r: 105 },
  ];
  const fog = { density: 1 };
  // граница стран поверх тумана: отдельный чёткий слой (туман рисуется в половинном разрешении)
  const borderPath = new Path2D(M.borders.join(''));
  const bdCv = document.createElement('canvas'); bdCv.setAttribute('aria-hidden', 'true');
  bdCv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
  fogCv.after(bdCv);
  const bctx = bdCv.getContext('2d');
  let bdKey = '';
  let fogDirty = true, fogEmpty = false;

  function makeFogTexture(N) {
    const c = document.createElement('canvas'); c.width = c.height = N;
    const x = c.getContext('2d'), img = x.createImageData(N, N);
    const grid = (g) => { const a = new Float32Array(g * g); for (let i = 0; i < a.length; i++) a[i] = Math.random(); return a; };
    const oct = [4, 8, 16, 32, 64].map((g) => ({ g, a: grid(g) }));
    const sm = (t) => t * t * (3 - 2 * t);
    for (let yy = 0; yy < N; yy++) for (let xx = 0; xx < N; xx++) {
      let v = 0, amp = 0.55, tot = 0;
      for (const o of oct) {
        const fx = xx / N * o.g, fy = yy / N * o.g;
        const x0 = Math.floor(fx), y0 = Math.floor(fy), tx = sm(fx - x0), ty = sm(fy - y0);
        const i = (X, Y) => o.a[((Y % o.g) * o.g) + (X % o.g)];
        const a = i(x0, y0) + (i(x0 + 1, y0) - i(x0, y0)) * tx;
        const b = i(x0, y0 + 1) + (i(x0 + 1, y0 + 1) - i(x0, y0 + 1)) * tx;
        v += (a + (b - a) * ty) * amp; tot += amp; amp *= 0.5;
      }
      v /= tot;
      const al = Math.max(0, Math.min(1, (v - 0.32) / 0.5));
      const k = (yy * N + xx) * 4;
      img.data[k] = 240; img.data[k + 1] = 244; img.data[k + 2] = 244; img.data[k + 3] = Math.round(sm(al) * 255);
    }
    x.putImageData(img, 0, 0);
    return c;
  }

  function drawFog(time) {
    const cw = fogCv.width, ch = fogCv.height, k = cw / W;
    // Шум нужен только внутри маски. Оставляем запас у мягких краёв.
    let left = cw, top = ch, right = 0, bottom = 0;
    for (const b of fogBlobs) {
      const [sx, sy] = toScreen(b.p[0], b.p[1]), r = b.r * cam.s * 1.4;
      if (sx + r <= 0 || sx - r >= W || sy + r <= 0 || sy - r >= H) continue;
      left = Math.min(left, Math.floor((sx - r) * k));
      top = Math.min(top, Math.floor((sy - r) * k));
      right = Math.max(right, Math.ceil((sx + r) * k));
      bottom = Math.max(bottom, Math.ceil((sy + r) * k));
    }
    fctx.setTransform(1, 0, 0, 1, 0, 0);
    // тумана не видно: холст чистим один раз, а не в каждом кадре (иначе браузер перерисовывал пустой слой постоянно)
    if (right <= left || bottom <= top || fog.density <= 0.01) { if (!fogEmpty) { fctx.clearRect(0, 0, cw, ch); fogEmpty = true; } if (bdKey) { bctx.setTransform(1, 0, 0, 1, 0, 0); bctx.clearRect(0, 0, bdCv.width, bdCv.height); bdKey = ''; } return; }
    fctx.clearRect(0, 0, cw, ch); fogEmpty = false;
    fctx.save();
    fctx.beginPath(); fctx.rect(left, top, right - left, bottom - top); fctx.clip();
    if (fogDirty) {
      mctx.setTransform(1, 0, 0, 1, 0, 0); mctx.clearRect(0, 0, cw, ch);
      for (const b of fogBlobs) {
        const [sx, sy] = toScreen(b.p[0], b.p[1]); const r = b.r * cam.s * k * 1.35;
        const gr = mctx.createRadialGradient(sx * k, sy * k, 0, sx * k, sy * k, r);
        gr.addColorStop(0, 'rgba(0,0,0,.95)'); gr.addColorStop(.55, 'rgba(0,0,0,.6)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
        mctx.fillStyle = gr; mctx.fillRect(sx * k - r, sy * k - r, r * 2, r * 2);
      }
      fogDirty = false;
    }
    const tile = 150 * cam.s * k / 256;           // плитка шума ≈ 150 км
    const t = REDUCE ? 0 : time / 1000;
    const [ox, oy] = toScreen(0, 0);
    fctx.globalCompositeOperation = 'source-over';
    fctx.globalAlpha = 0.7; fctx.fillStyle = 'rgb(238,242,241)'; fctx.fillRect(0, 0, cw, ch);
    for (const [sp, al, sc] of [[6, 0.9, 1], [-4, 0.75, 1.7]]) {
      fctx.globalAlpha = al;
      fctx.setTransform(tile * sc, 0, 0, tile * sc, ox * k + t * sp * cam.s * k, oy * k + t * sp * 0.35 * cam.s * k);
      fctx.fillStyle = fogPattern; fctx.fillRect(-ox * k / (tile * sc) - 300, -oy * k / (tile * sc) - 300, cw / (tile * sc) + 600, ch / (tile * sc) + 600);
    }
    fctx.setTransform(1, 0, 0, 1, 0, 0);
    fctx.globalAlpha = fog.density;
    fctx.globalCompositeOperation = 'destination-in';
    fctx.drawImage(maskCv, 0, 0);
    fctx.restore();
    drawBorderOverFog();
  }
  function drawBorderOverFog() {
    const key = cam.x + ',' + cam.y + ',' + cam.s + ',' + fog.density.toFixed(3) + ',' + W + ',' + H;
    if (key === bdKey) return;
    bdKey = key;
    const bw = Math.round(W * DPR), bh = Math.round(H * DPR);
    if (bdCv.width !== bw || bdCv.height !== bh) { bdCv.width = bw; bdCv.height = bh; }
    bctx.setTransform(1, 0, 0, 1, 0, 0); bctx.clearRect(0, 0, bw, bh);
    if (fog.density <= 0.01) return;
    bctx.setTransform(cam.s * DPR, 0, 0, cam.s * DPR, (W / 2 - cam.x * cam.s) * DPR, (H / 2 - cam.y * cam.s) * DPR);
    bctx.lineJoin = 'round';
    bctx.globalAlpha = 0.34; bctx.strokeStyle = '#8FA2B6'; bctx.lineWidth = 8 / cam.s; bctx.setLineDash([]);
    bctx.stroke(borderPath);
    bctx.globalAlpha = 1; bctx.strokeStyle = '#1E2C40'; bctx.lineWidth = 1.6 / cam.s; bctx.setLineDash([9 / cam.s, 3 / cam.s, 2 / cam.s, 3 / cam.s]);
    bctx.stroke(borderPath);
    // оставить только там, где туман
    bctx.setTransform(1, 0, 0, 1, 0, 0); bctx.setLineDash([]);
    bctx.globalAlpha = fog.density; bctx.globalCompositeOperation = 'destination-in';
    bctx.drawImage(maskCv, 0, 0, bw, bh);
    bctx.globalCompositeOperation = 'source-over'; bctx.globalAlpha = 1;
  }
  // карта целиком под непрозрачным листом (вход, письмо, остановка, финал, развилка): туман не рисуем.
  // Раньше он рисовался всё время и отнимал кадры у анимаций этих листов
  const opaque = (n) => !!n && !n.hidden && (n.style.opacity === '' || +n.style.opacity >= 0.999);
  const mapCovered = () => opaque(document.getElementById('lock')) || opaque(document.getElementById('intro'))
    || opaque(document.querySelector('.stop')) || opaque(document.getElementById('finale')) || opaque(document.getElementById('fork'));
  function fogLoop(time) { if (!mapCovered()) drawFog(time); requestAnimationFrame(fogLoop); }

  function fogTarget(i) { return i >= 10 ? 0.22 : i === 9 ? 0.6 : 1; }

  // ---------- полёт камеры ----------
  let cameraFlight;
  function flyTo(target, duration, ease = 'inOutCubic') {
    cameraFlight?.pause();
    const from = { ...cam }, ls0 = Math.log(from.s), ls1 = Math.log(target.s);
    const o = { k: 0 };
    cameraFlight=animate(o, {
      k: 1, duration: REDUCE ? 0 : duration, ease,
      onUpdate: () => {
        const s = Math.exp(ls0 + (ls1 - ls0) * o.k);
        // центр интерполируем в экранной метрике, чтобы зум выглядел ровно
        const w = (1 / from.s - 1 / s) / ((1 / from.s - 1 / target.s) || 1);
        const kk = Math.abs(ls1 - ls0) > 0.01 ? w : o.k;
        cam.s = s; cam.x = from.x + (target.x - from.x) * kk; cam.y = from.y + (target.y - from.y) * kk;
        applyCam();
      },
    });
    return cameraFlight;
  }
  const camAtLen = (len) => { const p = ptAt(Math.max(0, Math.min(TOTAL, len))); return { x: p.x - focus.x / sT, y: p.y - focus.y / sT, s: sT }; };

  // ---------- переходы между остановками ----------
  let moving = null;
  let cardMotion;
  function updateCard(i, instant = false) {
    const s = STOPS[i];
    $('#postmark').innerHTML = Postmark.stamp(i);
    const chapters = STOPS.filter(stop => !stop.skip);
    cardMonth.textContent = s.month; cardName.textContent = s.name;
    cardCount.textContent = `Остановка ${chapters.indexOf(s) + 1} из ${chapters.length}`;
    cardTop = cardEl.offsetTop;
    if(!REDUCE && !instant) {
      cardMotion?.cancel();
      cardMotion=cardName.animate([{opacity:.25,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:340,easing:'ease-out'});
    }
    btnPrev.disabled = i <= 0; btnNext.disabled = i >= STOPS.length - 1 && !window.FINALE;
    btnOpen.hidden = !(window.STOP_PAGES && window.STOP_PAGES[i]); btnOpen.textContent = 'Открыть остановку';
    [...knotsEl.children].forEach((li, j) => { li.classList.toggle('is-passed', j <= i); li.classList.toggle('is-current', j === i); });
    stopMk.forEach((m, j) => m.mk.n.classList.toggle('is-current', j === i));
  }
  function pulse(i) {
    if (REDUCE) return;
    const ring = stopMk[i].mk.n.querySelector('i');
    animate(ring, { scale: [1, 3.4], opacity: [0.7, 0], duration: 1300, ease: 'outQuart' });
  }
  // 12 июля → 31 августа уже показаны в «Тумане». Последние 30 дней проходят на карте.
  const calendar = document.createElement('div');
  calendar.className = 'silence-calendar';
  calendar.setAttribute('aria-hidden', 'true');
  calendar.innerHTML = '<div><span></span> <small></small></div><i></i><time></time>';
  app.append(calendar);
  const counter = calendar.querySelector('span'), unit = calendar.querySelector('small'), date = calendar.querySelector('time');
  function calendarDay(day) {
    if (counter.textContent === String(day)) return;
    counter.textContent = day;
    const last = day % 10;
    unit.textContent = last === 1 ? 'день' : last >= 2 && last <= 4 ? 'дня' : 'дней';
    calendar.style.setProperty('--days', day / 80);
    date.textContent = day === 50 ? '31 августа' : (day - 50) + ' сентября' + (day === 80 ? ' 2026' : '');
  }
  let arrivalTimer, departureTimer, finaleTimer;
  function dismissCalendar() {
    clearTimeout(arrivalTimer);
    calendar.classList.remove('is-visible','is-arrived');
    labelsEl.classList.remove('in-silence');
  }
  function go(i, continueStory = false) {
    if(mode !== 'travel' || opening || document.querySelector('.stop,#finale:not([hidden]),#fork:not([hidden])')) return;
    if (cameraFlight && !cameraFlight.completed) cameraFlight.complete();
    if (i >= STOPS.length && window.FINALE) {
      if (current < STOPS.length) goFinale();
      else if (!moving) openFinale();
      return;
    }
    // В обе стороны пропускаем только август.
    while (i >= 0 && i < STOPS.length && STOPS[i].skip) i += i > current ? 1 : -1;
    if (i < 0 || i >= STOPS.length || i === current) return;
    clearTimeout(departureTimer);
    clearTimeout(finaleTimer);
    dismissCalendar();
    const crossing = current === FOG && i === SEPTEMBER && state.len < stopLen[SEPTEMBER];
    if (moving) moving.pause();
    const from = state.len, to = stopLen[i], dist = Math.abs(to - from);
    current = i;
    // карточка сразу говорит, куда едем: текст меняется в начале пути, без мигания; движется только нить
    utils.set([cardName, cardMonth, cardCount], { opacity: 1, translateY: 0 });
    MemoryAtlas.season(app,i);
    updateCard(i);
    const dur = REDUCE ? 0 : crossing ? 5400 : Math.min(2100, 650 + dist * 5.2);
    if (crossing) {
      calendarDay(50);
      calendar.classList.add('is-visible');
      labelsEl.classList.add('in-silence');
    }
    animate(fog, { density: fogTarget(i), duration: REDUCE ? 0 : 1800, ease: 'inOutSine' });
    const o = { len: from };
    const trip = animate(o, {
      len: to, duration: dur, ease: 'inOutSine',
      onUpdate: () => {
        setLen(o.len); Object.assign(cam, camAtLen(o.len)); applyCam();
        if (crossing) calendarDay(50 + Math.floor(30 * (o.len - from) / dist));
      },
      onComplete: () => {
        AtlasProgress.arrive(i);
        moving = null; settleTerrain(); pulse(i);
        if (!crossing || opening) return;
        calendarDay(80);
        calendar.classList.add('is-arrived');
        arrivalTimer = setTimeout(() => {
          dismissCalendar();
          if (continueStory && mode === 'travel' && current === SEPTEMBER && !opening && !document.querySelector('.stop')) btnOpen.click();
        }, 1550);
      },
    });
    moving = REDUCE ? null : trip;
  }

  // финал: нить дошивается от ноября до Минска (её приезд), дальше — небо со звездой (stops/finale.js)
  function finaleCard() {
    $('#postmark').innerHTML = Postmark.stamp(12);
    cardMonth.textContent = '1 января 2027'; cardName.textContent = 'Минск'; cardCount.textContent = 'Финал';
    btnPrev.disabled = false; btnNext.disabled = false;
    btnOpen.hidden = false; btnOpen.textContent = 'Открыть небо';
    [...knotsEl.children].forEach((li) => { li.classList.add('is-passed'); li.classList.remove('is-current'); });
    stopMk.forEach((m) => m.mk.n.classList.remove('is-current'));
  }
  function goFinale() {
    clearTimeout(departureTimer);
    dismissCalendar();
    if (moving) moving.pause();
    const from = state.len, dist = Math.abs(TOTAL - from);
    current = STOPS.length;
    MemoryAtlas.season(app,current);
    animate(cardName, { opacity: [1, 0], translateY: [0, -6], duration: 180, ease: 'inQuad' });
    animate([cardMonth, cardCount], { opacity: [1, 0.25], duration: 180 });
    animate(fog, { density: fogTarget(current), duration: REDUCE ? 0 : 1800, ease: 'inOutSine' });
    const o = { len: from };
    const arrival = animate(o, {
      len: TOTAL, duration: REDUCE ? 0 : Math.min(3200, 900 + dist * 6.2), ease: 'inOutSine',
      onUpdate: () => { setLen(o.len); Object.assign(cam, camAtLen(o.len)); applyCam(); },
      onComplete: () => {
        moving = null;
        settleTerrain();
        AtlasProgress.arrive(current);
        finaleCard();
        animate(cardName, { opacity: [0, 1], translateY: [8, 0], duration: 420, ease: 'outCubic' });
        animate([cardMonth, cardCount], { opacity: 1, duration: 300 });
        finaleTimer = setTimeout(() => {
          if (mode === 'travel' && current === STOPS.length) openFinale();
        }, REDUCE ? 0 : 700);
      },
    });
    moving = REDUCE ? null : arrival;
  }

  // ---------- режимы ----------
  function showOverviewUI(show, instant = false) {
    const travel = [document.querySelector('.card'), document.querySelector('.hud'), btnOverview];
    legend.inert = !show;
    if (REDUCE || instant) {
      utils.set(travel,{opacity:show?0:1,translateY:0});
      utils.set([intro,legend],{opacity:show?1:0,translateY:0});
      return;
    }
    if (show) {
      animate(travel, { opacity: 0, translateY: (el) => (el.classList.contains('card') ? 24 : 0), duration: 300, ease: 'inQuad' });
      animate([intro, legend], { opacity: [0, 1], translateY: [10, 0], duration: 600, delay: utils.stagger(80, { start: 500 }), ease: 'outCubic' });
    } else {
      animate([intro, legend], { opacity: 0, translateY: (el) => (el === intro ? -12 : 12), duration: 450, ease: 'inQuad' });
      animate(travel, { opacity: 1, translateY: 0, duration: 600, delay: utils.stagger(90, { start: 900 }), ease: 'outCubic' });
    }
  }

  // Восстановление не вызывает go(): нет перелётов, календаря и автозапуска сцен.
  let resumePending = AtlasProgress.resume;
  const savedLength = () => AtlasProgress.last === STOPS.length ? TOTAL : stopLen[AtlasProgress.last];
  function showRemainingDistance(len) {
    const remaining = Math.max(0, 1 - len / TOTAL);
    app.classList.add('has-resume-title');
    kmCount.textContent = fmt(CONFIG.totalKm * remaining);
    scaleFill.setAttribute('width', (300 * remaining).toFixed(1));
    scaleCaption.textContent = 'Осталось до Минска';
  }

  function offerResume() {
    const stop = STOPS[AtlasProgress.last];
    const label = document.createElement('p');
    label.className = 'resume-label';
    label.textContent = stop ? stop.month + ' · ' + stop.name : 'Финал · Минск';
    const restart = document.createElement('button');
    restart.type = 'button';
    restart.className = 'restart';
    restart.textContent = 'Начать заново';
    restart.onclick = () => {
      if (!confirm('Начать заново? Прогресс и настройки звука этого подарка будут удалены.')) return;
      if (AtlasProgress.reset()) location.reload();
      else alert('Не удалось удалить сохранение в этом браузере.');
    };
    btnStart.textContent = 'Продолжить путь';
    btnStart.before(label);
    btnStart.after(restart);
    legend.classList.add('returning');
    showRemainingDistance(savedLength());
  }
  function restoreMap() {
    resumePending = false;
    legend.querySelector('.resume-label').remove();
    legend.querySelector('.restart').remove();
    legend.classList.remove('returning');
    layoutOverview();
    current = AtlasProgress.last;
    const len = savedLength();
    app.classList.add('restoring');
    showOverviewUI(false, true);
    for (const i of AtlasProgress.completed) markComplete(i);
    if (AtlasProgress.has('reply')) onReply();
    MemoryAtlas.season(app, current);
    fog.density = fogTarget(current);
    if (current === STOPS.length) finaleCard();
    else updateCard(current, true);
    // Снятие временного класса не должно запускать анимации уже вставленных значков.
    for (const icon of app.querySelectorAll('.memory-pin, #postmark > svg')) icon.style.animation = 'none';
    needle.style.opacity = 1;
    setLen(len);
    Object.assign(cam, camAtLen(len));
    applyCam();
    settleTerrain();
    btnOpen.focus({preventScroll:true});
    requestAnimationFrame(() => app.classList.remove('restoring'));
  }
  function startTravel() {
    if (mode === 'travel') return;
    mode = 'travel'; app.classList.remove('is-overview'); app.classList.add('is-travel');
    if (app.classList.contains('has-compact-end-labels')) {
      endLabels.forEach(({ label }) => { label.w = label.n.offsetWidth; });
    }
    stopMk.forEach(({mk})=>{mk.n.tabIndex=0;});
    if (resumePending) return restoreMap();
    showOverviewUI(false);
    animate(needle, { opacity: 1, duration: REDUCE?0:500, delay: REDUCE?0:700 });
    const resumeTo = current < 0 ? 0 : current;
    const startLen = state.len;
    flyTo(camAtLen(startLen), REDUCE ? 0 : 1200).then(() => {
      if (mode !== 'travel') return;
      if (current < 0) go(0);
      else if (resumeTo >= STOPS.length && current===resumeTo) { btnOpen.hidden=false; }
      else if (resumeTo === current) { updateCard(resumeTo); animate(cardName, { opacity: 1, translateY: 0, duration: 1 }); }
    });
  }
  function backToOverview() {
    if (mode !== 'travel' || opening || document.querySelector('.stop,#finale:not([hidden]),#fork:not([hidden])')) return;
    clearTimeout(departureTimer);
    if (moving) moving.complete();
    clearTimeout(finaleTimer);
    dismissCalendar();
    mode = 'overview'; app.classList.add('is-overview'); app.classList.remove('is-travel');
    btnStart.textContent = 'Продолжить путь';
    showRemainingDistance(state.len);
    animate(needle, { opacity: 0, duration: REDUCE?0:300 });
    stopMk.forEach(({mk})=>{mk.n.tabIndex=-1;});
    showOverviewUI(true);
    layoutOverview();
    flyTo(overviewCam, REDUCE ? 0 : 1500);
  }

  // ---------- управление ----------
  // перед полётом игла (stops/guide.js) выходит из кнопки и протыкает Нижний Новгород
  let starting = false;
  const begin = () => {
    if (btnStart.disabled || starting || mode === 'travel' ||
        document.querySelector('#lock:not(.is-open), #intro')) return;
    if (resumePending) return startTravel();
    starting = true;
    (window.GUIDE ? window.GUIDE.sew() : Promise.resolve()).then(() => {
      starting = false;
      startTravel();
    });
  };
  btnStart.addEventListener('click', begin);
  btnOpen.addEventListener('click', () => {
    if(opening || mode !== 'travel') return;
    if (current >= STOPS.length && window.FINALE) {
      if (!moving) openFinale();
      return;
    }
    const p = window.STOP_PAGES && window.STOP_PAGES[current];
    if (p) openStop(current, p);
  });

  // Марка вырастает из прокола. Центр раскрытия и возврата — один и тот же узел.
  let opening = false, openMk = null;
  const mkCenter = i => {
    const rect=stopMk[i].mk.n.getBoundingClientRect();
    return [rect.left+rect.width/2,rect.top+rect.height/2];
  };
  function iris(root,i,closing) {
    const [x,y]=mkCenter(i);
    const reach=Math.ceil(Math.hypot(Math.max(x,W-x),Math.max(y,H-y)))+8;
    const at=r=>`circle(${r}px at ${x}px ${y}px)`;
    const frames=[{clipPath:at(closing?reach:5)},{clipPath:at(closing?5:reach)}];
    const motion=root.animate(frames,{duration:closing?540:640,
      easing:closing?'cubic-bezier(.58,.06,.36,1)':'cubic-bezier(.23,.72,.28,1)',fill:'both'});
    return motion;
  }
  function openStop(i,p) {
    if (opening) return;
    // complete() синхронно вызывает обработчик прибытия. Блокируем открытие до возврата на карту.
    opening=true;
    AtlasProgress.arrive(i);
    clearTimeout(departureTimer);
    moving?.complete();
    dismissCalendar();
    swipe=null;
    app.inert=true;
    animate(cardEl,{opacity:0,translateY:16,duration:REDUCE?0:240,ease:'inQuad'});
    const mk=stopMk[i].mk.n;
    openMk=mk;
    mk.classList.add('is-open');
    tiltNeedle(true);
    function show(){
      needle.classList.add('is-away');
      const onClose = done => {
        opening=false;
        needleBack(done);
      };
      if (i === SEPTEMBER) p.open(onClose, onReply);
      else p.open(onClose);
    }
    if(REDUCE) {show();return;}
    const [x,y]=mkCenter(i);
    const seal=document.createElement('div');
    seal.className='month-seal';
    seal.setAttribute('aria-hidden','true');
    seal.style.left=x+'px';
    seal.style.top=y+'px';
    seal.innerHTML=`<svg class="seal-rim" viewBox="0 0 200 200">
      <circle cx="100" cy="100" r="95" fill="none" stroke="#ad8053" stroke-width="1"/>
      <circle cx="100" cy="100" r="90" fill="none" stroke="#822940" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="4 5"/>
      <path d="M25 101h16m118 0h16M33 95v12m134 0V95" stroke="#b48b55" stroke-width="1.5"/>
      </svg><div class="seal-print">${Postmark.stamp(i)}</div>`;
    document.body.append(seal);
    const lift=seal.animate([
      {transform:'scale(.055) rotate(-23deg)',opacity:0},
      {transform:'scale(.13) rotate(-20deg)',opacity:1,offset:.12},
      {transform:'scale(1.035) rotate(3deg)',opacity:1,offset:.8},
      {transform:'scale(1) rotate(0)',opacity:1}
    ],{delay:170,duration:580,easing:'ease-out',fill:'both'});
    let reveal;
    StopKit.nextFx={
      open(root){
        reveal=iris(root,i,false);
        reveal.onfinish=()=>reveal.cancel();
        seal.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(1.24)'}],
          {duration:310,easing:'ease-in',fill:'both'}).onfinish=()=>seal.remove();
      },
      close(root){
        reveal?.cancel();
        seal.remove();
        const [cx,cy]=mkCenter(i);
        const back=seal.cloneNode(true);
        back.classList.add('returning');
        back.style.left=cx+'px';back.style.top=cy+'px';
        document.body.append(back);
        const shrink=back.animate([
          {opacity:0,transform:'scale(1.2) rotate(0)'},
          {opacity:1,transform:'scale(.96) rotate(0)',offset:.33},
          {opacity:1,transform:'scale(.22) rotate(-12deg)',offset:.86},
          {opacity:0,transform:'scale(.05) rotate(-15deg)'}
        ],{duration:535,easing:'ease-in-out',fill:'both'});
        shrink.onfinish=()=>back.remove();
        const fold=iris(root,i,true);
        return fold.finished;
      }
    };
    lift.onfinish=show;
  }
  // маркер «зашивается»: игла выходит, нить спиралью заливает пустой маркер
  function sewMarker() {
    const mk = openMk; openMk = null;
    if (!mk) return;
    if (REDUCE) { mk.classList.remove('is-open'); return; }
    const sv = document.createElementNS(NS, 'svg');
    sv.setAttribute('class', 'mk-sew'); sv.setAttribute('viewBox', '-6 -6 12 12');
    let d = '';
    for (let k = 0; k <= 60; k++) { const t = k / 60, a = t * Math.PI * 2 * 3.2, r = 4.4 * (1 - t); d += (k ? 'L' : 'M') + (Math.cos(a) * r).toFixed(2) + ' ' + (Math.sin(a) * r).toFixed(2); }
    const path = el('path', { d }, sv);
    mk.appendChild(sv);
    const len = path.getTotalLength();
    path.style.strokeDasharray = `${len} ${len}`; path.style.strokeDashoffset = len;
    animate(path, { strokeDashoffset: [len, 0], duration: 490, delay: 35, ease: 'outCubic', onComplete: () => { mk.classList.remove('is-open'); sv.remove(); } });
  }
  btnOverview.addEventListener('click', backToOverview);
  btnPrev.addEventListener('click', () => go(current - 1));
  btnNext.addEventListener('click', () => go(current + 1));
  STOPS.forEach((s, i) => {
    const li = document.createElement('li'); if (s.fog) li.classList.add('is-fog'); if (s.skip) li.classList.add('is-skip');
    const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', `${s.month}: ${s.name}`);
    b.addEventListener('click', () => go(i)); li.appendChild(b); knotsEl.appendChild(li);
  });
  addEventListener('keydown', (e) => {
    if (document.querySelector('.stop')) return;
    if (mode !== 'travel') { if (e.key === 'Enter' && document.activeElement === document.body) begin(); return; }
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') go(current + 1);
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') go(current - 1);
    if (e.key === 'Escape') backToOverview();
  });
  let swipe = null;
  app.addEventListener('pointerdown', (e) => { if (mode === 'travel' && !e.target.closest('button')) swipe = { x: e.clientX, y: e.clientY, t: performance.now() }; });
  app.addEventListener('pointerup', (e) => {
    if (!swipe) return;
    const ddx = e.clientX - swipe.x, ddy = e.clientY - swipe.y; swipe = null;
    const big = Math.abs(ddx) > Math.abs(ddy) ? ddx : ddy;
    if (Math.abs(big) > 40) go(current + (big < 0 ? 1 : -1));
  });
  let wheelLock = 0;
  app.addEventListener('wheel', (e) => {
    if (mode !== 'travel') return;
    const now = performance.now(); if (now < wheelLock || Math.abs(e.deltaY) < 8) return;
    wheelLock = now + 900; go(current + (e.deltaY > 0 ? 1 : -1));
  }, { passive: true });

  addEventListener('resize', () => {
    layout();
    if (mode === 'overview') Object.assign(cam, overviewCam); else Object.assign(cam, camAtLen(state.len));
    applyCam();
  });

  // ---------- бумажное зерно ----------
  (() => {
    const c = document.createElement('canvas'); c.width = c.height = 220;
    const x = c.getContext('2d'), img = x.createImageData(220, 220);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = 200 + Math.random() * 55; img.data[i] = v; img.data[i + 1] = v; img.data[i + 2] = v + 4; img.data[i + 3] = 26;
    }
    x.putImageData(img, 0, 0);
    document.querySelector('.grain').style.backgroundImage = `url(${c.toDataURL()})`;
  })();

  // ---------- шкала легенды ----------
  {
    const tg = document.querySelector('.scale__ticks');
    for (let i = 0; i <= 10; i++) el('line', { x1: i * 30, x2: i * 30, y1: i % 5 ? 4 : 0, y2: 8 }, tg);
  }

  // ---------- старт ----------
  if (resumePending) offerResume();
  layout();
  Object.assign(cam, overviewCam);
  setLen(resumePending ? savedLength() : 0);
  planReveal.style.strokeDashoffset = TOTAL;
  applyCam();
  requestAnimationFrame(fogLoop);

  function refreshOverview() {
    if (mode !== 'overview' || titleViewport?.scale > 1.01 || !layoutOverview()) return;
    lastS = 0;
    Object.assign(cam, overviewCam);
    applyCam();
  }
  titleViewport?.addEventListener('resize', refreshOverview);
  titleViewport?.addEventListener('scroll', refreshOverview);
  document.fonts?.addEventListener('loadingdone', refreshOverview);
  const titleObserver = new ResizeObserver(refreshOverview);
  titleObserver.observe(intro);
  titleObserver.observe(legend);

  utils.set([intro, legend, btnStart], { opacity: 0 });
  utils.set(endMk.map((m) => m.n), { scale: 0 });
  const cnt = { v: 0, p: 0 };
  // титул ждёт входа по слову (stops/lock.js), чтобы проиграться, когда лист раскроется
  const tl = createTimeline({ defaults: { ease: 'outCubic' }, autoplay: false });
  tl.add(intro, { opacity: [0, 1], translateY: [14, 0], duration: REDUCE ? 0 : 1100 }, 200)
    .add(legend, { opacity: [0, 1], duration: REDUCE ? 0 : 700 }, 500)
    .add(endMk[CONFIG.from === 'minsk' ? 0 : 1].n, { scale: [0, 1], duration: REDUCE ? 0 : 600, ease: 'outBack(2)' }, 700)
    .add(cnt, {
      v: CONFIG.totalKm, p: 1, duration: REDUCE ? 0 : 2600, ease: 'inOutQuart',
      onUpdate: () => {
        kmCount.textContent = fmt(cnt.v);
        scaleFill.setAttribute('width', (cnt.p * 300).toFixed(1));
        planReveal.style.strokeDashoffset = TOTAL * (1 - cnt.p);
        if (cnt.p === 1) plan.removeAttribute('mask');
      },
    }, 900)
    .add(endMk[CONFIG.from === 'minsk' ? 1 : 0].n, { scale: [0, 1], duration: REDUCE ? 0 : 600, ease: 'outBack(2)' }, 3300)
    .add(btnStart, {
      opacity: [0, 1], translateY: [8, 0], duration: REDUCE ? 0 : 600,
      onBegin: () => { btnStart.disabled = false; },
    }, 3500);
  (window.LOCK_GATE || Promise.resolve()).then(async () => {
    await document.fonts?.ready;
    refreshOverview();
    if (!resumePending && !REDUCE) { tl.play(); return; }
    utils.set([intro, legend, btnStart], { opacity:1, translateY:0 });
    btnStart.disabled = false;
    utils.set(endMk.map(m=>m.n), {scale:1});
    if (!resumePending) {
      kmCount.textContent = fmt(CONFIG.totalKm);
      scaleFill.setAttribute('width','300');
    }
    plan.removeAttribute('mask');
  });
})();

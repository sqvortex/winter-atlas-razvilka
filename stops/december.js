/* Остановка 1 — Декабрь 2025: «Первая искра» (19.12, время Лизы UTC+3).
   Она сама набирает своё первое сообщение (любые клавиши печатают её слова), отправляет — и в ответ вышивается его огонёк 🔥. */
(() => {
  'use strict';
  const { animate, utils, stagger, spring: springEase } = anime;
  const K = window.StopKit;
  const NS = 'http://www.w3.org/2000/svg';
  const svgEl = (t, a, p) => { const n = document.createElementNS(NS, t); for (const k in a) n.setAttribute(k, a[k]); p && p.appendChild(n); return n; };
  const MSG = 'Доброго вечера. Прости я психанула, если еще не снял - можно вернусь?';
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const seeded = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  // ---------- живая нить: основная прядь, вторая скрученная прядь, блик и тень; провисает под своим весом ----------
  const f1 = (n) => n.toFixed(1);
  function rope(parent, cls) {
    const g = svgEl('g', { class: 'dec-rope' + (cls ? ' ' + cls : '') }, parent);
    const parts = ['shadow', 'base', 'ply', 'hi'].map((c) => svgEl('path', { class: 'dec-rope__' + c }, g));
    let lastPath;
    return { g, set(d) { if (d === lastPath) return; lastPath = d; parts.forEach((p) => p.setAttribute('d', d)); } };
  }
  // провисание: парабола от A до B, середина опускается на sag (вниз, по гравитации), wind чуть сносит её вбок
  const hang = (ax, ay, bx, by, sag, wind = 0) => `M${f1(ax)} ${f1(ay)} Q${f1((ax + bx) / 2 + wind)} ${f1((ay + by) / 2 + sag * 2)} ${f1(bx)} ${f1(by)}`;
  const poly = (pts) => pts.length ? 'M' + pts.map((p) => f1(p[0]) + ' ' + f1(p[1])).join(' L') : '';
  // игла: ушко в (0,0), остриё смотрит по +x; нить крепится к ушку
  function needle(parent) {
    const g = svgEl('g', { class: 'dec-needle' }, parent);
    svgEl('path', { class: 'dec-needle__body', d: 'M-3.2 0 C-3.2 -1.8 2 -2 7 -1.55 L24.5 -.38 L28 0 L24.5 .38 L7 1.55 C2 2 -3.2 1.8 -3.2 0Z' }, g);
    svgEl('ellipse', { class: 'dec-needle__eye', cx: .6, cy: 0, rx: 2.3, ry: .5 }, g);
    svgEl('path', { class: 'dec-needle__shine', d: 'M5.5 -.75 L22 -.2' }, g);
    return { g, at(x, y, ang, sc = 1) { g.setAttribute('transform', `translate(${f1(x)} ${f1(y)}) rotate(${f1(ang)}) scale(${sc.toFixed(3)})`); } };
  }
  const angOf = (x0, y0, x1, y1) => Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI;
  const qPt = (a, c, b, t) => { const u = 1 - t; return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]; };

  // следы стёртой переписки: росчерки строк, затёртые ластиком (ниже — сильнее)
  function ghosts(svg) {
    const W = svg.clientWidth, H = svg.clientHeight; if (!W || !H) return;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const rnd = seeded(1912);
    const f = svgEl('filter', { id: 'decSmudge', x: '-10%', y: '-50%', width: '120%', height: '200%' }, svgEl('defs', {}, svg));
    svgEl('feTurbulence', { type: 'fractalNoise', baseFrequency: '.9', numOctaves: 2, seed: 7, result: 'n' }, f);
    svgEl('feDisplacementMap', { in: 'SourceGraphic', in2: 'n', scale: 5 }, f);
    svgEl('feGaussianBlur', { stdDeviation: '.7' }, f);
    // один фильтр на всю группу, а не на каждый росчерк: результат тот же (шум общий, в координатах листа),
    // а рисуется он один раз вместо нескольких десятков (замер: тяжёлый кадр при открытии декабря)
    const gg = svgEl('g', { filter: 'url(#decSmudge)' }, svg);
    let y = 12;
    while (y < H - 46) {
      const her = rnd() > .5, w = W * (.38 + rnd() * .38), x0 = her ? 6 : W - w - 6, lines = rnd() > .7 ? 2 : 1;
      const fade = Math.min(1, (y + 30) / (H * .9));
      for (let l = 0; l < lines; l++) {
        let d = `M${x0} ${y + l * 13}`, x = x0; const lw = l === lines - 1 ? w * (.5 + rnd() * .5) : w;
        while (x < x0 + lw) { const dx = 4 + rnd() * 7; d += ` q${dx / 2} ${(rnd() - .5) * 7} ${dx} ${(rnd() - .5) * 2}`; x += dx; if (rnd() > .86) { x += 6; d += ' m6 0'; } }
        svgEl('path', { d, class: 'dec__ghost', 'stroke-width': 1.5, opacity: (.85 - fade * .45).toFixed(2) }, gg);
      }
      svgEl('rect', { x: x0 - 8, y: y - 9, width: w + 16, height: 14 + (lines - 1) * 13, rx: 7, style: 'fill: var(--snow)', opacity: (.18 + fade * .4).toFixed(2) }, gg);
      y += 24 + (lines - 1) * 13 + rnd() * 14;
    }
  }

  // сцена 1: набор её сообщения
  function typing(el, sh) {
    const rows = ['йцукенгшщзхъ', 'фывапролджэ', 'ячсмитьбю'];
    const key = (ch, cls = '') => `<button class="dec__k${cls}" type="button" tabindex="-1">${ch}</button>`;
    el.innerHTML = `<div class="dec">
      <p class="dec__date">19 декабря 2025<span class="dot"> ·</span> <b>до этого дня — пусто</b></p>
      <p class="dec__time">16:07</p>
      <div class="dec__erased"><svg aria-hidden="true"></svg><p class="dec__cap">Всё, что было раньше, стёрлось.<br>Начнём с твоего сообщения.</p></div>
      <p class="dec__hint">Нажимай буквы или удерживай пробел</p>
      <div class="dec__draft"><p class="dec__who">Лиза · черновик</p><p class="dec__txt" aria-live="polite"></p>
        <button class="dec__send" type="button" aria-label="Отправить" disabled><svg viewBox="0 0 16 16"><path d="M8 13V3M3.5 7.5L8 3l4.5 4.5"/></svg></button></div>
      <div class="dec__kb">
        <div class="dec__row">${[...rows[0]].map((c) => key(c)).join('')}</div>
        <div class="dec__row">${[...rows[1]].map((c) => key(c)).join('')}</div>
        <div class="dec__row">${key('⇧', ' dec__k--wide')}${[...rows[2]].map((c) => key(c)).join('')}${key('⌫', ' dec__k--wide')}</div>
        <div class="dec__row">${key('123', ' dec__k--wide')}${key('пробел', ' dec__k--space')}${key(',', ' dec__k--wide')}${key('.', ' dec__k--wide')}</div>
      </div></div>`;
    const txt = el.querySelector('.dec__txt'), send = el.querySelector('.dec__send'), hint = el.querySelector('.dec__hint');
    const top = el.querySelectorAll('.dec__date, .dec__time, .dec__erased, .dec__hint'), draft = el.querySelector('.dec__draft'), kb = el.querySelector('.dec__kb');
    let n = 0, sent = false, pulse = null;
    const render = () => { txt.parentElement.style.setProperty("--typed",n/MSG.length); txt.innerHTML = `${esc(MSG.slice(0, n))}<span class="dec__caret"></span><span class="rest">${esc(MSG.slice(n))}</span>`; };
    render();
    function press(k) {
      if (sent) return;
      if (k) { k.classList.add('is-on'); setTimeout(() => k.classList.remove('is-on'), 110); }
      if (n >= MSG.length) return;
      if (n === 0) animate(hint, { opacity: 0, duration: 400 });
      n = Math.min(MSG.length, n + 2 + Math.floor(Math.random() * 3));
      render();
      if (n >= MSG.length) {
        send.disabled = false; send.classList.add('is-ready');
        if (!K.REDUCE) pulse = animate(send, { scale: [1, 1.12, 1], duration: 1100, loop: true, ease: 'inOutSine' });
      }
    }
    let hold;
    const stopHold=()=>{clearTimeout(hold);kb.classList.remove('holding');};
    kb.addEventListener('pointerdown',e=>{
      const key=e.target.closest('.dec__k');
      if(!key||!e.isPrimary)return;
      e.preventDefault();press(key);
      if(!key.classList.contains('dec__k--space'))return;
      key.setPointerCapture(e.pointerId);
      kb.classList.add('holding');
      const repeat=()=>{
        if(sent||n>=MSG.length||!el.isConnected)return stopHold();
        press(key);hold=setTimeout(repeat,115);
      };
      hold=setTimeout(repeat,340);
    });
    ['pointerup','pointercancel','lostpointercapture'].forEach(evt=>kb.addEventListener(evt,stopHold));
    kb.addEventListener('click',e=>{
      const key=e.target.closest('.dec__k');
      if(key && e.detail===0) press(key);
    });
    const onKey = (e) => {
      if(e.metaKey||e.ctrlKey||e.altKey||e.target.closest?.('button') && e.key!=='Backspace')return;
      if (!el.isConnected) return document.removeEventListener('keydown', onKey);
      if (e.key === 'Enter' && n >= MSG.length) { e.preventDefault(); return doSend(); }
      if (e.key.length === 1 || e.key === 'Backspace') { e.preventDefault(); press(null); }
    };
    document.addEventListener('keydown', onKey);
    function doSend() {
      if (sent || n < MSG.length) return; sent = true;
      AtlasProgress.earn('sent');
      stopHold(); if (pulse) pulse.pause();
      document.removeEventListener('keydown', onKey);
      animate(kb, { translateY: [0, kb.offsetHeight + 20], opacity: [1, 0], duration: K.REDUCE ? 0 : 500, ease: 'inCubic' });
      animate(top, { opacity: 0, duration: K.REDUCE ? 0 : 400 });
      animate(send, { opacity: 0, scale: .6, duration: 300 });
      // черновик улетает вверх — на его место встанет отправленное сообщение следующей сцены
      animate(draft, { translateY: -(draft.getBoundingClientRect().top - el.getBoundingClientRect().top - 90), duration: K.REDUCE ? 0 : 750, delay: K.REDUCE ? 0 : 250, ease: 'inOutCubic',
        onComplete: () => sh.advance() });
    }
    send.addEventListener('click', doSend);
    utils.set([...top, draft, kb], { opacity: 0 });
    return {
      theme: 'day',
      enter() {
        // Светлый лист сохраняется до сцены полуночи.
        sh.root.classList.remove('on-photo', 'is-night'); sh.snow.set(0.15, true);
        requestAnimationFrame(() => ghosts(el.querySelector('.dec__erased svg')));
        K.reveal([...top], 150, 220);
        animate([draft, kb], { opacity: [0, 1], translateY: [16, 0], duration: K.REDUCE ? 0 : 600, delay: stagger(150, { start: K.REDUCE ? 0 : 1000 }), ease: 'outCubic' });
      },
      leave(){stopHold();pulse?.pause();document.removeEventListener('keydown',onKey);}
    };
  }

  // сцена 2: отправлено — прилетает его 🔥 и садится реакцией; через паузу этот же огонёк растёт к центру листа
  // и становится вышивкой: та же игла кладёт крупные стежки по контуру, гладь проступает за ней.
  // Потом нить от огонька уходит за край, и лист едет за ней в 31 декабря — без жеста.
  const FLAME = 'M0 78 C-40 78 -60 50 -56 16 C-53 -10 -38 -26 -32 -52 C-20 -40 -16 -26 -16 -14 C-6 -40 6 -70 2 -104 C40 -80 60 -40 56 6 C53 48 36 78 0 78 Z';
  const CORE = 'M0 70 C-20 70 -30 54 -28 36 C-26 22 -16 12 -12 -4 C-2 6 4 16 4 26 C10 20 12 12 12 4 C24 18 26 40 22 52 C18 64 10 70 0 70 Z';
  let flameN = 0, threadY = 0; // threadY — где нить уходит за правый край; на следующем экране она входит слева на той же высоте
  // живой огонёк (реакция): тёплые цвета, два слоя дрожат с разным ритмом. parent — svg или группа внутри svg
  function flameLayers(parent, defs) {
    const id = 'decLf' + (++flameN);
    const g1 = svgEl('linearGradient', { id: id + 'o', x1: 0, y1: 1, x2: 0, y2: 0 }, defs);
    svgEl('stop', { offset: '0', 'stop-color': '#C8243A' }, g1); svgEl('stop', { offset: '.55', 'stop-color': '#EE5B2F' }, g1); svgEl('stop', { offset: '1', 'stop-color': '#F7A23B' }, g1);
    const g2 = svgEl('linearGradient', { id: id + 'c', x1: 0, y1: 1, x2: 0, y2: 0 }, defs);
    svgEl('stop', { offset: '0', 'stop-color': '#F68A2E' }, g2); svgEl('stop', { offset: '1', 'stop-color': '#FFE08A' }, g2);
    const outer = svgEl('g', { class: 'dec-lf__o' }, parent); svgEl('path', { d: FLAME, fill: `url(#${id}o)` }, outer);
    const core = svgEl('g', { class: 'dec-lf__c' }, parent); svgEl('path', { d: CORE, fill: `url(#${id}c)` }, core);
    const loops = [];
    if (!K.REDUCE) {
      loops.push(animate(outer, { scaleY: [1, 1.07, .96, 1.04, 1], skewX: [0, -3, 2, -1, 0], duration: 1400, loop: true, ease: 'inOutSine' }));
      loops.push(animate(core, { scaleY: [1, .9, 1.1, .95, 1], scaleX: [1, 1.05, .95, 1.03, 1], duration: 900, loop: true, ease: 'inOutSine' }));
    }
    return { stop: () => loops.forEach((l) => l.pause()) };
  }
  function liveFlame() {
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '-64 -112 128 196'); svg.setAttribute('class', 'dec-lf'); svg.setAttribute('aria-hidden', 'true');
    const f = flameLayers(svg, svgEl('defs', {}, svg));
    return { svg, stop: f.stop };
  }

  function flame(el, sh) {
    el.innerHTML = `<div class="dec dec2">
      <p class="dec__date">19 декабря 2025</p>
      <div class="dec2__sent"><p>${esc(MSG)}</p><small>16:07 · отправлено</small><span class="dec2__react"></span></div>
      <div class="dec2__sky"><svg aria-hidden="true" viewBox="-200 -150 400 300"></svg><p class="dec2__reply">Влад<b>ответил огоньком</b></p></div>
      <div class="dec2__after"><h2>Так всё и началось</h2><p>Ты просилась обратно на&nbsp;сервер. А&nbsp;вернулась ко&nbsp;мне.</p></div></div>
      <svg class="dec2__trace" aria-hidden="true"></svg>`;
    const svg = el.querySelector('.dec2__sky svg'), trace = el.querySelector('.dec2__trace'), rnd = seeded(2025);
    const defs = svgEl('defs', {}, svg);
    const dots = [];
    for (let i = 0; i < 60; i++) { const r = 80 + rnd() * 110, a = rnd() * Math.PI * 2, m = rnd();
      dots.push(svgEl('circle', { cx: Math.cos(a) * r * 1.15, cy: Math.sin(a) * r * .8 - 10, r: m > .9 ? 1.6 : m > .6 ? 1 : .6, fill: '#B46A34', opacity: 0, 'data-o': m > .6 ? .48 : .28 }, svg)); }
    // гладь: параллельные косые стежки внутри контура (через clipPath); проявляются за иглой
    const ART = 'translate(0 30) scale(.88)';
    const art = svgEl('g', { transform: ART }, svg);
    const rowsF = [], rowsC = [];
    function satin(id, d, color, angle, step, y0, y1, out) {
      const cp = svgEl('clipPath', { id }, defs); svgEl('path', { d }, cp);
      const g = svgEl('g', { 'clip-path': `url(#${id})`, stroke: color, 'stroke-linecap': 'round' }, art);
      const tan = Math.tan(angle * Math.PI / 180);
      for (let y = y1; y >= y0; y -= step) {
        const ln = svgEl('line', { x1: -80, y1: (y + 80 * tan).toFixed(2), x2: 80, y2: (y - 80 * tan).toFixed(2), 'stroke-width': 1.75, opacity: 0 }, g);
        out.push({ ln, y, o: .8 + rnd() * .2, on: false });
      }
    }
    satin('decFlame', FLAME, '#B0213A', 28, 2.6, -150, 150, rowsF);
    satin('decCore', CORE, '#E9853C', -24, 2.4, -60, 120, rowsC);
    const outline = svgEl('path', { d: FLAME, fill: 'none', stroke: 'none' }, art);
    // крупные стежки по контуру — та же живая нить, что и в ночи 31.12
    const stG = svgEl('g', {}, art);
    const live = svgEl('g', {}, svg);              // огонёк-реакция, который растёт к центру
    const top = svgEl('g', { transform: ART }, svg);
    const ndl = needle(top); utils.set(ndl.g, { opacity: 0 });

    const reply = el.querySelector('.dec2__reply'), after = [...el.querySelectorAll('.dec2__after > *')], sentEl = el.querySelector('.dec2__sent');
    const react = el.querySelector('.dec2__react');
    utils.set([reply, ...after, react], { opacity: 0 });
    const lfs = [], timers = [];
    const at = (fn, ms) => timers.push(setTimeout(fn, K.REDUCE ? 0 : ms));
    const D = K.REDUCE ? 0 : 1;
    let pillFlame = null;

    // 1) огонёк летит снизу справа (с «его» стороны) и садится реакцией под сообщением: маленькая пружина,
    //    вместе с посадкой — подпись «ответил огоньком»
    function flyReaction() {
      const lf = liveFlame(); lfs.push(lf); react.appendChild(lf.svg); pillFlame = lf;
      const fly = liveFlame(); lfs.push(fly); fly.svg.classList.add('dec-lf--fly'); el.appendChild(fly.svg);
      const er = el.getBoundingClientRect(), rr = react.getBoundingClientRect();
      const tx = rr.left - er.left + 12, ty = rr.top - er.top + 2;
      const sx = er.width - 70, sy = er.height * .62;
      utils.set(fly.svg, { left: 0, top: 0, translateX: sx, translateY: sy, scale: 2.4, opacity: 0 });
      animate(fly.svg, { opacity: [0, 1], duration: 200 * D });
      animate(fly.svg, { translateX: [sx, sx - 60, tx], translateY: [sy, sy - 160, ty], scale: [2.4, 1.6, 1], duration: 900 * D, ease: 'inOutCubic',
        onComplete: () => {
          fly.stop(); fly.svg.remove();
          utils.set(react, { opacity: 1 });
          animate(react, K.REDUCE ? { scale: 1, duration: 0 } : { scale: [.4, 1], ease: springEase({ mass: 1, stiffness: 260, damping: 11 }) });
          animate(reply, { opacity: [0, 1], translateY: [6, 0], duration: 600 * D, ease: 'outCubic' });
          try { navigator.vibrate && navigator.vibrate(10); } catch (e) { /* нет вибро — не страшно */ }
        } });
    }

    // 2) этот же огонёк растёт к центру листа (0,9 с, ease-out)
    function grow() {
      const ctm = svg.getScreenCTM(); if (!ctm) return;
      const fr = pillFlame.svg.getBoundingClientRect();
      const pt = svg.createSVGPoint(); pt.x = fr.left + fr.width / 2; pt.y = fr.top + fr.height / 2;
      const p = pt.matrixTransform(ctm.inverse());
      const s0 = (fr.height / 196) / ctm.a;                 // размер огонька в реакции, в единицах неба
      const f = flameLayers(live, defs); lfs.push(f);
      const o = { x: p.x, y: p.y + 14 * s0, s: s0 };
      const put = () => live.setAttribute('transform', `translate(${o.x.toFixed(2)} ${o.y.toFixed(2)}) scale(${o.s.toFixed(4)})`);
      put();
      utils.set(pillFlame.svg, { opacity: 0 });
      animate(react, { scale: .6, opacity: 0, duration: 320 * D, ease: 'inQuad' });
      animate(o, { x: 0, y: 30, s: .88, duration: 900 * D, ease: 'outCubic', onUpdate: put, onComplete: put });
    }

    // 3) игла кладёт 7 крупных стежков по контуру; гладь проступает за ней, живой огонёк уступает вышивке
    function embroider() {
      const N = 240, Lo = outline.getTotalLength(), P = [];
      for (let i = 0; i <= N; i++) { const q = outline.getPointAtLength(Lo * i / N); P.push([q.x, q.y]); }
      // самая верхняя точка контура: до неё гладь растёт снизу вверх, после — проступает ядро
      let peak = 0; P.forEach((q, i) => { if (q[1] < P[peak][1]) peak = i; });
      const minY = []; P.forEach((q, i) => { minY[i] = i ? Math.min(minY[i - 1], q[1]) : q[1]; });
      const NS_ = 7, seg = N / NS_, sts = [];
      for (let k = 0; k < NS_; k++) sts.push({ a: Math.round(k * seg), b: Math.round(k * seg + seg * .74), r: rope(stG, 'dec-rope--big') });
      rowsC.sort((a, b) => a.y - b.y);
      const showRow = (r) => { if (r.on) return; r.on = true; animate(r.ln, { opacity: r.o, duration: 160 * D }); };
      const S = { i: 0 };
      const step = () => {
        const i = Math.min(N, S.i), fi = Math.floor(i);
        let gap = true;
        sts.forEach((t) => {
          if (i <= t.a) { t.r.set(''); return; }
          const e = Math.min(i, t.b);
          if (i <= t.b) gap = false;
          t.r.set(poly(P.slice(t.a, Math.floor(e) + 1)));
        });
        const q = P[fi], q2 = P[Math.min(N, fi + 2)], q0 = P[Math.max(0, fi - 2)];
        ndl.at(q[0], q[1], angOf(q0[0], q0[1], q2[0], q2[1]), 1.5 * (gap ? .88 : 1));
        utils.set(ndl.g, { opacity: gap ? .5 : 1 });
        const yTop = minY[Math.min(fi, peak)];
        rowsF.forEach((r) => { if (r.y >= yTop - 6) showRow(r); });
        if (fi >= peak) { const k = (fi - peak) / (N - peak), n = Math.ceil(rowsC.length * k); for (let j = 0; j < n; j++) showRow(rowsC[j]); }
      };
      const DUR = 2600;
      animate(ndl.g, { opacity: [0, 1], duration: 200 * D });
      animate(live, { opacity: [1, 0], duration: DUR * D, ease: 'inQuad' });
      return animate(S, { i: N, duration: DUR * D, ease: 'inOutSine', onUpdate: step, onComplete: () => { step(); rowsF.concat(rowsC).forEach(showRow); } });
    }

    // 4) нить от огонька уходит за правый край; лист едет за ней в 31 декабря
    function leave() {
      const er = el.getBoundingClientRect(), W = er.width, H = er.height, ctm = svg.getScreenCTM(), b = outline.getPointAtLength(0);
      const pt = svg.createSVGPoint();
      // низ огонька (начало контура) в координатах сцены
      pt.x = b.x * .88; pt.y = b.y * .88 + 30;
      const sp = pt.matrixTransform(ctm);
      const P0 = [sp.x - er.left, sp.y - er.top];
      threadY = Math.min(H - 150, Math.max(H * .45, P0[1] + 36));
      const P1 = [W + 48, threadY], C = [P0[0] + (W - P0[0]) * .45, Math.max(P0[1], threadY) + 46];
      trace.setAttribute('viewBox', `0 0 ${W} ${H}`);
      const r = rope(trace), n2 = needle(trace);
      utils.set(ndl.g, { opacity: 0 });
      const st = { t: 0 };
      const draw = () => {
        const pts = []; for (let k = 0; k <= 24; k++) pts.push(qPt(P0, C, P1, st.t * k / 24));
        r.set(poly(pts));
        const a = qPt(P0, C, P1, st.t), a2 = qPt(P0, C, P1, Math.min(1, st.t + .02));
        n2.at(a[0], a[1], angOf(a[0], a[1], a2[0], a2[1]), 1.45);
      };
      draw();
      return animate(st, { t: 1, duration: 1300 * D, ease: 'inOutSine', onUpdate: draw, onComplete: draw }).then(() => n2.g.remove());
    }

    return {
      theme: 'day',
      enter() {
        sh.snow.set(0.15, true);
        animate(sentEl, { opacity: [0, 1], duration: 300 * D });
        animate(dots, { opacity: (t) => +t.dataset.o, duration: 900 * D, delay: stagger(12 * D, { start: 1200 * D, from: 'random' }) });
        at(flyReaction, 1000);                       // посадка ~1,9 с
        at(grow, 1900 + 600);                        // пауза 0,6 с после посадки
        at(() => embroider().then(() => {
          K.reveal(after, 200, 500);
          // пауза на чтение, потом нить уходит за край и лист едет за ней
          at(() => leave().then(() => {
            animate(el, { translateX: [0, -el.offsetWidth], duration: 1200 * D, ease: 'inOutCubic',
              onComplete: () => { el.style.opacity = 0; sh.advance(); } });
          }), 2600);
        }), 1900 + 600 + 700);
      },
      leave() { timers.forEach(clearTimeout); lfs.forEach((l) => l.stop && l.stop()); },
    };
  }

  // 31 декабря, 10:47. Фрагмент голосового 286226 и сообщения 286227–28.
  function saved(el, sh) {
    el.innerHTML = `<div class="scene__pad dec-save"><article>
      <p class="dec__date">31 декабря 2025</p>
      <div class="ds-note">
        <p class="ds-label">Влад · 10:47</p>
        <div class="ds-player"></div>
      </div>
      <div class="ds-answer">
        <svg viewBox="0 0 340 94" aria-hidden="true">
          <defs><radialGradient id="ds-halo"><stop stop-color="#ffce65" stop-opacity=".76"/><stop offset="1" stop-color="#ffd479" stop-opacity="0"/></radialGradient></defs>
          <circle class="ds-light" cx="70" cy="47" r="44" fill="url(#ds-halo)"/>
          <path class="ds-trail" pathLength="1" d="M-120 58 Q-43 0 45 70 C89 107 128 15 71 13 C24 12 26 104 105 67 Q129 54 156 59"/>
          <g class="ds-gold" stroke="#996119" stroke-linejoin="round">
            <path fill="#f3bd55" d="M70 25 76 40 93 41 80 52 84 68 70 59 56 68 60 52 47 41 64 40Z"/>
            <path d="M70 25V47L47 41 64 40ZM70 47 93 41 80 52 84 68ZM70 47 56 68 70 59Z" fill="#fff0b0" stroke="none"/>
            <path d="M70 29V47L51 42M70 47 89 42M70 47 59 64M70 47 81 64" fill="none" stroke="#c28b32" stroke-width=".8"/>
          </g>
        </svg>
        <div class="ds-slip"><p class="ds-label">Лиза · 10:47</p>Они в избранном<br>:D</div>
      </div>
      <div class="ds-reflection"><p>Помнишь, ты сохраняла мои голосовые в избранное?</p>
        <p>Кажется, спустя год я сделал то же самое. Только сохранил <em>немного больше.</em></p></div>
    </article></div>`;
    const clip = K.voice({src:'media/dec/saved', dur:8.52, time:'Фрагмент',
      words:[['…день',.20],['помнишь,',.36],['а',1.31],['завтра',1.38],['не',1.66],['помнишь,',1.8],
        ['а',3.3],['голосовые',3.62],['сообщения',4.26],['через',5.49],['месяц',5.72],['послушал',6.1],
        ['и',7.46],['опять',7.6],['помнишь…',7.92]]});
    el.querySelector('.ds-player').append(clip.el);
    const bars = document.createElement('div');
    bars.className='ds-wave'; bars.setAttribute('aria-hidden','true');
    const heights=[13,82,82,77,66,23,12,12,57,72,75,79,70,53,17,36,14,15,14,14,100,77,15,45,85,67,74,84,75,81,90,13,12,32,83,83,71,60,75,72,81,38,14,14,14,14,16,89,97,76,86,57];
    for(const n of heights){
      const bar=document.createElement('i');bar.style.height=n+'%';bars.append(bar);
    }
    const body=clip.el.querySelector('.voice__body');
    body.prepend(bars);
    const caption=body.querySelector('.voice__sub');
    el.querySelector('.ds-note').append(caption);
    const {audio}=clip;
    let timer, done=false, disposed=false;
    const reveal=()=>{
      if(disposed || done) return;
      done=true;
      el.classList.add('ds-saved');
      timer=setTimeout(()=>{if(!disposed)sh.showNext('К полуночи');},K.REDUCE?0:2250);
    };
    const later=(ms)=>{
      if(done||disposed)return;
      clearTimeout(timer);
      timer=setTimeout(reveal,ms);
    };
    audio.addEventListener('timeupdate',()=>{
      const end=audio.currentTime/8.52*heights.length;
      for(let i=0;i<heights.length;i++)bars.children[i].style.backgroundColor=i<end?'var(--thread)':'';
    });
    audio.addEventListener('playing',()=>later(10500));
    audio.addEventListener('pause',()=>later(550));
    audio.addEventListener('waiting',()=>later(1800));
    clip.onEnd=reveal;
    return {
      theme:'day',
      enter(){
        sh.snow.set(.09,true);
        if(K.REDUCE)reveal();else later(3400);
      },
      leave(){
        disposed=true;
        clearTimeout(timer);
        clip.onEnd=null;
        clip.pause();
      }
    };
  }

  // Утверждённый прототип «Первый стежок». Карта остаётся в основном документе.
  function firstStitch(el, sh) {
    const frame = document.createElement('iframe');
    frame.className = 'first-stitch-frame';
    frame.title = 'Первый стежок';
    frame.setAttribute('scrolling','no');
    el.appendChild(frame);
    const origin = location.origin === 'null' ? '*' : location.origin;
    let active = false;
    const receive = (e) => {
      if (!active || sh.closed || e.source !== frame.contentWindow ||
          (origin !== '*' && e.origin !== origin) || e.data?.channel !== 'first-stitch') return;
      if (e.data.type === 'slide') sh.root.classList.add('first-stitch-map');
      if (e.data.type === 'done') sh.advance();
    };
    return {
      theme: 'day',
      enter() {
        active = true;
        window.THREAD?.yieldScene();
        sh.root.classList.remove('on-photo','is-night');
        sh.root.classList.add('first-stitch-active');
        sh.snow.stop();
        window.addEventListener('message',receive);
        frame.src = 'stops/first-stitch.html?v=26';
      },
      leave() {
        active = false;
        window.removeEventListener('message',receive);
        frame.contentWindow?.postMessage({channel:'first-stitch',type:'dispose'},origin);
      }
    };
  }

  function open(onClose) {
    const sh = K.Shell({ title: 'Декабрь 2025', steps: 4, onClose });
    K.run(sh, [typing, flame, saved, firstStitch]);
  }
  window.STOP_PAGES[0] = { open };
})();

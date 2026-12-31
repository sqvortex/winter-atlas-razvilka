/* Финал «Небо над Минском».
   С карты (после ноября) сначала мост: 5 карточек с цифрами года, в собственном темпе.
   В полночь 1.01.2027 (UTC+3) соединяется нить. К «Нашей звезде IV» ведёт кнопка.
   Лиза касается неба, и нити из двух окон сплетаются в звезду. Дальше — письмо.
   Письмо: без файлов — текст на бумаге; с файлами из media/final/letter.js — фото письма от руки и голос. */
(() => {
  'use strict';
  const { animate } = anime;
  const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MIDNIGHT = new Date('2027-01-01T00:00:00+03:00').getTime(); // одна полночь для Минска и Нижнего Новгорода
  const isNight = () => Date.now() >= MIDNIGHT;

  const LETTER = {
    hi: 'Котёнок,',
    body: [
      'Помнишь, в прошлую новогоднюю ночь ты написала, что тебе не с кем праздновать? Я тогда ответил тебе всего двумя словами: «Тоже грустно». В этот раз мне захотелось сказать тебе немного больше.',
      'В этом году мне было очень хорошо с тобой. Я радовался твоим сообщениям, нашим звонкам и тому, что вечером мы снова проведём время вместе. Мне безумно нравилось, как мы постоянно прикалывались друг над другом, смеялись и могли часами разговаривать обо всём. Даже когда мы оба уже засыпали, всё равно не хотелось завершать звонок.',
      'Мне было очень легко с тобой. Я мог рассказывать тебе о чём угодно, делиться своими мыслями и просто быть собой. Для меня это очень много значило.',
      'Пока я собирал эту карту, я столько раз улыбался, перечитывая наши сообщения. Вспоминал, как мы представляли, что обнимаем друг друга, как строили наш дом в Майнкрафте и как радостно мне было снова увидеть твоё «привет». Столько маленьких моментов, которые до сих пор вызывают у меня очень тёплые чувства.',
      'Мне очень хотелось сохранить их и поделиться ими с тобой. Спасибо тебе за всё то время, которое мы провели вместе. Оно действительно безумно ценно для меня.',
      'Я хочу пожелать тебе, чтобы в новом году у тебя всё получалось. Чтобы ты меньше уставала, чаще улыбалась и чтобы в твоей жизни было как можно больше дней, которые тебе самой захочется вспоминать.',
      'С Новым годом, котёнок.',
    ],
    sign: 'Владик.',
  };

  // Цифры года — только проверенные: Конспект\*.md, «Итоговая таблица.md», app.js (1 077 км по гаверсинусу).
  // 31 044 — сообщения в экспортах Telegram 19.12.2025 16:07 – 23.11.2026 17:14 (UTC+3), без дублей по id+дате.
  const FACTS = [
    { n: 1077, unit: 'км', cap: 'от Нижнего Новгорода до&nbsp;Минска по&nbsp;прямой', photo: 'media/final/zakat.jpg', r: -3 },
    { n: 31044, unit: 'сообщения', cap: 'с 19 декабря 2025 по&nbsp;23&nbsp;ноября 2026', photo: 'media/final/leto.jpg', r: 2.5 },
    { n: 28, unit: 'утренних пожеланий', cap: 'от тебя в&nbsp;апреле', photo: 'media/final/april-morning.png', r: -2.5 },
    { n: 80, unit: 'дней тумана', cap: 'с 12 июля по&nbsp;30&nbsp;сентября. Первой «привет» написала ты' },
    { t: '8 ч 2 мин', unit: 'на звонке', cap: 'самый длинный разговор, 17&nbsp;ноября', photo: 'media/final/sviter.jpg', r: -2 },
  ];
  const fmtN = (v) => String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202F');

  const grainURL = window.atlasGrainURL;

  let root = null, ui = null;

  function build() {
    root = document.createElement('div');
    root.id = 'finale'; root.hidden = true; root.tabIndex = -1;
    root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-labelledby', 'fnH');
    root.innerHTML = `
      <div class="fn-grain" aria-hidden="true"></div>
      <button class="fn-close" type="button" aria-label="Вернуться к карте"><svg viewBox="0 0 24 24"><path d="M14.5 5.5 8 12l6.5 6.5"/></svg></button>
      <section class="fn-bridge" hidden aria-live="polite">
        <div class="fn-bcards"></div>
        <button class="fn-btn fn-bnext" type="button" hidden disabled>Дальше</button>
        <ol class="fn-bdots" aria-hidden="true">${FACTS.map(() => '<li></li>').join('')}</ol>
      </section>
      <main class="fn-page">
        <section class="fn-wait" hidden>
          <header class="fn-head"><h1 id="fnH"></h1><p class="fn-sub"></p></header>
          <canvas class="fn-thread" aria-hidden="true"></canvas>
          <div class="fn-count" role="timer"><span></span><span></span></div>
          <p class="fn-promise">В полночь нить соединится.</p>
          <button type="button" class="fn-next" hidden disabled>Продолжить путь</button>
        </section>
        <div class="iv-stage"><canvas aria-label="Две красные нити из окон Минска и Нижнего Новгорода сплетаются в звезду"></canvas>
<button class="iv-start" type="button" disabled aria-label="Коснись звезды"></button>
<button class="iv-again" type="button" aria-label="Смотреть сначала" hidden><svg viewBox="0 0 24 24"><path d="M4 10a8.6 8.6 0 1 1 1 7M4 4v6h6"/></svg></button>
</div><footer class="fn-foot" aria-live="polite"></footer>
      </main>
      <div class="fn-letter" role="dialog" aria-modal="true" aria-label="Новогоднее письмо" hidden inert aria-hidden="true">
        <div class="fn-veil"></div>
        <article class="fn-sheet" role="document" aria-label="Письмо">
          <div class="fn-grain" aria-hidden="true"></div>
          <div class="fn-lmedia"></div>
          <p class="fn-hi">${LETTER.hi}</p>
          <div class="fn-lvoice"></div>
          ${LETTER.body.map((p,i) => `<p${i===LETTER.body.length-1 ? ' class="fn-love"' : ''}>${p}</p>`).join('')}
          <p class="fn-sign">${LETTER.sign}</p>
          <button class="fn-sheet-close" type="button">Закрыть письмо</button>
        </article>
      </div>`;
    document.body.appendChild(root);
    const g = grainURL();
    root.querySelectorAll('.fn-grain').forEach((n) => { n.style.backgroundImage = `url(${g})`; });

    ui = {
      h: root.querySelector('#fnH'), sub: root.querySelector('.fn-sub'), foot: root.querySelector('.fn-foot'),
      letter: root.querySelector('.fn-letter'), veil: root.querySelector('.fn-veil'), sheet: root.querySelector('.fn-sheet'),
      wait: root.querySelector('.fn-wait'), thread: root.querySelector('.fn-thread'), stage: root.querySelector('.iv-stage'),
      count: root.querySelector('.fn-count'), days: root.querySelector('.fn-count span'), clock: root.querySelector('.fn-count span:last-child'),
      caption: root.querySelector('.fn-promise'), next: root.querySelector('.fn-next'),
      bridge: root.querySelector('.fn-bridge'), bcards: root.querySelector('.fn-bcards'), bdots: [...root.querySelectorAll('.fn-bdots li')],
      bnext: root.querySelector('.fn-bnext'),
      page: root.querySelector('.fn-page'),
    };
    root.querySelector('.fn-close').addEventListener('click', close);
    root.querySelector('.fn-sheet-close').addEventListener('click', closeLetter);
    ui.bnext.addEventListener('click', () => {
      if (bridgeOn && !ui.bnext.disabled) nextFact();
    });
    ui.bnext.addEventListener('keydown', e => { if (e.repeat && ['Enter',' '].includes(e.key)) e.preventDefault(); });
    ui.next.addEventListener('click', enterSky);
    document.addEventListener('visibilitychange', () => syncThread(true));
    addEventListener('pageshow', () => syncThread(true));
    motion.addEventListener('change', () => syncThread());
    new ResizeObserver(() => { lastMinute = null; syncThread(); }).observe(ui.thread);
    letterMedia();
    ui.veil.addEventListener('click', closeLetter);
    addEventListener('keydown', (e) => { if (!root.hidden && !document.querySelector('#fork:not([hidden])') && e.key === 'Escape') { e.stopPropagation(); ui.letter.classList.contains('is-open') ? closeLetter() : close(); } }, true);
  }

  const ease = (a, b, x) => {
    const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
  // Не пересчитываем скрутку и ворс на каждом кадре. Координата s закреплена
  // за материалом: при натяжении волокна движутся вместе с изгибом.
  function makeFibers(half) {
    const fibers = [];
    function add(i, radius, phase, color, size, front = false, hair = false) {
      const seed = i * 27.31, core = i < 12;
      const join = Math.round((core ? 3 : 7) * Math.sin(seed));
      const reach = core ? 3 + 3 * Math.cos(seed) : -2 + 1.8 * Math.cos(seed);
      const points = [];
      for (let k = -half; k <= half; k++) {
        const tip = Math.abs(k - join);
        const s = k * 1.09;
        const angle = s * .233 + .39 * Math.sin(s * .109) + phase;
        if (front && Math.cos(angle) < .24) { points.push(null); continue; }
        let offset = -radius * Math.sin(angle);
        offset += .13 * Math.sin(.88 * s + seed) + .11 * Math.sin(s * .55 - seed);
        if (hair) offset += 2.45 * Math.sin(s * .079 + seed) ** 15;
        const spread = (core ? .49 : 2.4) * (i % 7 - 3) + .9 * Math.sin(seed + tip * .29);
        const loose = ease(18, 0, tip) * (spread - offset * .85);
        const shift = (k <= join ? -1 : 1) * ease(165, 0, tip);
        points.push({ offset, loose, shift });
      }
      fibers.push({ points, join, core, reach, color, size, delay: (i % 5) * .083 });
    }
    const base = ['#630b16','#450611','#841727','#510510'];
    const shades = ['#681020','#861324','#ba3236','#8c0f1d','#b8242b','#ec8569','#7b0a1a'];
    add(0, 0, 0, '#5d0916', 3.65);
    for (let i = 0; i < 12; i++) add(i, 1.3 + .28 * (i % 4), i * 2.094, base[i % 4], 1.25);
    // На лицевой стороне каждого витка — блики отдельных волокон.
    for (let i = 0; i < 21; i++) {
      add(i, 2.12 + .23 * Math.cos(7 * i), i * 2.094 + .115 * (i % 7), shades[i % 7], i < 12 ? .74 : .36, true);
    }
    for (let i = 21; i < 38; i++) {
      add(i, 2.3 + .39 * Math.cos(i), i * 2.08, i % 2 ? '#881521a6' : '#ae342485', .27, false, i % 3 === 0);
    }
    return fibers;
  }

  let fibers;
  function drawThread(canvas, distance, seconds) {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(devicePixelRatio || 1, 3, 1800 / w);
    const scale = Math.min(w / 393, Math.max(h / 160, .8));
    const stretch = w / (393 * scale);
    const rise = Math.min(1, h / (160 * scale));
    const width = Math.round(w * dpr), height = Math.round(h * dpr);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width; canvas.height = height;
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(scale * dpr, 0, 0, scale * dpr, width * .516, height * .69);
    ctx.clearRect(-w / scale, -h / scale, 2 * w / scale, 2 * h / scale);
    ctx.lineJoin = ctx.lineCap = 'round';

    const approach = ease(0, 1.24, seconds);
    const tension = ease(1.24, 2.15, seconds) - .18 * ease(2.15, 2.74, seconds);
    const gap = 14.5 + 7 * distance;
    const slack = distance * 6 - 10 * (ease(1.42, 2.26, seconds) - .18 * ease(2.26, 2.74, seconds));
    // Узлы кубических дуг: x, высота, наклон. Слабина выбирается от середины к краям.
    const knots = [
      [-203, 1 + slack * .45, -.72],
      [-118 - slack * .56, -36 - slack * .64, 0],
      [-37, -4 + slack * .38, .22 - .075 * approach],
      [0, -2 - 4 * tension, .15],
      [54 + slack * .3, 6 + slack * .5, 0],
      [190, -86 + slack * .6, -.42]
    ];
    // В альбомной ориентации растягиваем дуги, сохраняя диаметр прядей.
    for (const point of knots) {
      point[0] *= stretch;
      point[1] *= rise;
      point[2] *= rise / stretch;
    }
    const half = Math.ceil(w / scale * .52) + 6;
    const spine = [];
    let segment = 0;
    for (let x = -half; x <= half; x++) {
      if (segment < knots.length - 2 && x > knots[segment + 1][0]) segment++;
      const [x0, y0, m0] = knots[segment], [x1, y1, m1] = knots[segment + 1];
      const u = Math.max(0, Math.min(1, (x - x0) / (x1 - x0)));
      const v = 1 - u;
      const y = y0 + (y1 - y0) * u * u * (1 + 2 * v) + (x1 - x0) * u * v * (m0 * v - m1 * u);
      const slope = 6 * u * v * (y1 - y0) / (x1 - x0) + m0 * v * (1 - 3 * u) + m1 * u * (3 * u - 2);
      const normal = Math.sqrt(1 + slope * slope);
      spine.push({y, normal});
    }

    function heightAt(x, offset) {
      const i = Math.floor(x), f = x - i;
      const p = spine[i + half], q = spine[i + half + 1] || p;
      return p.y + f * (q.y - p.y) + offset * (p.normal + f * (q.normal - p.normal));
    }
    if (fibers?.[0].points.length !== spine.length) fibers = makeFibers(half);
    // Длинные ворсинки встречаются первыми. У каждой пары свой стык,
    // в конце обе половины лежат на одной непрерывной кривой.
    for (const fiber of fibers) {
      const {points, join, core, reach, delay, color, size} = fiber;
      const close = ease(core ? .35 : .02, (core ? 1.36 : .94) + delay, seconds);
      const twist = ease(.48 + delay, 1.6 + delay, seconds);
      const end = (gap + reach) * (1 - close);
      const path = new Path2D();
      let pen = false;
      for (let k = -half; k <= half; k++) {
        const point = points[k + half];
        if (!point) { pen = false; continue; }
        const offset = point.offset + (1 - twist) * point.loose;
        const x = k + end * point.shift;
        const y = heightAt(x, offset);
        if (pen) path.lineTo(x, y); else path.moveTo(x, y);
        if (k === join && end > 0) path.moveTo(k + end, heightAt(k + end, offset));
        pen = true;
      }
      if (fiber === fibers[0]) {
        // Рассеянная тень под нитью и узкая контактная тень.
        ctx.save();
        ctx.translate(1, 7);
        ctx.strokeStyle = 'rgba(83,37,18,.024)';
        for (let n = 21; n >= 3; n -= 2) { ctx.lineWidth = n; ctx.stroke(path); }
        ctx.translate(0, -4);
        ctx.strokeStyle = 'rgba(63,20,10,.042)';
        for (let n = 11; n >= 3; n -= 2) { ctx.lineWidth = n; ctx.stroke(path); }
        ctx.restore();
      }
      ctx.strokeStyle = color; ctx.lineWidth = size; ctx.stroke(path);
    }
  }

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const plural = (d) => (d % 10 === 1 && d % 100 !== 11 ? 'день' : [2, 3, 4].includes(d % 10) && ![12, 13, 14].includes(d % 100) ? 'дня' : 'дней');
  const pad = (n) => String(n).padStart(2, '0');
  let phase = '', timer = 0, frame = 0, lastMinute;
  function stopCountdown() {
    clearTimeout(timer);
    cancelAnimationFrame(frame);
  }
  function showThread() {
    phase = 'waiting';
    root.classList.remove('is-night');
    ui.wait.hidden = false;
    ui.wait.inert = false;
    ui.h.textContent = 'Последняя ниточка';
    ui.sub.textContent = '1 января 2027, 00:00';
    syncThread(true);
    preload();
  }

  function syncThread(fresh = false) {
    if (root.hidden || root.dataset.departing || !['waiting', 'joining', 'joined'].includes(phase)) return;
    stopCountdown();
    if (document.hidden) return;
    const ms = MIDNIGHT - Date.now();
    if (ms > 0) {
      root.classList.remove('is-joining');
      phase = 'waiting';
      ui.next.hidden = ui.next.disabled = true;
      ui.count.hidden = ui.caption.hidden = false;
      const seconds = Math.ceil(ms / 1000), days = Math.floor(seconds / 86400);
      ui.days.classList.toggle('short', days < 10);
      ui.days.textContent = days + ' ' + plural(days);
      ui.clock.textContent = [Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60].map(pad).join(':');
      // За минуту кончик проходит меньше сотой доли пикселя.
      const minute = Math.ceil(ms / 60000);
      if (fresh || minute !== lastMinute) drawThread(ui.thread, Math.min(1, ms / (48 * 3600000)), 0);
      lastMinute = minute;
      timer = setTimeout(syncThread, ms % 1000 || 1000);
      return;
    }
    lastMinute = null;
    const elapsed = fresh || motion.matches || phase === 'joined' ? 3.2 : -ms / 1000;
    drawThread(ui.thread, 0, elapsed);
    if (elapsed < 2.74) {
      if (phase !== 'joining') {
        phase = 'joining';
        if (+root.style.opacity >= .999) root.classList.add('is-joining');
        ui.days.textContent = '0 дней';
        ui.clock.textContent = '00:00:00';
      }
      frame = requestAnimationFrame(() => syncThread());
      return;
    }
    root.classList.remove('is-joining');
    if (phase === 'joined') return;
    const reveal = () => {
      phase = 'joined';
      ui.count.hidden = ui.caption.hidden = true;
      ui.next.hidden = ui.next.disabled = false;
    };
    if (elapsed >= 3.2) { reveal(); return; }
    const fade = 3200 + ms;
    for (const node of [ui.count, ui.caption]) node.animate({opacity:[fade / 460, 0]}, fade);
    timer = setTimeout(() => {
      reveal();
      ui.next.animate({opacity:[0, 1]}, 540);
    }, fade);
  }

  function enterSky() {
    if (phase !== 'joined' || ui.next.disabled || root.dataset.departing) return;
    if (!isNight()) { syncThread(true); return; }
    ui.next.disabled = true;
    ui.wait.inert = true;
    ready();
  }
  function unveilSky() {
    if (ui.wait.hidden) { ui.stage.inert = false; return; }
    const finish = () => {
      ui.wait.hidden = true;
      fibers = null;
      ui.h.textContent = 'Полночь';
      ui.sub.textContent = 'Минск и Нижний Новгород';
      ui.stage.inert = false;
    };
    if (motion.matches) { finish(); return; }
    ui.wait.animate({opacity:[1, 0]}, {duration:900, easing:'ease-in-out', fill:'forwards'}).onfinish = finish;
  }

  let movie, picture, layers, generation = 0;
  // Fetch once, without competing with voice or video in the current scene.
  function warm() {
    if (picture) return;
    picture = new Image();
    picture.fetchPriority='low';
    picture.decoding='async';
    picture.src='media/final/star-iv.webp';
  }
  function preload() {
    warm();
    if (!picture || layers) return;
    const source=picture;
    source.fetchPriority='high';
    layers=(async()=>{
      try { await source.decode(); }
      catch {
        if (picture!==source) return null;
        source.src='media/final/star-iv.png';
        await source.decode();
      }
      if (picture!==source) return null;
      return window.prepareStarIV(source,()=>picture!==source);
    })().catch(() => {
      if (picture === source) picture = layers = null;
      return null;
    });
  }
  async function ready() {
    const id = ++generation;
    window.BGM?.cue(root,.32,1700);
    phase = 'ready';
    root.classList.add('is-night','iv');
    ui.stage.inert = true;
    const start = root.querySelector('.iv-start'), again = root.querySelector('.iv-again');
    again.hidden = true;
    start.disabled = true;
    start.setAttribute('aria-label','Коснись звезды');
    start.removeAttribute('aria-expanded');
    ui.foot.hidden = false;
    start.hidden = false;
    ui.foot.textContent = 'Загружаем небо…';
    function play() {
      start.hidden = true;
      ui.foot.hidden = false;
      ui.foot.getAnimations().forEach(a=>a.cancel());
      again.hidden = false;
      phase = 'sewing';
      ui.foot.replaceChildren();
      movie.play();
    }
    try {
      preload();
      const plates=await layers;
      if (id !== generation) return;
      if (!plates) throw new Error('Пейзаж не загрузился');
      movie = createStarIV(root.querySelector('.iv-stage canvas'),plates,()=>{
        phase = 'done';
        showAfterText();
        start.hidden = false;
        start.setAttribute('aria-label','Показать или скрыть переход к письму');
        start.setAttribute('aria-expanded','true');
        start.onclick = () => {
          ui.foot.getAnimations().forEach(a=>a.finish());
          ui.foot.hidden = !ui.foot.hidden;
          start.setAttribute('aria-expanded',String(!ui.foot.hidden));
        };
      },(level,ms)=>window.BGM?.cue(root,level,ms));
      ui.foot.replaceChildren();
      start.onclick = again.onclick = play;
      start.disabled = false;
      unveilSky();
    } catch (error) {
      if (id !== generation) return;
      ui.stage.inert = false;
      unveilSky();
      start.hidden = true;
      ui.foot.innerHTML = '<p>Не удалось открыть небо</p><button class="fn-btn">Попробовать снова</button><button class="fn-btn">Открыть письмо</button>';
      ui.foot.firstElementChild.nextElementSibling.onclick = () => { picture=layers=null; ready(); };
      ui.foot.lastElementChild.onclick = openLetter;
      window.FORK?.attach(ui.foot,ui.letter);
    }
  }

  function showAfterText() {
    ui.h.textContent = 'С Новым годом, котёнок';
    ui.sub.textContent = 'Наша звезда';
    ui.foot.innerHTML = '<p class="fn-cap fn-cap--c">В прошлый Новый год я&nbsp;ответил тебе двумя словами. В&nbsp;этот раз написал письмо.</p><button class="fn-btn" type="button">Открыть письмо</button>';
    ui.foot.querySelector('.fn-btn').addEventListener('click', openLetter);
    if (window.FORK) window.FORK.attach(ui.foot, ui.letter); // скрытая глава (stops/fork.js): строка-намёк после письма
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      ui.foot.animate([{opacity:0,visibility:'hidden',},{opacity:1,visibility:'visible'}], {delay:2100,duration:900,fill:'backwards'});
  }

  function openLetter() {
    movie?.pause(true);
    window.BGM?.cue(root,.41,1700);
    ui.page.inert = true;
    root.querySelector('.fn-close').disabled = true;
    ui.letter.hidden = false;
    ui.letter.inert = false;
    ui.letter.classList.add('is-open'); ui.letter.setAttribute('aria-hidden', 'false'); ui.sheet.scrollTop = 0;
    animate(ui.veil, { opacity: [0, 1], duration: REDUCE ? 0 : 500 });
    animate(ui.sheet, { translateY: ['105%', '0%'], duration: REDUCE ? 0 : 900, ease: 'outQuart' });
    ui.sheet.tabIndex = -1; ui.sheet.focus({ preventScroll: true });
  }
  function restorePage() {
    movie?.pause(false);
    ui.page.inert = false;
    root.querySelector('.fn-close').disabled = false;
    ui.letter.inert = true;
    ui.letter.classList.remove('is-open');
    ui.letter.hidden = true;
    ui.letter.setAttribute('aria-hidden', 'true');
  }
  function closeLetter() {
    window.BGM?.cue(root,.73,2100);
    if (ui.letterVoice && ui.letterVoice.pause) ui.letterVoice.pause();
    animate(ui.veil, { opacity: 0, duration: REDUCE ? 0 : 400 });
    animate(ui.sheet, { translateY: '105%', duration: REDUCE ? 0 : 600, ease: 'inQuart' }).then(() => { restorePage();
      if (!root.hidden && !root.dataset.departing) ui.foot.querySelector('.fn-btn')?.focus({preventScroll:true});
    });
  }

  // ---------- мост: цифры года ----------
  let bridgeOn = false, bridgeAt = -1, bridgeDone = null, bridgeGeneration = 0, bridgeAnimations = [];
  function bridge() {
    return new Promise((res) => {
      bridgeDone = res; bridgeOn = true; bridgeAt = -1;
      ui.bridge.hidden = false; ui.page.inert = true; ui.page.style.opacity = 0;
      root.classList.remove('is-night');
      ui.bdots.forEach((d) => d.classList.remove('is-on'));
      nextFact();
    });
  }
  function factCard(f) {
    const c = document.createElement('article');
    c.className = 'fn-bcard' + (f.photo ? ' has-photo' : '');
    c.innerHTML = `${f.photo ? `<figure class="fn-print" style="--r:${f.r || 0}deg"><img src="${f.photo}" alt=""></figure>` : ''}
      <p class="fn-bnum">${f.t ? f.t : '0'}</p><p class="fn-bunit">${f.unit}</p><p class="fn-bcap">${f.cap}</p>`;
    return c;
  }
  function nextFact() {
    const id = ++bridgeGeneration;
    const focusNext = document.activeElement === ui.bnext;
    ui.bnext.disabled = true; ui.bnext.hidden = true;
    bridgeAnimations.forEach(a => a.pause()); bridgeAnimations = [];
    const old = ui.bcards.lastElementChild;
    while (ui.bcards.firstElementChild !== old) ui.bcards.firstElementChild.remove();
    if (old) old.setAttribute('aria-hidden','true');
    if (old) animate(old, { opacity: 0, translateX: REDUCE ? 0 : -28, duration: REDUCE ? 0 : 420, ease: 'inQuad', onComplete: () => old.remove() });
    bridgeAt++;
    if (bridgeAt >= FACTS.length) { endBridge(); return; }
    const f = FACTS[bridgeAt], c = factCard(f);
    window.BGM?.cue(root,[.74,.81,.9,.29,.84][bridgeAt],1400);
    ui.bcards.appendChild(c);
    ui.bdots.forEach((d, i) => d.classList.toggle('is-on', i <= bridgeAt));
    const parts = [...c.children];
    let remaining = f.t ? 1 : 2;
    const ready = () => {
      if (--remaining || !bridgeOn || id !== bridgeGeneration) return;
      // Даже без движения новая карточка сначала получает собственный кадр.
      requestAnimationFrame(() => {
        if (!bridgeOn || id !== bridgeGeneration) return;
        ui.bnext.textContent = bridgeAt === FACTS.length - 1 ? 'К звезде' : 'Дальше';
        ui.bnext.hidden = false; ui.bnext.disabled = false;
        if (focusNext) ui.bnext.focus({preventScroll:true});
      });
    };
    bridgeAnimations.push(animate(parts, { opacity: [0, 1], translateY: [14, 0], duration: REDUCE ? 0 : 700, delay: (_, i) => (REDUCE ? 0 : 260 + i * 120), ease: 'outCubic', onComplete: ready }));
    if (!f.t) {
      const num = c.querySelector('.fn-bnum'), o = { v: 0 };
      bridgeAnimations.push(animate(o, { v: f.n, duration: REDUCE ? 0 : 1300, delay: REDUCE ? 0 : 380, ease: 'outQuart', onUpdate: () => { const value = fmtN(o.v); if (num.textContent !== value) num.textContent = value; }, onComplete: () => { num.textContent = fmtN(f.n); ready(); } }));
    }
  }
  function endBridge() {
    bridgeOn = false; bridgeSeen = true; ui.page.inert = false;
    AtlasProgress.earn('finaleCards');
    animate(ui.bridge, { opacity: [1, 0], duration: REDUCE ? 0 : 600, ease: 'inQuad', onComplete: () => { ui.bridge.hidden = true; ui.bridge.style.opacity = ''; } });
    animate(ui.page, { opacity: [0, 1], duration: REDUCE ? 0 : 900, delay: REDUCE ? 0 : 300, ease: 'outSine' });
    if (bridgeDone) { const r = bridgeDone; bridgeDone = null; r(); }
  }

  // ---------- письмо: фото от руки и голос (media/final/letter.js), без файлов — текст ----------
  function letterMedia() {
    const m = window.LETTER_MEDIA;
    if (!m) return;
    if (m.photo) {
      const f = document.createElement('figure');
      f.className = 'fn-lphoto';
      f.innerHTML = `<img src="${m.photo}" alt="Письмо от руки">`;
      root.querySelector('.fn-lmedia').appendChild(f);
      ui.sheet.classList.add('has-photo');
    }
    if (m.voice && m.words && window.StopKit) {
      const v = window.StopKit.voice({ src: m.voice, words: m.words, dur: m.dur, time: 'голосовое' });
      root.querySelector('.fn-lvoice').appendChild(v.el);
      ui.letterVoice = v;
    }
  }

  let onClose = null;
  function open(cb) {
    if (!root) build();
    if (!root.hidden) return;
    if (isNight()) preload();
    onClose = cb || null;
    delete root.dataset.departing;
    root.hidden = false;
    window.BGM?.cue(root,.67,1300);
    animate(root, { opacity: [0, 1], duration: REDUCE ? 0 : 900, ease: 'outSine' });
    root.focus({ preventScroll: true });
    // После полуночи уже просмотренные карточки пропускаются и при новом визите.
    if (!bridgeSeen && !(isNight() && AtlasProgress.has('finaleCards'))) { bridge().then(showThread); }
    else { ui.page.style.opacity = ''; showThread(); }
  }
  let bridgeSeen = false;
  function close() {
    if (!root || root.hidden || root.dataset.departing) return;
    root.dataset.departing = '1';
    root.classList.remove('is-joining');
    window.BGM?.release(root);
    stopCountdown();
    phase = '';
    ++generation; movie?.pause(true);
    if (bridgeOn) {
      bridgeOn = false; ++bridgeGeneration;
      bridgeAnimations.forEach(a => a.pause()); bridgeAnimations = [];
      bridgeDone = null; ui.bridge.hidden = true; ui.bcards.innerHTML = ''; ui.page.style.opacity = '';
    }

    if (ui.letterVoice) ui.letterVoice.pause && ui.letterVoice.pause();
    animate(root, { opacity: 0, duration: REDUCE ? 0 : 500, ease: 'inSine' }).then(() => {
      root.hidden = true;
      ui.wait.getAnimations({subtree:true}).forEach(a => a.cancel());
      ui.wait.hidden = true;
      fibers = null;
      movie?.destroy(); movie = picture = layers = null;
      root.querySelector('.iv-start').onclick = root.querySelector('.iv-again').onclick = null;
      root.classList.remove('iv');
      ui.foot.replaceChildren();
      restorePage(); ui.sheet.style.transform = ''; ui.veil.style.opacity = 0;
      if (onClose) onClose();
    });
  }

  window.FINALE = { open, close, warm: () => { if (isNight()) warm(); } };
})();

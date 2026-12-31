/* Остановка 2 — Январь: «Огонёк в метель», 8 января 2026 (время Лизы, UTC+3). */
(() => {
  'use strict';
  const { animate } = anime;
  const K = window.StopKit, W8 = window.JAN_WORDS;
  const M = 'media/jan/';
  const V = (n, dur) => ({ src: M + n, words: W8[n], dur });
  const LIZA = 'Лиза', VLAD = 'Влад';

  function open(onClose) {
    // два экрана: метель с огоньком → утро с цитатой
    const sh = K.Shell({ title: 'Январь 2026', steps: 2, onClose, cls: 'is-night' });
    K.run(sh, [blizzard, alive]);
  }

  // ---------- 2. огонёк в метель ----------
  function blizzard(el, sh) {
    el.innerHTML = `<div class="jm">
      <canvas class="jm__cv"></canvas>
      <div class="jm__head"><p class="jm__date">8 января 2026 · <b>Нижний Новгород</b></p><p class="jm__time">05:30</p>
        <p class="jm__sub">Ты проспала свою остановку. А за окном — метель.</p></div>
      <div class="jm__msg"><small>${VLAD}</small><p>А сейчас ты где? Дотопала то?</p><i>06:39</i></div>
      <button type="button" class="jm__ember" aria-label="Провести огонёк к остановке">
        <svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="32" fill="#72371b" fill-opacity=".26" stroke="#ffe0a3" stroke-opacity=".7"/>
        <circle cx="40" cy="40" r="36" stroke="#ffe3a2" stroke-dasharray="1 5" fill="none"/>
        <g class="ember-flame"><path fill="#f58945" d="M37 18C47 30 55 36 53 47C50 66 23 62 26 44Q27 39 34 31L34 40Q41 33 37 18"/>
        <path fill="#fff3bb" d="M40 34Q53 51 41 58Q29 55 36 45L38 49Z"/></g></svg>
      </button>
      <div class="jm__foot"><p class="jm__hint">Проведи огонёк вверх по нити или просто коснись его</p></div></div>`;
    const root = el.querySelector('.jm'), cv = el.querySelector('canvas'), ctx = cv.getContext('2d');
    const hint = el.querySelector('.jm__hint'), ember = el.querySelector('.jm__ember'), msgEl = el.querySelector('.jm__msg');
    const img = new Image(); img.src = M + 'stop.jpg';
    let W = 0, H = 0, dpr = 1, photo = null, route = [], samples = [], raf = 0, alive = true;
    let lit = false, done = false, auto = false, progress = 0, target = 0, msgShown = false;
    let fx = 0, fy = 0, vx = 0, life = 0, dark = .72, R = 0, last = 0;
    let arrivalTimer = 0, disposeArrival;
    const flakes = [], sparks = [];

    function layout() {
      dpr = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      R = Math.min(W, H) * 0.42;
      const valid = img.complete && img.naturalWidth;
      const k = valid ? Math.max(W/img.naturalWidth,H/img.naturalHeight) : 1;
      const w = valid ? img.naturalWidth*k : W, h = valid ? img.naturalHeight*k : H;
      const ox = Math.min(0, Math.max(W-w,W*.74-985*k)), oy = (H-h)/2;
      photo = document.createElement('canvas'); photo.width = cv.width; photo.height = cv.height;
      const p = photo.getContext('2d'); p.setTransform(dpr,0,0,dpr,0,0);
      if(valid) p.drawImage(img,ox,oy,w,h);
      else { p.fillStyle='#8095ae'; p.fillRect(0,0,W,H); }
      const foot = root.querySelector('.jm__foot');
      const start = H - foot.offsetHeight - parseFloat(getComputedStyle(foot).bottom) - 46;
      ember.style.top = (start-40)+'px';
      const finishY = Math.min(start-96,Math.max(H*.47,valid?oy+395*k:H*.5));
      const finishX = valid ? Math.min(W-32,ox+985*k) : W*.74;
      route = Array.from({length:85},(_,i)=>{
        const u=i/84;
        return [W*.5+(finishX-W*.5)*u**3 - W*.21*Math.sin(u*Math.PI*2)*Math.sin(Math.PI*u)**.5, start+(finishY-start)*u];
      });
      samples = []; let acc = 0;
      for (let i = 0; i < route.length - 1; i++) {
        const [x1, y1] = route[i], [x2, y2] = route[i + 1], L = Math.hypot(x2 - x1, y2 - y1), n = Math.max(1, Math.round(L / 6));
        for (let j = 0; j < n; j++) samples.push({ x: x1 + (x2 - x1) * j / n, y: y1 + (y2 - y1) * j / n, d: acc + L * j / n });
        acc += L;
      }
      samples.push({ x: route[route.length - 1][0], y: route[route.length - 1][1], d: acc });
      samples.forEach((s) => { s.t = s.d / acc; });
      const hb = el.querySelector('.jm__head').getBoundingClientRect().bottom - cv.getBoundingClientRect().top;
      if(!done) msgEl.style.top = Math.round(Math.max(hb + 14, Math.min(route[route.length - 1][1] - 190, H * 0.4))) + 'px';
    }
    for (let i = 0; i < 110; i++) flakes.push({ x: Math.random(), y: Math.random(), z: 0.3 + Math.random() * 0.7 });

    function drawFlame(x, y, t, s) {
      const fl = 1 + Math.sin(t / 70) * 0.06 + Math.sin(t / 37 + 1.3) * 0.05 + (Math.random() - 0.5) * 0.05;
      const lean = Math.max(-0.5, Math.min(0.5, -vx * 0.04));
      ctx.save(); ctx.translate(x, y); ctx.rotate(-0.16);
      ctx.shadowBlur = 12; ctx.shadowColor = '#ffb24f';
      if (s > 0.02) {
        const h0 = 50 * s * fl;
        const flame = (h, w, col) => {
          const tipX = lean * h; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(tipX, -h);
          ctx.bezierCurveTo(tipX * 0.6 + w * 0.55, -h * 0.62, w, -h * 0.2, w * 0.62, 2);
          ctx.bezierCurveTo(w * 0.3, 8, -w * 0.3, 8, -w * 0.62, 2);
          ctx.bezierCurveTo(-w, -h * 0.2, tipX * 0.6 - w * 0.45, -h * 0.58, tipX, -h); ctx.fill();
        };
        ctx.globalCompositeOperation = 'lighter';
        flame(h0, 14 * s, 'rgba(224,86,60,.5)'); flame(h0 * 0.8, 11 * s, 'rgba(243,160,80,.85)');
        flame(h0 * 0.58, 7.5 * s, 'rgba(255,214,140,.95)'); flame(h0 * 0.33, 4.6 * s, 'rgba(255,246,222,1)');
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = `rgba(90,130,220,${0.5 * s})`; ctx.beginPath(); ctx.ellipse(0, 1, 4.2 * s, 3 * s, 0, 0, 7); ctx.fill();
      }
      ctx.restore();
    }

    function frame(t) {
      if (!alive) return;
      raf = requestAnimationFrame(frame);
      if (!photo) { layout(); if (!photo) return; }
      const dt = Math.min(60,t-(last || t-16)); last=t;
      if (auto) target = Math.min(1,target+dt/(K.REDUCE?430:3900));
      progress = Math.min(target,progress+dt/(K.REDUCE?200:1350));
      const pt = route[Math.round(progress*(route.length-1))];
      vx = vx*.75+(pt[0]-fx)*.25; fx=pt[0]; fy=pt[1];
      life += ((lit && !done ? .92 : 0)-life)*Math.min(1,dt/140);
      if (!msgShown && progress>.5 && H>670) {
        msgShown=true;
        animate(msgEl,{opacity:[0,1],translateY:[8,0],duration:K.REDUCE?0:600,ease:'outCubic'});
      }
      if(progress>=1 && !done) finish();
      if(done) { dark += (.29-dark)*Math.min(1,dt/480); R += (Math.max(W,H)*.9-R)*.04; }
      const ctr = { x: fx, y: fy - 24 }, rad = R * (0.25 + 0.75 * life) * (1 + Math.sin(t / 90) * 0.015);

      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(photo, 0, 0); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // темнота с дырой света вокруг огня
      const g = ctx.createRadialGradient(ctr.x, ctr.y, 0, ctr.x, ctr.y, Math.max(rad, 1));
      const a = dark;
      g.addColorStop(0, `rgba(12,20,32,${(a * (1 - life * 0.97)).toFixed(3)})`); g.addColorStop(0.5, `rgba(12,20,32,${(a * (1 - life * 0.7)).toFixed(3)})`); g.addColorStop(1, `rgba(12,20,32,${a})`);
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      if (life > 0.02) {
        const wg = ctx.createRadialGradient(ctr.x, ctr.y, 0, ctr.x, ctr.y, rad * 1.1);
        wg.addColorStop(0, `rgba(243,181,98,${0.22 * life})`); wg.addColorStop(1, 'rgba(243,181,98,0)');
        ctx.fillStyle = wg; ctx.fillRect(0, 0, W, H);
      }
      if (!done) {
        ctx.lineCap = 'round';
        for(let i=0;i<samples.length-1;i++){
          const a=samples[i],b=samples[i+1];
          if(a.t>progress && Math.floor(a.d/9)%2) continue;
          ctx.lineWidth=a.t<progress?3:1.75;
          ctx.strokeStyle=a.t<progress?'#f38e73':'rgba(255,230,179,.8)';
          ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
        }
        ctx.save();ctx.translate(...route[route.length-1]);ctx.fillStyle='#ffedbb';
        ctx.shadowBlur=14;ctx.shadowColor='#ffbf5b';
        ctx.beginPath();ctx.moveTo(0,-12);ctx.lineTo(2,-2);ctx.lineTo(9,0);ctx.lineTo(2,2);
        ctx.lineTo(0,12);ctx.lineTo(-2,2);ctx.lineTo(-9,0);ctx.lineTo(-2,-2);ctx.fill();ctx.restore();
      }
      // косая метель
      const wind = done ? .4 : 1.4;
      if (!K.REDUCE) for (const f of flakes) {
        f.x += (wind * f.z) / W * dt*.095; f.y += (1.8 + f.z * 2.6) / H * dt*.05;
        if (f.y > 1) { f.y = 0; f.x = Math.random(); } if (f.x > 1) f.x = 0;
        const x = f.x * W, y = f.y * H, near = Math.max(0, 1 - Math.hypot(x - ctr.x, y - ctr.y) / rad) * life;
        ctx.strokeStyle = `rgba(238,242,241,${(0.12 + 0.34 * f.z + near * 0.3).toFixed(2)})`; ctx.lineWidth = 0.8 + f.z * 1.4;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - wind * f.z * 2.4, y - 3 - f.z * 4); ctx.stroke();
      }
      // искры и дымок
      for (let i = sparks.length - 1; i >= 0; i--) { const p = sparks[i]; p.x += p.vx; p.y += p.vy; p.vy += 0.12; p.l -= 0.04; if (p.l <= 0) { sparks.splice(i, 1); continue; }
        ctx.fillStyle = `rgba(255,${180 + (p.l * 60 | 0)},120,${p.l})`; ctx.beginPath(); ctx.arc(p.x, p.y, 1.3, 0, 7); ctx.fill(); }
      if(life>.05) drawFlame(fx,fy,K.REDUCE?0:t,life);
    }
    function ignite() {
      if(lit || done) return;
      lit=true; K.haptic(); ember.classList.add('vanish');
      hint.textContent='К остановке, где горит звезда';
      if(!K.REDUCE) for(let i=0;i<14;i++) sparks.push({x:fx,y:fy-8,vx:(Math.random()-.5)*4,vy:-Math.random()*4,l:1});
    }
    function finish() {
      if (done) return; done = true; root.classList.add('is-done');
      AtlasProgress.earn('ember');
      sh.snow.set(0.25, false);
      animate(el.querySelector('.jm__head'), { opacity: 0, duration: K.REDUCE ? 0 : 1200, ease: 'inOutSine' });
      ember.hidden = true; hint.hidden = true; auto = false;
      if(msgShown) animate(msgEl,{opacity:0,duration:K.REDUCE?0:280,delay:K.REDUCE?0:820});
      arrivalTimer = K.later(() => {
        alive = false;
        cancelAnimationFrame(raf);
        img.onload = null;
        removeEventListener('resize', onResize);
        disposeArrival = arrival(root, sh, msgEl);
      }, 1150);
    }
    let pid=null, startY=0, startT=0;
    function sail(){ if(!done){ ignite(); auto=true; } }
    ember.addEventListener('pointerdown', e=>{
      if(done || pid!==null || lit) return;
      pid=e.pointerId; startY=e.clientY; startT=progress;
      try{ember.setPointerCapture(pid);}catch(_){}
      ignite();
    });
    ember.addEventListener('pointermove', e=>{
      if(pid!==e.pointerId || !route.length) return;
      target=Math.min(1,Math.max(target,startT+(startY-e.clientY)/Math.max(80,route[0][1]-route[route.length-1][1])));
    });
    const up=e=>{if(pid===e.pointerId){pid=null; sail();}};
    ['pointerup','pointercancel','lostpointercapture'].forEach(name=>ember.addEventListener(name,up));
    ember.addEventListener('click',sail);
    const onResize = () => { photo = null; };
    return {
      bg: '#0F1724',
      enter() {
        window.THREAD && THREAD.yieldScene();   // своя нить сцены: общая игла уходит под бумагу
        sh.root.classList.add('on-photo'); sh.snow.set(0, false);
        layout(); if(!img.complete) img.onload=layout;
        addEventListener('resize', onResize);
        raf = requestAnimationFrame(frame);
      },
      leave() {
        alive = false;
        img.onload = null;
        cancelAnimationFrame(raf);
        removeEventListener('resize', onResize);
        clearTimeout(arrivalTimer);
        disposeArrival?.();
        K.stopAllVoices();
      },
    };
  }

  // ---------- «Ты добралась» ----------
  function arrival(root, sh, originalMessage) {
    const pane = document.createElement('section');
    pane.className = 'ja';
    pane.setAttribute('aria-label', 'Ты добралась');
    pane.innerHTML = `
      <div class="ja__paper">
        <div class="ja__photo" aria-hidden="true"></div>
        <div class="ja__letter">
          <h2 class="ja__title">Ты добралась</h2>
          <div class="ja__cards">
            <svg class="ja__thread" aria-hidden="true">
              <path class="ja__strand" pathLength="100"/>
              <path class="ja__fibres" pathLength="100"/>
              <path class="ja__light" pathLength="100"/>
            </svg>
          </div>
          <p class="ja__after" aria-hidden="true">В то холодное утро мне просто хотелось знать, что ты добралась</p>
        </div>
      </div>`;
    const cards = pane.querySelector('.ja__cards');
    const after = pane.querySelector('.ja__after');
    const paths = [...cards.querySelectorAll('.ja__thread path')];
    const light = paths[2];
    const voices = [K.voice({ ...V('02', 2.8), time: '06:40' }), K.voice({ ...V('03', 2), time: '06:40' })];
    const contents = [
      `<div class="ja__from">${originalMessage.querySelector('small').textContent} · <time>${originalMessage.querySelector('i').textContent}</time></div>
       <p class="ja__text">${originalMessage.querySelector('p').textContent}</p>`,
      ...voices.map(() => `<div class="ja__from">${LIZA}</div>`),
    ];
    const notes = contents.map((content, i) => {
      const mount = document.createElement('div');
      mount.className = 'ja__mount';
      mount.innerHTML = `
        <article class="ja__card" inert>
          <svg class="ja__frame" viewBox="0 0 300 80" preserveAspectRatio="none" aria-hidden="true">
            <path class="ja__stock" d="M9 1H291Q293 6 299 9V71Q293 74 291 79H9Q7 74 1 71V9Q7 6 9 1Z"/>
            <path class="ja__border" d="M12 5H288Q290 10 295 12V68Q290 70 288 75H12Q10 70 5 68V12Q10 10 12 5Z"/>
          </svg>
          <span class="ja__eyelet" aria-hidden="true"></span>
          ${content}
        </article>`;
      const card = mount.firstElementChild;
      const voice = voices[i - 1];
      if (voice) {
        const dur = voice.el.querySelector('.voice__dur');
        dur.textContent = dur.textContent.replace(', ', ' · ');
        card.appendChild(voice.el);
      }
      cards.appendChild(mount);
      return card;
    });

    function layoutThread() {
      const bounds = cards.querySelector('.ja__thread').getBoundingClientRect();
      const [[x1, y1], [x2, y2], [x3, y3]] = notes.map((note) => {
        const box = note.parentElement.getBoundingClientRect();
        return [box.left - bounds.left + 9, box.top - bounds.top + 23];
      });
      const d = `M${x1 + 12} 3 C${x1 - 22} 34 ${x1 - 23} ${y1 - 12} ${x1} ${y1}
        C${x1 - 9} ${y2 - 3} ${x2 - 45} ${y2 - 16} ${x2} ${y2}
        C${x2 - 4} ${y2 + 38} ${x3 - 44} ${y3 - 22} ${x3} ${y3}`;
      paths.forEach((path) => path.setAttribute('d', d));
    }

    let shimmer, glowing;
    function stopLight(audio) {
      if (audio !== glowing) return;
      shimmer?.cancel();
      glowing = null;
    }
    for (const { audio } of voices) {
      audio.addEventListener('playing', () => {
        if (K.REDUCE) return;
        stopLight(glowing);
        glowing = audio;
        const duration = audio.duration * 1000;
        if (!Number.isFinite(duration) || duration <= 0) return;
        shimmer = light.animate([
          { strokeDashoffset: 9, opacity: 0 },
          { opacity: .8, offset: .12 },
          { opacity: .8, offset: .86 },
          { strokeDashoffset: -100, opacity: 0 },
        ], duration);
        shimmer.currentTime = audio.currentTime * 1000;
      });
      for (const event of ['pause', 'waiting', 'ended', 'error']) {
        audio.addEventListener(event, () => stopLight(audio));
      }
    }

    root.appendChild(pane);
    sh.root.classList.add('jan-arrival');
    const observer = new ResizeObserver(layoutThread);
    observer.observe(cards);
    notes.forEach((note) => observer.observe(note.parentElement));
    layoutThread();
    const timers = [];
    const reveal = (fn, delay) => K.REDUCE ? fn() : timers.push(setTimeout(fn, delay));
    reveal(() => pane.classList.add('is-on'), 24);
    notes.forEach((note, i) => reveal(() => {
      note.classList.add('is-on');
      note.inert = false;
      cards.style.setProperty('--ja-draw', [76, 38, 0][i]);
    }, 350 + i * 450));
    reveal(() => {
      after.classList.add('is-on');
      after.removeAttribute('aria-hidden');
      sh.showNext();
    }, 1750);
    return () => {
      timers.forEach(clearTimeout);
      observer.disconnect();
      stopLight(glowing);
    };
  }

  // ---------- 3. «голос стал живым» ----------
  function alive(el, sh) {
    const text = 'голос у тебя стал каким-то живым даже, не как всегда';
    el.innerHTML = `<div class="scene__pad jan-finish"><div class="quote">
      <p class="quote__time">06:41</p>
      <p class="quote__text">${text.split(' ').map((w) => `<span>${w}</span>`).join(' ')}</p>
      <p class="quote__by">${VLAD}</p>
      <div class="slips"></div>
      <section class="jan-coda" aria-labelledby="jan-coda-title">
        <h2 class="jan-coda__title" id="jan-coda-title">После метели</h2>
        <div class="jan-coda__city" aria-hidden="true">
          <div class="jan-coda__snow"></div>
          <svg class="jan-coda__stitch" viewBox="0 0 360 240" preserveAspectRatio="none">
            <path pathLength="1" d="M-4 216 C40 193 66 221 112 202 S166 161 204 162 S250 154 269 127"/>
          </svg>
        </div>
        <p class="jan-coda__line">Ты была за тысячу километров, а я переживал за тебя так, словно был рядом</p>
        <button class="jan-coda__back" type="button" disabled>Вернуться к карте</button>
      </section>
    </div></div>`;
    const thread = el.querySelector('.slips');
    const msgs = [K.slip('her', '06:43', null, V('05', 21)), K.slip('his', '06:44', 'бедняжка 🥺')];
    msgs.forEach((m) => { thread.appendChild(m.el); });
    const pad = el.querySelector('.jan-finish');
    const coda = el.querySelector('.jan-coda');
    const stitch = coda.querySelector('.jan-coda__stitch path');
    const snow = coda.querySelector('.jan-coda__snow');
    const line = coda.querySelector('.jan-coda__line');
    const back = coda.querySelector('.jan-coda__back');
    const controls = new AbortController();
    back.addEventListener('click', () => sh.advance(), { signal: controls.signal });
    let codaObserver;
    let codaAnimations = [];
    async function revealCoda() {
      codaObserver?.disconnect();
      coda.classList.add('is-on');
      sh.snow.set(0, false);
      codaAnimations = [...stitch.getAnimations(), ...snow.getAnimations()];
      await Promise.allSettled(codaAnimations.map(animation => animation.finished));
      if (controls.signal.aborted) return;

      coda.classList.add('is-line-on');
      codaAnimations = line.getAnimations();
      await Promise.allSettled(codaAnimations.map(animation => animation.finished));
      if (controls.signal.aborted) return;

      coda.classList.add('is-back-on');
      back.disabled = false;
    }
    return {
      theme: 'night',
      enter() {
        sh.root.classList.remove('on-photo', 'jan-arrival'); sh.root.classList.add('is-night'); sh.snow.set(0.18, false);
        // цитата проступает целиком (одно появление), потом её голосовое и его ответ
        const words = el.querySelectorAll('.quote__text span');
        animate(words, { opacity: [0, 1], filter: ['blur(5px)', 'blur(0px)'], duration: K.REDUCE ? 0 : 900, delay: K.REDUCE ? 0 : 300, ease: 'outCubic' });
        animate(el.querySelector('.quote__by'), { opacity: [0, 1], duration: K.REDUCE ? 0 : 600, delay: K.REDUCE ? 0 : 1000, ease: 'outCubic' });
        K.reveal(msgs.map((m) => m.el), K.REDUCE ? 0 : 1600, 500);
        if ('IntersectionObserver' in window) {
          codaObserver = new IntersectionObserver(([entry]) => {
            if (!controls.signal.aborted && entry.intersectionRatio >= .22) revealCoda();
          }, { root: pad, threshold: .22 });
          codaObserver.observe(coda);
        } else revealCoda();
      },
      leave() {
        controls.abort();
        codaObserver?.disconnect();
        codaAnimations.forEach(animation => animation.cancel());
        K.stopAllVoices();
      },
    };
  }

  window.STOP_PAGES[1] = { open };
})();

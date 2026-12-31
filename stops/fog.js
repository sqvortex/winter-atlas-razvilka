/* Общая пелена двух остановок: июль — август и 30 сентября (время Лизы UTC+3). */
(() => {
  'use strict';
  const { animate, utils, createTimeline } = anime;
  const K = window.StopKit, { T } = K;

  // живой туман: пелена + три слоя шума плывут навстречу.
  // d — плотность 0..1, edge — насколько он наполз с краёв (1 — весь лист), holes — протёртые места (маска).
  function Fog(host) {
    const cv = document.createElement('canvas'); cv.className = 'fogcv'; host.appendChild(cv);
    const ctx = cv.getContext('2d');
    const t1 = K.noiseCanvas(256, [222, 228, 232], 0.25, 0.6), t2 = K.noiseCanvas(256, [246, 248, 249], 0.35, 0.5);
    const p1 = ctx.createPattern(t1, 'repeat'), p2 = ctx.createPattern(t2, 'repeat');
    const holes = document.createElement('canvas'), hx = holes.getContext('2d', {willReadFrequently:true});
    let hasMask = false, painted = false;
    let raf = 0, w = 0, h = 0, dpr = 1, alive = true;
    const st = { d: 0, edge: 1, glow: 0, gx: 0, gy: 0 };
    const size = () => {
      dpr = Math.min(devicePixelRatio || 1, 1.5); w = cv.clientWidth; h = cv.clientHeight;
      hasMask = painted = false;
      cv.width = holes.width = Math.round(w * dpr); cv.height = holes.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); hx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    function frame(t) {
      if (!alive) return;
      if (painted) ctx.clearRect(0, 0, w, h);
      painted = st.d > .005;
      if (st.d > 0.005) {
        const s = K.REDUCE ? 0 : t / 1000;
        ctx.globalAlpha = Math.min(1, st.d); ctx.fillStyle = 'rgb(206,213,219)'; ctx.fillRect(0, 0, w, h);
        [[3.2, p1, 0.95, 7], [1.6, p2, 0.8, -5], [0.9, p1, 0.5, 3]].forEach(([sc, pat, a, sp]) => {
          ctx.save(); ctx.globalAlpha = st.d * a; ctx.scale(sc, sc); ctx.translate((s * sp) % 256, (s * sp * 0.35) % 256);
          ctx.fillStyle = pat; ctx.fillRect(-256, -256, w / sc + 512, h / sc + 512); ctx.restore();
        });
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'destination-out';
        // туман ползёт с краёв: середина ещё чистая
        if (st.edge < 1) {
          const R = Math.hypot(w, h) / 2, r0 = R * (1 - st.edge) * 1.05;
          const g = ctx.createRadialGradient(w / 2, h * 0.42, r0 * 0.35, w / 2, h * 0.42, Math.max(r0, 1));
          g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        }
        // свечение сквозь туман (её «привет»): плавный градиент каждый кадр, без ступеней
        if (st.glow > 0.01) { const g = ctx.createRadialGradient(st.gx, st.gy, 0, st.gx, st.gy, 130); [[0, 1], [0.3, 0.8], [0.6, 0.35], [1, 0]].forEach(([o, k]) => g.addColorStop(o, `rgba(0,0,0,${st.glow * k})`)); ctx.fillStyle = g; ctx.fillRect(st.gx - 130, st.gy - 130, 260, 260); }
        if (hasMask) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(holes, 0, 0); ctx.restore(); }
        ctx.globalCompositeOperation = 'source-over';
      }
      raf = requestAnimationFrame(frame);
    }
    size(); raf = requestAnimationFrame(frame);
    return {
      st, cv, holes: hx, size,
      to: (d, dur = 2500, ease = 'inOutSine') => animate(st, { d, duration: K.REDUCE ? 0 : dur, ease }),
      dab(x, y, r, a) { hasMask = true; const g = hx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(0.7, `rgba(0,0,0,${a * 0.8})`); g.addColorStop(1, 'rgba(0,0,0,0)'); hx.fillStyle = g; hx.fillRect(x - r, y - r, 2 * r, 2 * r); },
      // мягкое свечение: без ступеней, гаснет к краю плавно
      glow(x, y, r, a) { hasMask = true; const g = hx.createRadialGradient(x, y, 0, x, y, r); [[0, 1], [0.25, 0.85], [0.5, 0.5], [0.75, 0.18], [1, 0]].forEach(([o, k]) => g.addColorStop(o, `rgba(0,0,0,${a * k})`)); hx.fillStyle = g; hx.fillRect(x - r, y - r, 2 * r, 2 * r); },
      cleared() { const d = hx.getImageData(0, 0, holes.width, holes.height).data; let c = 0, n = 0; for (let i = 3; i < d.length; i += 4 * 97) { n++; if (d[i] > 150) c++; } return c / n; },
      stop() { alive = false; cancelAnimationFrame(raf); },
    };
  }

  // 07.12: два экрана — туман (июль, август, счёт дней) и, на следующей точке, сентябрь: «привет» под туманом
  const chapter = (part, onReply) => (el, sh) => {
    el.innerHTML = `
      <div class="fc-night" aria-hidden="true"></div>
      <div class="scene__pad fc-july"><div class="quote"><p class="datesep" style="margin-top:0">9 июля</p><div class="thread"></div></div></div>
      <p class="fc-after">12 июля мы перестали общаться</p>
      <div class="fogwalk">
        <div class="fogwalk__count"><span class="fw-n">0</span><span class="fw-l">дней тишины</span></div>
        <div class="fogwalk__date"></div>
        <div class="bouquet"><img class="bq-photo" src="media/aug/flowers.jpg" alt="Букет: белые хризантемы и персиковые гвоздики"><img class="bq-note" src="media/aug/note.jpg" alt="Записка: Любимой Лизе. В выходной день нужно любоваться цветочками, а не машинку крутить"><p class="bq-cap">7 августа. Я долго выбирал цветочки</p></div>
      </div>
      <div class="scene__pad fc-sep"><div class="quote" style="height:100%;padding-top:0"><div style="min-height:100%;display:flex;flex-direction:column;justify-content:center;padding:1vh 0"><p class="datesep" style="margin-top:0">30 сентября</p>
        <div class="fc-interval" style="text-align:center;font:italic 400 clamp(20px,5.6vw,25px)/1.3 var(--serif);color:var(--ink)">
          <p>80 дней тишины.</p>
          <svg aria-hidden="true" viewBox="-35 -35 70 70" style="display:block;width:clamp(54px,9vh,80px);margin:1vh auto;fill:none;stroke:currentColor;stroke-linecap:round">
            <circle r="32" opacity=".38"/>
            ${Array.from({length:60},(_,i)=>`<path transform="rotate(${i*6})" opacity="${i%5 ? .28 : .72}" d="M0 -29v${i%5?1:4}"/>`).join('')}
            <path d="M0 -15V0L8 -13.86" stroke-width="1.6"/>
            <g stroke="var(--thread)" stroke-width="2">
              <path class="fc-arc" d="M13.52 18.61A23 23 0 0 1 -17.09 15.39" pathLength="1"/>
              <path class="fc-hand" transform="rotate(228)" d="M0 4V-23" stroke-width="1.5"/>
              <circle r="1.2" fill="var(--thread)"/>
            </g>
          </svg>
          <p style="color:var(--thread)">14 секунд до моего ответа.</p>
        </div>
        <div class="thread" style="margin-top:2vh"></div></div><div class="thread fc-continuation"></div>
        <div class="fc-epilogue" aria-hidden="true">
          <svg aria-hidden="true" viewBox="0 0 400 72" preserveAspectRatio="none">
            <path pathLength="1" vector-effect="non-scaling-stroke" d="M-12 57 C60 58 110 35 159 32 C200 29 236 46 220 58 C204 70 179 56 194 37 C216 8 300 43 412 15"/>
          </svg>
          <p>После восьмидесяти дней тишины всё снова началось с одного „привет“</p>
        </div>
        <div class="fc-next"></div></div></div>
      <div class="hint fc-hint"><span>Протри середину экрана пальцем</span>
        <button type="button" disabled>Рассеять туман</button></div>`;
    const $ = (s) => el.querySelector(s);
    const night = $('.fc-night'), julyPad = $('.fc-july'), after = $('.fc-after'), walk = $('.fogwalk'), sepPad = $('.fc-sep'), hint = $('.fc-hint');
    const n = $('.fw-n'), date = $('.fogwalk__date'), bq = $('.bouquet'), hud = [$('.fogwalk__count'), date];

    // июль: последние реплики перед тишиной
    const jul = [T('his', '18:28', 'когда мы уже посидим'), T('his', '18:28', 'я соскучился')];
    jul.forEach((m) => $('.fc-july .thread').appendChild(m.el));
    const julSeq = [$('.fc-july .datesep'), ...jul.map((m) => m.el)];
    // сентябрь: её «привет» и разговор, проступают под пальцем
    const sep = [
      T('her', '01:00:24', 'привет'), K.message({who:'his', name:'Влад', time:'01:00:38', text:'Привет'}),
      T('her', '01:06', 'Я начну не с типичного начала. Влад, прости меня пожалуйста. Я увидела себя с твоей стороны…'),
      T('her', '01:11', 'А еще я посмотрела наши откаты, где мы фильмы смотрели и ты презентации показывал. До сих пор забавно с твоей скромности)'),
      T('his', '01:12', 'Мы можем просто общаться'),
      T('her', '01:13', 'Я рада) спасибо большое'),
    ];
    const disc = [T('her', '01:24', 'Можно тебя в дискорд пригласить? Пообщаемся, может сходим куда нибудь'), T('his', '01:40', 'Приглашай'), T('her', '01:41', 'приглашаю')];
    const sepThread = $('.fc-sep .thread');
    const [days, clock, seconds] = $('.fc-interval').children;
    const hand = $('.fc-hand'), arc = $('.fc-arc');
    const conversation = [...sep, ...disc].map(m => m.el);
    sepThread.append(...conversation.slice(0,2));
    $('.fc-continuation').append(...conversation.slice(2));
    sep[0].el.classList.add('fc-hello');
    const sequence = [days, clock, seconds, ...conversation];
    sequence.forEach(node => node.style.visibility = 'hidden');
    sepPad.style.overflowY = 'hidden';
    $('.fc-sep .datesep').style.marginBottom = '1.5vh';
    const epilogue = $('.fc-epilogue'), nextSlot = $('.fc-next');
    const stitch = epilogue.querySelector('path'), line = epilogue.querySelector('p');
    let epilogueObserver, lastMessageReveal;
    let epilogueAnimations = [];
    function revealEpilogue() {
      const reveal = async () => {
        epilogueObserver?.disconnect();
        epilogue.removeAttribute('aria-hidden');
        epilogueAnimations = stitch.getAnimations();
        await Promise.allSettled(epilogueAnimations.map(animation => animation.finished));
        if (!alive) return;

        epilogue.classList.add('is-line-on');
        epilogueAnimations = line.getAnimations();
        await Promise.allSettled(epilogueAnimations.map(animation => animation.finished));
        if (!alive) return;

        sh.reading = null;
        sh.showNext('К октябрю');
      };
      if (!('IntersectionObserver' in window)) { reveal(); return; }
      epilogueObserver = new IntersectionObserver(([entry]) => {
        if (alive && entry.isIntersecting) reveal();
      }, { root: sepPad, threshold: 0.3 });
      epilogueObserver.observe(epilogue.querySelector('svg'));
    }
    function fourteen() {
      if (!alive) return;
      const show = (node, onComplete) => {
        node.style.visibility = 'visible';
        if (K.REDUCE) node.style.opacity = '1';
        else return animate(node, {opacity:[0,1],duration:480,ease:'outSine',onComplete});
      };
      if (K.REDUCE) {
        sequence.forEach(node => show(node));
        onReply?.();
        sepPad.style.overflowY = 'auto';
        revealEpilogue();
        return;
      }
      show(days);
      later(() => {
        arc.style.strokeDasharray = '1 1';
        arc.style.strokeDashoffset = '1';
        hand.setAttribute('transform','rotate(144)');
        show(clock);
        const sweep = {t:0};
        replySweep = animate(sweep, {t:1, delay:250, duration:1500, ease:'inOutSine',
          onUpdate: () => {
            hand.setAttribute('transform', 'rotate(' + (144 + 84*sweep.t) + ')');
            arc.style.strokeDashoffset = 1 - sweep.t;
          },
          onComplete: () => {
            if (!alive) return;
            show(seconds);
            later(() => show(conversation[0]), 660);
            later(() => { show(conversation[1]); onReply?.(); }, 1320);
            // Оставляем пару на экране. Остальная переписка читается ниже.
            later(() => {
              sep.slice(2).forEach(m => show(m.el));
              disc.forEach((m, i) => later(() => {
                if (i === disc.length - 1) {
                  lastMessageReveal = show(m.el, () => { if (alive) revealEpilogue(); });
                } else show(m.el);
              }, 1200 * i));
              sepPad.style.overflowY = 'auto';
            }, 2000);
          }
        });
      }, 900);
    }
    utils.set(julSeq, { opacity: 0 }); utils.set([after, walk, sepPad, hint, bq, night], { opacity: 0 });


    if (part === 'sep') {
      julyPad.remove(); after.remove(); walk.remove();
      nextSlot.append(sh.next);
    } else { sepPad.remove(); hint.remove(); }
    let fog, fogFade, replySweep, alive = true;
    // При уменьшении движения оставляем время на чтение и фотографию.
    let fast = false, readingNote = false;
    const noteBtn=document.createElement('button');
    noteBtn.type='button';noteBtn.className='fog-note';noteBtn.hidden=true;
    noteBtn.textContent='Прочитать записку';
    const pictures=[...bq.querySelectorAll('img')].map(img=>({src:img.src,title:img.alt}));
    noteBtn.onclick=()=>{
      if (!alive || readingNote) return;
      readingNote=true;
      Moments.album(el,pictures,pictures[1],()=>{readingNote=false;});
    };
    walk.append(noteBtn);
    const timers = new Set();
    const later = (fn, ms) => {
      const timer = setTimeout(() => {
        timers.delete(timer);
        if (alive) fn();
      }, part === 'walk' ? ms : K.REDUCE ? 0 : ms);
      timers.add(timer);
      return timer;
    };

    // Ускоряем текущий отрезок, сохраняя каждую смысловую остановку.
    let countdown, targetDay, walkWait, speed;
    function scheduleWalk(fn, normalMs, fastMs) {
      const wait = walkWait = {fn, fastMs, started: performance.now()};
      wait.timer = later(() => { walkWait = null; fn(); }, fast ? fastMs : normalMs);
    }
    function accelerate() {
      if (!alive || fast) return;
      fast = true;
      speed.disabled = true;
      speed.textContent = 'Отсчёт ускорен';
      if (countdown && !countdown.completed) {
        countdown.pause();
        countTo(targetDay);
      }
      if (walkWait) {
        const wait = walkWait;
        clearTimeout(wait.timer); timers.delete(wait.timer);
        wait.timer = later(() => { walkWait = null; wait.fn(); }, Math.max(0, wait.fastMs - (performance.now() - wait.started)));
      }
    }

    // ---------- июль: проявляются и тают, туман наползает ----------
    function july() {
      sh.step(0);
      later(()=>window.BGM?.cue(sh.root,0,3500),4400);
      K.reveal(julSeq, 300, 900);
      later(() => { fog.st.edge = 0; fog.st.d = 1; animate(fog.st, { edge: 1, duration: K.REDUCE ? 0 : 5200, ease: 'inOutSine' }); }, 3000);
      later(() => animate(julSeq, { opacity: 0, filter: ['blur(0px)', 'blur(7px)'], translateY: [0, -6], duration: K.REDUCE ? 0 : 2600, delay: utils.stagger(260), ease: 'inQuad' }), 4600);
      later(() => { sh.root.classList.add('is-fog'); animate(after, { opacity: [0, 1], translateY: [8, 0], duration: K.REDUCE ? 0 : 1400, ease: 'outCubic' }); }, 7800);
      later(() => animate(after, { opacity: 0, filter: ['blur(0px)', 'blur(5px)'], duration: K.REDUCE ? 0 : 1600, ease: 'inQuad' }), 11000);
      later(august, 12400);
    }

    // ---------- август: дни идут сами, 7 августа проступает букет ----------
    const start = new Date(2026, 6, 12);
    const fmt = (d) => d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
    const STOPS = [9, 18, 26, 40, 50]; // 31 августа. Дальше отсчёт продолжает карта.
    let k = 0, day = 0;
    const setDay = (v) => { day = v; n.textContent = v;
      const n10=v%10, n100=v%100;
      const word=n100>=11 && n100<=14?'дней':n10===1?'день':n10>=2 && n10<=4?'дня':'дней';
      walk.querySelector('.fw-l').textContent=word+' тишины';
      walk.style.setProperty('--silence',v/80); const d = new Date(start); d.setDate(d.getDate() + v); date.textContent = fmt(d); };
    function august() {
      julyPad.remove(); after.remove();
      sh.step(1); setDay(0);
      speed = document.createElement('button');
      speed.type = 'button';
      speed.className = 'fog-speed';
      speed.hidden = true;
      speed.textContent = 'Ускорить отсчёт';
      speed.onclick = accelerate;
      walk.appendChild(speed);
      animate(walk, { opacity: [0, 1], duration: K.REDUCE ? 0 : 1200, ease: 'outQuad', onComplete: () => { if (alive) speed.hidden = false; } });
      scheduleWalk(step, 1400, 1400);
    }
    function step() {
      if (k >= STOPS.length || !alive) return;
      countTo(STOPS[k++]);
    }
    function countTo(to) {
      targetDay = to;
      const o = { d: day };
      countdown = animate(o, { d: to, duration: K.REDUCE ? 0 : fast ? 290 : 400 + (to - day) * 160, ease: 'inOutSine', onUpdate: () => alive && setDay(Math.round(o.d)), onComplete: () => { countdown = null; if (alive) arrived(to); } });
    }
    function arrived(to) {
      if (K.REDUCE) setDay(to);
      if (to === 26) {   // 7 августа: туман редеет, букет с подписью стоит около 10 секунд
        window.BGM?.cue(sh.root,.36,1750);
        noteBtn.hidden=false;
        fog.to(0.25, 1400);
        animate(hud, { opacity: 0, duration: 600 });
        animate(bq, { opacity: [0, 1], scale: [0.96, 1], duration: K.REDUCE ? 0 : 1400, ease: 'outCubic' });
        const drift=()=>{
          if(readingNote){later(drift,300);return;}
          window.BGM?.cue(sh.root,.1,2200);
          noteBtn.hidden=true;fog.to(1,2600);
          animate(bq,{opacity:0,duration:K.REDUCE?0:2600,ease:'inQuad'});
          later(()=>{animate(hud,{opacity:1,duration:1200});step();},2600);
        };
        scheduleWalk(drift,9000,4200);
        return;
      }
      if (k === STOPS.length) { noteBtn.hidden=false;noteBtn.textContent='Записка от 7 августа';walk.querySelector('.fog-speed')?.remove(); later(() => { sh.showNext('К сентябрю'); }, 900); return; }
      scheduleWalk(step, 700, 120);
    }

    // ---------- сентябрь: ночь под туманом, «привет», Лиза протирает ----------
    function september() {
      // лист под туманом темнеет до ночи
      animate(night, { opacity: [0, 1], duration: K.REDUCE ? 0 : 2600, ease: 'inOutSine' });
      later(() => {
       sh.root.classList.remove('is-fog'); sh.root.classList.add('is-night', 'fc-fogtop');
        // «привет» светится сквозь туман: над ним туман тоньше
        const hr = sep[0].el.getBoundingClientRect(), fr = fog.cv.getBoundingClientRect();
        const hx = hr.left + hr.width / 2 - fr.left, hy = hr.top + hr.height / 2 - fr.top;
                animate(sepPad, { opacity: [0, 1], duration: K.REDUCE ? 0 : 600 });
        fog.st.gx = hx; fog.st.gy = hy;
        animate(fog.st, { glow: [0, 0.6], duration: K.REDUCE ? 0 : 2200, ease: 'inOutSine' });
        later(() => { animate(hint, { opacity: [0, 1], scale: [0.94, 1], duration: K.REDUCE ? 0 : 600, ease: 'outCubic' }); armWipe(); demo(); }, 2400);
      }, 2700);
    }
    // подсказка жестом: призрачный палец сам протирает полоску тумана, пока Лиза не коснётся
    let demoT = 0, demoOn = true, finger = null;
    function demo() {
      if (!alive || cleared || !demoOn || K.REDUCE) return;
      const cv = fog.cv, w = cv.clientWidth || 393, h = cv.clientHeight || 700;
      if (!finger) { finger = document.createElement('i'); finger.className = 'fc-finger'; el.appendChild(finger); }
      const x0 = w * 0.28, x1 = w * 0.72, y0 = h * 0.62, o = { t: 0 };
      utils.set(finger, { left: x0 + 'px', top: y0 + 'px', opacity: 0, scale: 1.25 });
      createTimeline()
        .add(finger, { opacity: [0, 0.9], scale: [1.25, 1], duration: 450, ease: 'outCubic' })
        .add(o, { t: 1, duration: 1700, ease: 'inOutSine', onUpdate: () => {
          if (!demoOn) return;
          const x = x0 + (x1 - x0) * o.t, y = y0 + Math.sin(o.t * Math.PI * 2) * 26;
          finger.style.left = x + 'px'; finger.style.top = y + 'px';
          fog.dab(x, y, 16, 0.22);
        } })
        .add(finger, { opacity: 0, scale: 1.2, duration: 400, ease: 'inQuad' });
      demoT = setTimeout(demo, 6500);
    }
    function stopDemo() { demoOn = false; clearTimeout(demoT); if (finger) { animate(finger, { opacity: 0, duration: 200 }); } }
    // подсказка мягко дышит, если Лиза 8 секунд не трогает туман; сам туман без касания не уходит
    let cleared = false, wipe;
    function armWipe() {
      const cv = fog.cv; cv.classList.add('is-wipe');
      const clear = hint.querySelector('button');
      clear.disabled = false;
      wipe = new AbortController();
      const { signal } = wipe;
      clear.addEventListener('click', () => check(true), { signal });
      let down = false, last = null, cnt = 0;
      const pos = (e) => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
      const rub = (x, y) => {
        const steps = last ? Math.max(1, Math.ceil(Math.hypot(x - last.x, y - last.y) / 7)) : 1;
        for (let s = 1; s <= steps; s++) {
          const px = last ? last.x + (x - last.x) * s / steps : x, py = last ? last.y + (y - last.y) * s / steps : y;
          fog.dab(px, py, 30 + Math.random() * 8, 0.8 + Math.random() * 0.15);
        }
        last = { x, y }; if (++cnt % 10 === 0) check();
      };
      // касание: круг расходится по туману, подсказка тает
      const ripple = (x, y) => {
        const r = document.createElement('i'); r.className = 'fc-touch'; r.style.left = x + 'px'; r.style.top = y + 'px'; el.appendChild(r);
        animate(r, { scale: [0.3, 2.2], opacity: [0.7, 0], duration: K.REDUCE ? 0 : 700, ease: 'outQuart', onComplete: () => r.remove() });
      };
      cv.addEventListener('pointerdown', (e) => {
        if (cleared || !e.isPrimary || down) return;
        down = true; last = null; cv.setPointerCapture(e.pointerId);
        stopDemo();
        hint.classList.add('is-rubbing');
        const p = pos(e); ripple(p.x, p.y); rub(p.x, p.y); 
      }, { signal });
      cv.addEventListener('pointermove', (e) => { if (down && !cleared) { const p = pos(e); rub(p.x, p.y); } }, { signal });
      const up = (e) => { if (!e.isPrimary || !down) return; down = false; last = null; check(); if (!cleared) hint.classList.remove('is-rubbing'); };
      for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(event, up, { signal });
    }
    function check(byButton = false) {
      if (!alive || cleared || (!byButton && fog.cleared() < 0.4)) return;
      wipe.abort();
      stopDemo();
      hint.hidden = true;
      if (byButton) sh.root.focus({preventScroll:true});
      window.BGM?.cue(sh.root,.87,4400);
      cleared = true; sh.root.classList.remove('fc-fogtop');
      utils.set(hint, { opacity: 0 });
      fogFade = animate(fog.cv, { opacity: 0, duration: K.REDUCE ? 0 : 1800, ease: 'inOutSine',
        onComplete: () => { fog.stop(); fog.cv.remove(); fourteen(); }
      });
    }

    return {
      enter() {
        sh.snow.set(0, true);
        if (part === 'sep') {
          sh.root.classList.add('is-fog');
          fog = Fog(el); fog.st.d = 1; fog.st.edge = 1;
          later(september, 700);
        } else {
          fog = Fog(el); fog.st.d = 0; fog.st.edge = 0;
          july();
        }
      },
      leave() {
        alive = false;
        timers.forEach(timer => clearTimeout(timer));
        timers.clear();
        countdown?.pause();
        walkWait = null;
        wipe?.abort();
        epilogueObserver?.disconnect();
        epilogueAnimations.forEach(animation => animation.cancel());
        lastMessageReveal?.pause();
        stopDemo();
        fogFade?.pause();
        replySweep?.pause();
        fog?.stop();
      },
    };
  };

  window.STOP_PAGES[7] = { open(onClose) {
    const sh = K.Shell({ title: 'Июль — август 2026', steps: 2, onClose });
    K.run(sh, [chapter('walk')]);
  } };
  window.STOP_PAGES[9] = { open(onClose, onReply) {
    const sh = K.Shell({ title: 'Сентябрь 2026', steps: 1, onClose });
    K.run(sh, [chapter('sep', onReply)]);
  } };
})();

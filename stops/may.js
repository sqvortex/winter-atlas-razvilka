/* Остановка 6 — Май (время Лизы UTC+3). Ночной лист.
   1) Опорные реплики перепиской (она справа, он слева): признание 06.05, «Не пропадем…», «Или я🫣» (07.05).
   2) 20 мая, день рождения: две завязанные коробочки «твои подарочки»: большая пульсирует, маленькая вибрирует.
   3) Ночь на 7 мая. Одеяльце и подушка. */
(() => {
  'use strict';
  const { animate, createTimeline, stagger, utils } = anime;
  const asvg = anime.svg;
  const K = window.StopKit;
  const D = (n) => (K.REDUCE ? 0 : n);

  // ---------- 1. ночь: опорные реплики, как переписка (07.12): она справа, он слева ----------
  function night(el, sh) {
    el.innerHTML = `<div class="scene__pad"><div class="page may">
      <p class="page__date">Май 2026</p>
      <p class="datesep" style="margin-top:14px">6 мая</p><div class="slips may__s1"></div>
      <p class="datesep">7 мая</p><div class="slips may__s2"></div>
    </div></div>`;
    const m1 = [
      K.slip('her', '00:32', ['Не ну правда) на столько комфортик мне с тобой, что когда мы расходимся спать, у меня включается воображение иногда, что я тебя обнимаю (подушку). Желание сильное какое то прям🥺']),
      K.slip('his', '00:41', ['Не пропадем, не я, не ты']),
    ];
    const m2 = [
      K.slip('his', '03:42', ['И если все хорошо будет, полечу за 5к км встретится с тобой']),
      K.slip('her', '03:43', ['Или я🫣']),
    ];
    m1.forEach((m) => el.querySelector('.may__s1').appendChild(m.el));
    m2.forEach((m) => el.querySelector('.may__s2').appendChild(m.el));
    // в её первом сообщении прошиваем «я тебя обнимаю (подушку)»
    const t0 = m1[0].el.querySelector('.slip__text');
    t0.innerHTML = t0.textContent.replace('я тебя обнимаю (подушку)', '<span class="may__hl">я тебя обнимаю (подушку)</span>');
    const seps = [...el.querySelectorAll('.page__date, .datesep')];
    const seq = [seps[0], seps[1], m1[0].el, m1[1].el, seps[2], m2[0].el, m2[1].el];
    utils.set(seq, { opacity: 0 });
    const timers = [];
    return {
      theme: 'night',
      enter() {
        sh.root.classList.remove('on-photo'); sh.root.classList.add('is-night'); sh.snow.set(0.1, false);
        const pad = el.querySelector('.scene__pad');
        // одна за другой, с паузой на чтение; лист плавно докручивается до нового сообщения
        seq.forEach(n => n.style.display = 'none');
        const at = [0, 150, 400, 5950, 8100, 8450, 10750];
        seq.forEach((n, i) => timers.push(setTimeout(() => {
          n.style.display = '';
          animate(n, { opacity: [0, 1], translateY: [10, 0], duration: D(800), ease: 'outCubic' });
          const r = n.getBoundingClientRect(), pr = pad.getBoundingClientRect(), over = r.bottom + 16 - pr.bottom;
          if (over > 0) K.glide(pad, pad.scrollTop + over);
          if (n === m1[0].el) timers.push(setTimeout(() => K.stitchUnder(el.querySelector('.may__hl'), 0, 1300), D(1400)));
        }, D(200 + at[i]))));
        timers.push(setTimeout(() => sh.showNext('К подаркам'), D(11900)));
      },
      leave() { timers.forEach(clearTimeout); },
    };
  }

  // ---------- 2. 20 мая: две коробочки ----------
  function box(id, x, y, w, h) {
    const d = w * 0.28, k = d * 0.55, L = 22, cx = x + w / 2, bx = cx + d / 2, by = y - L - k / 2;
    return { id, x, y, w, h, d, k, bx, by, svg: `
    <defs><pattern id="wrap-${id}" width="23" height="23" patternUnits="userSpaceOnUse">
       <rect width="23" height="23" fill="${id==='b1'?'#f7e9cf':'#f0d7cc'}"/>
       <path fill="#ba884b" d="M7 2l1 4 4 1-4 1-1 4-1-4-4-1 4-1Z"/><circle cx="18" cy="18" r="1" fill="#94643d"/>
     </pattern></defs>
     <g id="${id}" class="bx" role="button" tabindex="0" aria-label="${id==='b1'?'Большой подарок':'Маленький подарок'}">
     <ellipse cx="${x + w / 2 + d / 2}" cy="${y + h + 4}" rx="${w * 0.66}" ry="9" fill="#000" opacity=".22"/>
     <g class="body">
      <path class="ink" d="M${x} ${y}h${w}v${h}H${x}Z" fill="url(#wrap-${id})"/>
      <path class="ink" d="M${x + w} ${y}l${d} ${-k}v${h}l${-d} ${k}Z" fill="#c3a582"/>
      <path class="th tv" d="M${cx} ${y + h}V${y}"/>
      <path class="th th1" d="M${x + w + d} ${y + h / 2 - k}L${x + w} ${y + h / 2}H${x}"/>
     </g>
     <text class="may-inside" aria-hidden="true" x="${cx}" y="${y-7}" text-anchor="middle" font-size="26">${id==='b1'?'♥':'✦'}</text>
     <g class="lid">
      <path class="ink" d="M${x - 6} ${y - L}h${w + 12}v${L}H${x - 6}Z" fill="#f9ecd4"/>
      <path class="ink" d="M${x + w + 6} ${y - L}l${d} ${-k}v${L}l${-d} ${k}Z" fill="#d5ba95"/>
      <path class="ink" d="M${x - 6} ${y - L}l${d} ${-k}h${w + 12}l${-d} ${k}Z" fill="#fff7e4"/>
      <path class="th tl" d="M${cx} ${y}V${y - L}l${d} ${-k}"/>
      <g class="bow">
       <path class="th loop" d="M${bx} ${by}C${bx - 34} ${by - 30} ${bx - 44} ${by + 6} ${bx} ${by}"/>
       <path class="th loop" d="M${bx} ${by}C${bx + 34} ${by - 30} ${bx + 44} ${by + 6} ${bx} ${by}"/>
       <path class="th tail" d="M${bx} ${by}q-5 16 -15 28"/>
       <path class="th tail" d="M${bx} ${by}q7 14 19 24"/>
       <circle class="knot" cx="${bx}" cy="${by}" r="3.4" fill="#B0213A"/>
      </g>
     </g>
    </g>` };
  }

  function birthday(el, sh) {
    const A = box('b1', 34, 318, 128, 112), B = box('b2', 238, 352, 88, 76);
    const link = `M${A.bx + 19} ${A.y + 1}C${A.bx + 40} ${A.by + 120} ${B.x - 70} ${B.y + 130} ${B.x - 30} ${B.y + 96}S${B.x + 10} ${B.y + 60} ${B.x} ${B.y + B.h / 2}`;
    el.innerHTML = `<div class="bday may-gifts">
      <svg viewBox="0 145 393 330" aria-label="Две коробочки, перевязанные красной нитью">
        <path class="th link" d="${link}" opacity=".9"/>
        ${A.svg}${B.svg}
      </svg>
      <p class="bday__date">20 мая · День рождения</p>
      <p class="bday__line"></p>
      <p class="bday__cap"></p><p class="gift-hint" hidden>Коснись каждого подарка</p>
    </div>`;
    const s = el, svgEl = el.querySelector('svg');
    const split = (node, txt) => { node.innerHTML = txt.split(' ').map((w) => `<i class="w">${[...w].map((c) => `<span>${c}</span>`).join('')}</i>`).join(' '); return node.querySelectorAll('span'); };
    const draw0 = (els) => { const d = asvg.createDrawable(els); animate(d, { draw: '0 0', duration: 0 }); return d; };
    const live = [], timers = [];
    const keep = (a) => (live.push(a), a);
    const $ = (q) => svgEl.querySelector(q), $$ = (q) => svgEl.querySelectorAll(q);
    let started = false, buzz = 0, gone = false;
    const touched = new Set();
    let heartbeat;

    function run() {
      if (started) return; started = true;
      const inks = draw0($$('.ink'));
      const faces = $$('.ink'); faces.forEach((f) => { f.style.fillOpacity = 0; });
      const thA = draw0($$('#b1 .th:not(.loop):not(.tail)')), thB = draw0($$('#b2 .th:not(.loop):not(.tail)'));
      const loopsA = draw0($$('#b1 .loop')), loopsB = draw0($$('#b2 .loop'));
      const tailsA = draw0($$('#b1 .tail')), tailsB = draw0($$('#b2 .tail'));
      const lnk = draw0($('.link'));
      utils.set($$('.knot'), { scale: 0, transformOrigin: '50% 50%', transformBox: 'fill-box' });
      const cap = split(s.querySelector('.bday__cap'), 'твои подарочки');
      utils.set(cap, { opacity: 0, y: 8 });
      const line = s.querySelector('.bday__line');
      const tl = keep(createTimeline({ defaults: { ease: 'inOutQuad' } }));
      tl.add(inks, { draw: ['0 0', '0 1'], duration: D(900), delay: stagger(D(60)) })
        .add(faces, { fillOpacity: [0, 1], duration: D(500) }, '-=400')
        .add(thA, { draw: ['0 0', '0 1'], duration: D(520), delay: stagger(D(260)) }, '-=100')
        .add(loopsA, { draw: ['0 0', '0 1'], duration: D(560), ease: 'outCubic', delay: stagger(D(180)) })
        .add($('#b1 .knot'), { scale: [0, 1], duration: D(380), ease: 'outBack(3)' }, '-=250')
        .add(tailsA, { draw: ['0 0', '0 1'], duration: D(300), delay: stagger(D(80)) }, '<')
        .add(lnk, { draw: ['0 0', '0 1'], duration: D(900), ease: 'inOutSine' })
        .add(thB, { draw: ['0 0', '0 1'], duration: D(420), delay: stagger(D(200)) }, '-=80')
        .add(loopsB, { draw: ['0 0', '0 1'], duration: D(480), ease: 'outCubic', delay: stagger(D(150)) })
        .add($('#b2 .knot'), { scale: [0, 1], duration: D(340), ease: 'outBack(3)' }, '-=220')
        .add(tailsB, { draw: ['0 0', '0 1'], duration: D(260), delay: stagger(D(70)) }, '<')
        .add(cap, { opacity: [0, 1], y: [8, 0], duration: D(420), delay: stagger(D(28)), ease: 'outQuad' }, '-=100');
      // До открытия. Большая коробочка пульсирует, маленькая вибрирует.
      tl.then(() => {
        if(gone)return;
        sh.showNext('К ночи 7 мая');
        el.querySelector('.gift-hint').hidden=touched.size===2;
        const chars = split(line, 'а девочки тоже этим занимаются?');
        utils.set(chars, { opacity: 0, y: 10 });
        keep(animate(chars, { opacity: [0, 1], y: [10, 0], duration: D(380), delay: stagger(D(40), { start: D(1400) }), ease: 'outQuad' }));
        if (K.REDUCE) return;
        // пульс: два удара и пауза, как сердце
        if(!touched.has('#b1')) heartbeat=keep(animate($('#b1'), { scale: [1, 1.055, 1, 1.035, 1], duration: 1300, ease: 'inOutSine', loop: true, loopDelay: 500, transformOrigin: '50% 100%', transformBox: 'fill-box' }));
        // вибрация: частая мелкая дрожь сериями
        const buzzOn = () => { if(gone || touched.has('#b2')) return; let n = 0; clearInterval(buzz); buzz = setInterval(() => {
          if (++n > 14) { clearInterval(buzz); utils.set($('#b2'), { rotate: 0, x: 0 }); return; }
          utils.set($('#b2'), { rotate: (Math.random() - 0.5) * 3.2, x: (Math.random() - 0.5) * 2.4 }); }, 45); };
        buzzOn(); timers.push(setInterval(buzzOn, 1500));
      });
      // тап по коробочке: телефон в руке тоже дрогнет

      ['#b1', '#b2'].forEach(q => {
        const node = $(q);
        const reveal = () => {
          touched.add(q);
          node.classList.add('is-unwrapped');
          node.setAttribute('aria-label',(q==='#b1'?'Большой':'Маленький')+' подарок открыт. Повторить сюрприз');
          const hint=el.querySelector('.gift-hint');
          if(touched.size===1)hint.textContent='Теперь коснись второго подарка';
          else hint.hidden=true;
        };
        if (AtlasProgress.has(q.slice(1))) reveal();
        const touch = () => {
          K.haptic();
          if(gone)return;
          AtlasProgress.earn(q.slice(1));
          reveal();
          if(q==='#b1') {
            heartbeat?.pause();
            utils.set(node,{scale:1});
          } else {
            clearInterval(buzz);
            utils.set(node,{rotate:0,x:0});
          }
          Moments.surprise(node,q==='#b1');
          const lid = node.querySelector('.lid');
          if (!K.REDUCE && lid.animate) lid.animate([{opacity:.85},{opacity:1}], {duration:420});
        };
        node.addEventListener('click',touch);
        node.addEventListener('keydown',e => { if (['Enter',' '].includes(e.key)) { e.preventDefault(); touch(); } });
      });
    }
    return {
      theme: 'night',
      enter() { sh.root.classList.remove('on-photo'); sh.root.classList.add('is-night'); sh.snow.set(0, false); run(); },
      leave() { gone=true; live.forEach((a) => a.pause && a.pause()); timers.forEach(clearInterval); clearInterval(buzz); },
    };
  }

  // 7 мая. Левая страница — Минск, правая — Нижний Новгород.
  function houses(){
    const quilt=`<g transform="translate(-41 157) rotate(4 41 22)" stroke-linejoin="round">
      <path d="M4 13Q7-6 28 1L71 4Q81 6 79 25L83 38Q62 44 44 39L6 42Q-3 32 4 13Z" fill="#436780" stroke="#394e67"/>
      <path d="M4 9Q13-4 30 1L71 4Q80 5 80 21L83 33Q66 39 42 34L4 37Q0 24 4 9Z" fill="url(#mn-quilt)" stroke="#567688"/>
      <path d="M1 14Q6-4 24 0Q52 5 73 3Q84 7 80 16Q63 20 48 16T16 16Q7 17 1 14" fill="#f3e8c9" stroke="#ba9876"/>
      <path d="M3 10Q11 14 31 11T57 12T81 11M5 33Q22 29 44 31T81 29" fill="none" stroke="#fdf1cd" stroke-width="1.4" stroke-dasharray="3 2"/>
      <path d="M14 16Q18 19 13 29M66 18Q63 25 68 32" stroke="#305269" stroke-width="2" opacity=".58" fill="none"/>
    </g>`;
    const pillow=`<g transform="rotate(-8 0 177)" stroke-linejoin="round">
      <path d="M-39 155Q-44 144-29 153Q0 146 29 154Q47 146 39 160Q45 173 38 188Q46 202 30 195Q0 204-32 195Q-46 202-39 188Q-46 173-39 155Z" fill="url(#mn-silk)" stroke="#ac7d62" stroke-width="1.6"/>
      <path d="M-35 157Q0 148 35 159Q41 174 34 191Q0 200-34 191Q-41 174-35 157Z" fill="none" stroke="#ba8669" stroke-dasharray="2 2"/>
      <path d="M-36 157L-25 164M35 158L27 165M-35 191L-27 185M35 191L24 184" stroke="#d7ad91" stroke-width="2"/>
      <path d="M-9 183Q1 179 8 165M-4 180Q-11 177-11 170Q-4 172-4 180M0 176Q4 171 11 176Q7 181 0 176" fill="#779480" stroke="#557764"/>
      <g fill="#c56c71"><circle cx="7" cy="165" r="3"/><circle cx="11" cy="168" r="3"/><circle cx="5" cy="170" r="3"/></g>
      <circle cx="8" cy="168" r="1.8" fill="#ffe2a1"/>
    </g>`;
    function cottage(x,left){
      const roof=left?'#49627a':'#90505a',wall=left?'#e7c7a2':'#ebc4ae';
      return `<g transform="translate(${x} 0)">
        <path d="M-73 222V113L0 52L73 113V222Z" fill="${wall}" stroke="#73535a" stroke-width="1.2"/>
        <path d="M0 55L73 113V222H60V126Z" fill="#755263" opacity=".17"/>
        <path d="M-72 129H72M-72 140H72M-72 151H72M-72 162H72M-72 173H72M-72 184H72M-72 195H72M-72 206H72M-72 217H72" stroke="#966550" stroke-width=".8" opacity=".37"/>
        <path transform="scale(${left?-1:1} 1)" d="M38 94V58H55V108Z" fill="#905f56"/><path transform="scale(${left?-1:1} 1)" d="M35 54H58V61H35Z" fill="#624957"/>
        <path d="M-86 117L0 43 86 117 78 125 0 62-78 125Z" fill="${roof}" stroke="#433949" stroke-width="1.4"/>
        <path d="M-81 118L0 51 81 118" stroke="#ffe0a6" stroke-dasharray="4 3" fill="none" stroke-width="1.5"/>
        <circle cy="96" r="14" fill="#ffead0" stroke="#9e7764"/>
        <circle cy="96" r="10" fill="#45536c"/><circle class="mn-light" cy="96" r="10" fill="#ffe292"/>
        <path d="M0 85V107M-11 96H11" stroke="#ad805c" stroke-width="2"/>
        <rect x="-60" y="118" width="120" height="90" rx="3" fill="#fff1d4" stroke="#bc906b"/>
        <rect x="-55" y="123" width="110" height="81" fill="#384865"/>
        <rect class="mn-light" x="-55" y="123" width="110" height="81" fill="url(#mn-amber)"/>
        <path d="M-55 124Q-51 152-42 162L-49 201H-55ZM55 124Q51 152 42 162L49 201H55Z" fill="#fce2bc" opacity=".78"/>
        <path d="M-55 124Q-30 145 0 125Q30 145 55 124" stroke="#fbe0bf" stroke-width="4" fill="none"/>
        <ellipse cy="199" rx="48" ry="5" fill="#413242" opacity=".34"/>
        ${left?quilt:pillow}
        <path d="M-64 203H64L67 210H-67Z" fill="#fff0d6" stroke="#ba8c67"/>
        <path d="M-64 211H64" stroke="#805859" stroke-width="2"/>
        <path class="mn-shade" d="M-73 222V113L0 52L73 113V222Z" fill="#23345b" opacity=".34"/>
      </g>`;
    }
    const route='M12 219C51 240 158 215 145 165C137 122 48 122 40 170C33 213 93 204 131 212C165 220 181 239 200 239C219 239 235 220 269 212C307 204 367 213 360 170C352 122 263 122 255 165C242 215 349 240 388 219';
    return `<svg class="mn-sky" viewBox="0 0 400 255" role="img" aria-label="В окне минского домика — одеяло, в Нижнем Новгороде — подушка. Красная нить обнимает их обоих.">
      <defs>
        <linearGradient id="mn-evening" x2="0" y2="1"><stop stop-color="#8994b8"/><stop offset=".69" stop-color="#f6c39f"/><stop offset="1" stop-color="#e6c6b0"/></linearGradient>
        <linearGradient id="mn-night" x2="0" y2="1"><stop stop-color="#283955"/><stop offset=".65" stop-color="#636487"/><stop offset="1" stop-color="#ad8793"/></linearGradient>
        <radialGradient id="mn-amber"><stop stop-color="#fff5c3"/><stop offset=".6" stop-color="#ffce7e"/><stop offset="1" stop-color="#da8752"/></radialGradient>
        <linearGradient id="mn-silk" x2=".35" y2="1"><stop stop-color="#fff8e4"/><stop offset=".56" stop-color="#fff3d7"/><stop offset="1" stop-color="#d8ae99"/></linearGradient>
        <pattern id="mn-quilt" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <path fill="#7098a4" d="M0 0H18V18H0Z"/><path fill="#aec6c2" d="M0 0H9V9H0ZM9 9H18V18H9Z"/><path stroke="#f3dfb4" d="M0 9H18M9 0V18" stroke-width="1"/>
        </pattern>
        <clipPath id="mn-cut"><path d="M1 218V94Q55 34 130 29Q208-18 292 30Q349 29 399 91V216Q311 250 206 244T1 218Z"/></clipPath>
      </defs>
      <g clip-path="url(#mn-cut)">
        <path fill="url(#mn-evening)" d="M0 0H400V250H0Z"/>
        <g class="mn-night"><path fill="url(#mn-night)" d="M0 0H400V250H0Z"/>
          ${Array.from({length:48},(_,i)=>`<circle cx="${12+i*59%380}" cy="${9+i*71%118}" r="${i%7?1:1.75}" fill="#ffe8b6"/>`).join('')}
          <path d="M202 28A18 18 0 1 0 221 55Q193 54 202 28" fill="#fff0bf"/>
          <path d="M145 43l2 7 6 2-6 2-2 7-2-7-6-2 6-2ZM253 28l1 5 5 1-5 1-1 5-1-5-5-1 5-1Z" fill="#ffdc8d"/>
        </g>
        <path d="M0 160Q55 109 173 167T400 132V250H0" fill="#627681"/>
        <path d="M0 189Q100 206 245 161T400 180V248H0Z" fill="#3c5961"/>
        <path d="M0 227Q127 194 202 225T400 205V248H0Z" fill="#b9b89d"/>
        ${cottage(92,true)}${cottage(308,false)}
        ${[6,177,192,218,394].map((x,i)=>`<g transform="translate(${x} 221) scale(${i%2?.61:.82})"><path d="M0 0Q-26-6-14-36Q-12-85 0-98Q14-79 14-38Q26-9 0 0" fill="#42625f"/><path d="M0 0V-75M0-20L-9-35M0-40L9-57" stroke="#a3a889" stroke-width="2" fill="none"/></g>`).join('')}
      </g>
      <g fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path class="mn-thread" d="${route}" stroke="#ffe0b6" stroke-width="4.3" opacity=".58"/>
        <path class="mn-thread" d="${route}" stroke="var(--thread)" stroke-width="2.75"/>
      </g>
    </svg>`;
  }
  function bedtime(el,sh) {
    const lines=[
      ['Влад','03:45','Спокойной ночи 🥰'],
      ['Лиза','03:45','Сладких снов🥰'],
      ['Влад','03:45','Обнимаю одеяльце 😊'],
      ['Лиза','03:46','Подушку))']
    ];
    el.innerHTML=`<div class="scene__pad mn-pad"><article class="mn-page">
      <p class="page__date">Ночь на 7 мая · 03:45</p>
      <h2>Одеяльце и подушка</h2>
      <div class="mn-houses">${houses()}
        <div class="mn-cities"><span>Минск</span><span>Нижний Новгород</span></div>
      </div>
      <ol class="mn-dialog">${lines.map(([who,time,text])=>`<li><small>${who} · ${time}</small><span>${text}</span></li>`).join('')}</ol>
      <p class="mn-final">В ту ночь между нами всё ещё была тысяча километров. <em>А мне <span class="mn-whole">почему-то</span> казалось, что ты совсем рядом.</em></p>
    </article></div>`;
    const pad=el.querySelector('.mn-pad'), items=[...el.querySelectorAll('li')];
    const paths=[...el.querySelectorAll('.mn-thread')];
    let dead=false, timer, motions=[];
    function after(ms,fn){
      if(dead)return;
      if(K.REDUCE)fn();
      else timer=setTimeout(()=>{if(!dead)fn();},ms);
    }
    function finish(){
      el.classList.add('mn-close');
      after(900,()=>{
        el.classList.add('mn-written');
        after(1150,()=>{sh.reading=pad;sh.showNext();});
      });
    }
    function embrace(){
      if(K.REDUCE || !paths[0].animate){
        paths.forEach(p=>p.style.visibility='visible');finish();return;
      }
      motions=paths.map(p=>{
        const length=Math.ceil(p.getTotalLength());
        p.style.strokeDasharray=length+' '+length;
        p.style.visibility='visible';
        return p.animate([{strokeDashoffset:String(length)},{strokeDashoffset:'0'}],
          {duration:3500,easing:'cubic-bezier(.36,.03,.44,1)',fill:'forwards'});
      });
      // Гасим оба окна одним изменением класса только после двух штрихов.
      Promise.all(motions.map(a=>a.finished)).then(()=>after(750,finish),()=>{});
    }
    function tell(i){
      items[i].classList.add('mn-said');
      if(i===3)after(1120,embrace);
      else after(i===1?1450:1260,()=>tell(i+1));
    }
    return {
      theme:'day',enter(){
        sh.snow.set(0,true);
        window.BGM?.cue(sh.root,.52,2200);
        el.classList.add('mn-dusk');
        after(650,()=>tell(0));
      },
      leave(){dead=true;clearTimeout(timer);motions.forEach(a=>a.cancel());}
    };
  }

  function open(onClose) {
    const sh = K.Shell({ title: 'Май 2026', steps: 3, onClose, cls: 'is-night' });
    K.run(sh, [night, birthday, bedtime]);
  }
  window.STOP_PAGES[5] = { open };
})();

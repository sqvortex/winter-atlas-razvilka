/* Ноябрь. Время Лизы, UTC+3. */
(() => {
  'use strict';
  const { animate, utils, stagger } = anime;
  const K = window.StopKit;
  const W = window.NOV_WORDS;
  const D = (n) => (K.REDUCE ? 0 : n);

  // У всех четырёх листов один порядок: сначала последняя строка, потом переход.
  function closePage(sh, coda, delay, onRead) {
    const finish = () => {
      if (sh.closed) return;
      onRead?.();
      sh.showNext();
    };
    if (K.REDUCE) {
      coda.style.opacity = 1;
      finish();
      return;
    }
    animate(coda.querySelectorAll('line'), {
      scaleX: [0, 1], duration: 230, delay: stagger(75, { start: delay }), ease: 'outQuad',
    });
    return animate(coda, {
      opacity: [0, 1], translateY: [9, 0], duration: 950, delay, ease: 'outCubic', onComplete: finish,
    });
  }

  function bindNote(button, dialog) {
    button.onclick = () => {
      button.focus({ preventScroll: true });
      dialog.showModal();
      const thread = dialog.querySelector('.thread');
      if (thread) thread.scrollTop = 0;
    };
    dialog.querySelector('button').onclick = () => dialog.close();
    dialog.onclick = e => { if (e.target === dialog) dialog.close(); };
  }

  function nearby(el, sh) {
    el.innerHTML = `<div class="scene__pad nv-start"><div class="nv-page nv-near">
      <p class="page__date">5 ноября</p>
      <img class="nv-art" src="media/nov/near.webp?v=25" width="1200" height="600"
        alt="Под лампой лежат наушники с бордовым шнуром. Рядом свободное кресло.">
      <div class="nv-first"></div>
      <p class="page__date nv-sep">9 ноября</p>
      <div class="slips"></div>
    </div></div>`;
    const first = K.slip('his', '13:11', [
      'А так ты рядом у меня под ручкой и я могу хоть шептать в микро и ты будешь слышать',
      'Прям тут',
    ]).el;
    el.querySelector('.nv-first').append(first);
    const here = first.lastElementChild;
    const replies = [
      K.slip('her', '15:06', 'Может так сильно жду вечера').el,
      K.slip('his', '15:07', 'Может меня не хватает').el,
      K.slip('her', '15:07', 'Именно').el,
    ];
    el.querySelector('.slips').append(...replies);
    const date = el.querySelector('.nv-sep');
    const end = K.coda('Мне нравилось представлять, что ты сидишь совсем рядом');
    el.querySelector('.nv-page').append(end);
    let closing;
    return {
      theme: 'night',
      enter() {
        sh.snow.set(0, false);
        K.reveal(first, 350);
        K.reveal([here, date], 2100, 1550);
        K.reveal(replies, 3920, 900);
        closing = closePage(sh, end, 7200);
      },
      leave() { closing?.pause(); },
    };
  }

  function move(el, sh) {
    el.innerHTML = `<div class="scene__pad nv-plans"><div class="nv-page nv-move">
      <p class="page__date">11 ноября</p>
      <div class="slips"></div>
      <section class="nv-album">
        <h2>Наши планы</h2>
        <img class="nv-art" src="media/nov/plans.webp?v=25" decoding="async" width="1200" height="600"
          alt="Планы на переезд и прогулку по Минску. Нить от коробок у компьютера ведёт к набережной.">
        <div class="nv-menu">
          <p>Рёбра барбекю<br>Драники<br>Гуляш · жульен</p>
          <button type="button" aria-haspopup="dialog" disabled>Что на ужин?<span>11–12 ноября</span></button>
        </div>
      </section>
    </div></div>
    <dialog class="nv-note" aria-label="Переписка об ужине">
      <header>Что на ужин?<button type="button" aria-label="Закрыть переписку" autofocus>×</button></header>
      <div class="thread" tabindex="0"></div>
    </dialog>`;
    const slips = [
      K.slip('her', '17:56', ['Я все равно переезжаю к тебе', 'Мне просто компык поставить']).el,
      K.slip('his', '17:57', 'Мы будем гулять').el,
    ];
    el.querySelector('.slips').append(...slips);
    const note = el.querySelector('dialog'), thread = note.querySelector('.thread');
    const album = el.querySelector('.nv-album'), menu = album.querySelector('button');
    // Декодируем рисунок, пока читают первые реплики. Переход не зависит от сети.
    album.querySelector('img').decode().catch(() => {});
    const groups = [
      { sep: '11 ноября', msgs: [
        K.T('his', '17:57', 'Мы не будем играть в каспухтер если что'),
        K.T('her', '18:00', 'Вообщем хочу на ужин ребра свиные барбекю'),
        K.T('her', '18:00', 'Сделаешь?'),
        K.T('his', '18:01', 'Я не рожден для готовки'),
        K.T('his', '18:01', 'У меня в холодильнике десяток яиц и 4 пачки пельменей с чибупицами'),
        K.T('her', '18:02', 'Хочу дранники еще'),
        K.T('her', '18:03', 'А еще хочу чтобы ты подстрелил утку и сделал гуляшик'),
        K.T('her', '18:03', 'И жульен хочу'),
      ] },
      { sep: '12 ноября', msgs: [
        K.T('his', '16:26', 'И мне нужен шеф повар из нижнего Новгорода'),
        K.T('his', '16:27', 'Который гуляет'),
        K.T('his', '16:27', 'И смотрит красивый город Минск'),
      ] },
    ];
    for (const group of groups) {
      const date = document.createElement('p');
      date.className = 'datesep';
      date.textContent = group.sep;
      thread.append(date, ...group.msgs.map(m => m.el));
    }
    bindNote(menu, note);
    const end = K.coda('Мне нравилось, как мы представляли самые обычные дни вместе');
    el.querySelector('.nv-page').append(end);
    let closing, reveal;
    return {
      theme: 'night',
      enter() {
        sh.snow.set(0, false);
        K.reveal(slips, 180, 1300);
        reveal = animate(album, {
          opacity: [0, 1], translateY: [12, 0], duration: D(900), delay: D(2200), ease: 'outCubic',
          onComplete: () => { menu.disabled = false; },
        });
        closing = closePage(sh, end, 4350);
      },
      leave() { closing?.pause(); reveal?.pause(); note.close(); },
    };
  }

  function call(el, sh) {
    const photo = 'media/nov/cats.jpg?v=25';
    el.innerHTML = `<div class="scene__pad"><div class="nv-page nv-night">
      <figure class="nv-print">
        <button type="button" aria-label="Увеличить фотографию кошек" aria-haspopup="dialog">
          <img width="960" height="1280" src="${photo}" alt="Две кошки спят вместе в кресле">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="6.5"/><path d="M15 15l6 6M7 10h6m-3-3v6"/></svg>
        </button>
        <figcaption>Обормотики спят вместе
          <time datetime="2026-11-15T03:28:21+03:00">Влад · 15 ноября · 03:28</time>
        </figcaption>
      </figure>
      <section class="nv-memory">
        <p class="page__date">16 ноября</p>
        <h2>Первая ночь на звонке</h2>
        <div class="nv-view" aria-hidden="true">
          <div class="nv-sky"><div class="nv-shadow"><i></i></div><div class="nv-sun"></div></div>
          <svg viewBox="0 0 360 144" fill="none">
            <defs>
              <path id="nv-trail" d="M116 -87 C111 -64 12 -101 18 -59 C22 -32 51 -46 41 -58 C31 -69 6 -29 17 10 S66 70 50 107 C32 153 85 146 127 136 S208 125 255 141 S356 148 344 115 C334 92 309 114 330 129"/>
              <mask id="nv-draw" maskUnits="userSpaceOnUse" x="0" y="-110" width="360" height="270">
                <use class="nv-yarn" href="#nv-trail" stroke="white" stroke-width="7" stroke-linecap="round"/>
              </mask>
            </defs>
            <g mask="url(#nv-draw)" stroke-linecap="round">
              <use href="#nv-trail" y="1.1" stroke="#573224" stroke-opacity=".14" stroke-width="3.3"/>
              <use href="#nv-trail" y=".75" stroke="#462116" stroke-opacity=".24" stroke-width="2.5"/>
              <use href="#nv-trail" stroke="#6c1f35" stroke-width="2.35"/>
              <use href="#nv-trail" y="-.24" stroke="#9e374b" stroke-width="1.62"/>
              <use href="#nv-trail" y="-.15" stroke="#691429" stroke-opacity=".62" stroke-width=".95" stroke-dasharray="1 2.15"/>
              <use href="#nv-trail" y="-.63" stroke="#ffcfad" stroke-opacity=".63" stroke-width=".65" stroke-dasharray="1.2 1.95" stroke-dashoffset="-1"/>
            </g>
          </svg>
        </div>
        <div class="nv-result">
          <button type="button" class="nv-recall">Вспомнить ту ночь</button>
          <div class="nv-hours" aria-live="polite" hidden>
            <p><time datetime="2026-11-16T04:51:52+03:00">04:52</time> → <time datetime="2026-11-16T10:25:03+03:00">10:25</time></p>
            <time datetime="PT5H33M11S">5 часов 33 минуты 11 секунд</time>
          </div>
        </div>
      </section>
    </div></div>
    <dialog class="nv-zoom" aria-label="Обормотики спят вместе">
      <button type="button" aria-label="Закрыть фотографию" autofocus>×</button>
      <img src="${photo}" width="960" height="1280" alt="Две кошки спят вместе в кресле">
    </dialog>`;
    const zoom = el.querySelector('dialog'), recall = el.querySelector('.nv-recall');
    bindNote(el.querySelector('.nv-print button'), zoom);
    const memory = el.querySelector('.nv-memory'), hours = el.querySelector('.nv-hours');
    const end = K.coda('Мы уснули, не положив трубку');
    hours.append(end);
    const yarn = el.querySelector('.nv-yarn');
    const length = Math.ceil(el.querySelector('#nv-trail').getTotalLength());
    yarn.style.strokeDasharray = length;
    yarn.style.strokeDashoffset = length;
    let closing, draw;
    function remember() {
      K.haptic();
      recall.hidden = true;
      hours.hidden = false;
      memory.classList.add('is-dawn');
      window.BGM?.cue(sh.root, .72, D(3200));
      if (K.REDUCE) yarn.style.strokeDashoffset = 0;
      else {
        draw = animate(yarn, { strokeDashoffset: 0, duration: 3550, ease: 'inOutSine' });
        K.reveal([hours.firstElementChild, hours.querySelector(':scope > time')], 2850, 620);
      }
      closing = closePage(sh, end, 4230, () => AtlasProgress.earn('call'));
    }
    return {
      theme: 'night',
      enter() {
        sh.snow.set(0, false);
        window.BGM?.cue(sh.root, .48, 1450);
        recall.addEventListener('click', remember, { once: true });
      },
      leave() { closing?.pause(); draw?.pause(); zoom.close(); },
    };
  }


  function morning(el, sh) {
    const R = 82, C = R + 30, S = C * 2;   // 07.12: кружок меньше, сидит в правом нижнем углу экрана звонка
    const st = Array.from({ length: 40 }, (_, i) => {
      const n = 40, a1 = (i / n) * Math.PI * 2 - Math.PI / 2, a2 = a1 + (Math.PI * 2 / n) * 0.55, r = R + 14;
      const p = (a) => `${(C + r * Math.cos(a)).toFixed(1)} ${(C + r * Math.sin(a)).toFixed(1)}`;
      return `<path class="hoop__st" d="M${p(a1)}A${r} ${r} 0 0 1 ${p(a2)}"/>`;
    }).join('');
    el.innerHTML = `<div class="scene__pad"><div class="page nov3">
      <p class="page__cap nov3__lead">А на следующую ночь — ещё дольше.</p>
      <p class="page__date">17 ноября 2026</p>
      <figure class="nov3__shot nov3__call"><img src="media/nov/call-full.png" alt="Звонок с Лизой, 8:02:34"><svg class="nov3__x" viewBox="0 0 300 60" preserveAspectRatio="none" aria-hidden="true"><path d="M6 2l12 12M18 2L6 14M282 2l12 12M294 2l-12 12"/></svg>
      <div class="hoop" style="width:${S}px;height:${S}px">
        <div class="nv-crop">
          <video class="hoop__v" src="media/nov/dog.mp4" poster="media/nov/dog-start.webp?v=25" playsinline preload="metadata"></video>
        </div>
        <svg class="hoop__svg" viewBox="0 0 ${S} ${S}" aria-hidden="true">
          <circle class="hoop__band" cx="${C}" cy="${C}" r="${R + 14}"/>
          <circle class="hoop__rim" cx="${C}" cy="${C}" r="${R + 22}"/>
          <circle class="hoop__rim" cx="${C}" cy="${C}" r="${R + 6}"/>
          ${st}
          <circle class="hoop__pr" cx="${C}" cy="${C}" r="${R - 5}" transform="rotate(-90 ${C} ${C})"/>
          <g transform="translate(${C} ${C})"><g class="hoop__btn"><circle r="24"/><path d="M-6 -9L10 0L-6 9Z"/></g></g>
        </svg>
        <button class="hoop__hit" type="button" aria-label="Включить видео со звуком"></button>
      </div></figure>
      <p class="page__cap nov3__len">Звонок длиной 8 часов 2 минуты</p>
      <p class="page__cap nov3__time">Коснись кружка, чтобы включить звук</p>
      <div class="slips nov3__v"></div>
      <div class="page__sec nov3__m"><p class="page__date">18 ноября, утро</p><div class="slips"></div></div>
    </div></div>`;
    const mor = [K.slip('his', '03:50', 'Ну се, не могу уснуть без тебя'), K.slip('her', '12:23', 'А я седня проснулась рядом не было звонка с тобой, растроилась🙄')];
    mor.forEach((m) => { el.querySelector('.nov3__m .slips').appendChild(m.el); m.el.style.opacity = 1; });
    const cd = K.coda('За тысячу километров друг от друга мы с тобой научились засыпать рядом.');
    el.querySelector('.nov3').appendChild(cd);
    const v = el.querySelector('video'), btn = el.querySelector('.hoop__btn'), pr = el.querySelector('.hoop__pr'), tEl = el.querySelector('.nov3__time');
    const voice = K.slip('his', '12:35', null, { src: 'media/nov/01', words: W['01'], dur: 9 });
    el.querySelector('.nov3__v').appendChild(voice.el); voice.el.style.opacity = 1;
    const PR = 2 * Math.PI * (R - 5); pr.style.strokeDasharray = PR; pr.style.strokeDashoffset = PR;
    let raf = 0, closing;
    const fmt = (s) => `0:${String(Math.floor(s)).padStart(2, '0')}`;
    const tick = () => {
      const d = v.duration || 10.8;
      pr.style.strokeDashoffset = PR * (1 - Math.min(1, v.currentTime / d));
      const time = `${fmt(v.currentTime)} / ${fmt(d)}`;
      if (tEl.textContent !== time) tEl.textContent = time;
      if (!v.paused) raf = requestAnimationFrame(tick);
    };
    const mediaButton = el.querySelector('.hoop__hit');
    function retryVideo() {
      if (!el.isConnected) return;
      cancelAnimationFrame(raf);
      window.BGM?.duck(false,v);
      mediaButton.textContent = 'Повторить';
      mediaButton.setAttribute('aria-label','Повторить загрузку видео');
      tEl.textContent = 'Видео не загрузилось. Коснись кружка ещё раз.';
    }
    v.addEventListener('error',retryVideo);
    v.addEventListener('play', () => {
      mediaButton.textContent = '';
      mediaButton.setAttribute('aria-label','Поставить видео на паузу');
      K.takeControl(el.querySelector('.scene__pad'));
      v.scrollIntoView({block:'nearest', behavior: K.REDUCE ? 'instant' : 'smooth'});
      window.BGM && window.BGM.duck(true, v); animate(btn, { opacity: 0, scale: 0.8, duration: D(350), ease: 'inQuad' }); tick(); });
    v.addEventListener('pause', () => { mediaButton.setAttribute('aria-label','Продолжить видео'); window.BGM && window.BGM.duck(false, v); cancelAnimationFrame(raf); animate(btn, { opacity: 1, scale: 1, duration: D(350), ease: 'outCubic' }); });
    v.addEventListener('ended', () => { mediaButton.setAttribute('aria-label','Посмотреть ещё раз'); pr.style.strokeDashoffset = 0; tEl.textContent = 'Посмотреть ещё раз'; });
    el.querySelector('.hoop__hit').addEventListener('click', () => {
      K.stopAllVoices();
      animate(el.querySelector('.hoop'), { scale: [1, 0.975, 1], duration: D(380), ease: 'outQuad' });
      if (v.error) v.load();
      if (v.paused) { v.muted = false; v.play().catch(err => {
        if (err.name !== 'AbortError') retryVideo();
      }); } else v.pause();
    });
    voice.voice.audio.addEventListener('play', () => { if (!v.paused) v.pause(); });
    const shot = el.querySelector('.nov3__shot'), date = el.querySelector('.page__date'), cap = el.querySelector('.nov3__len');
    const hoop = el.querySelector('.hoop'), rest = [tEl, el.querySelector('.nov3__v'), el.querySelector('.nov3__m')], lead = el.querySelector('.nov3__lead');
    const sts = el.querySelectorAll('.hoop__st');
    // При прокрутке подпись не должна оставаться над чужой карточкой голосового.
    const visibility = new IntersectionObserver(([entry]) => {
      tEl.style.visibility = entry.intersectionRatio < .25 ? 'hidden' : '';
    }, { root: el.querySelector('.scene__pad'), threshold: .25 });
    utils.set([lead, date, shot, cap, hoop, ...rest], { opacity: 0 }); utils.set(sts, { opacity: 0 });
    return {
      theme: 'night',
      enter() {
        sh.root.classList.remove('on-photo'); sh.root.classList.add('is-night'); sh.snow.set(0.1, false);
        window.BGM?.cue(sh.root,.65,1450);
        window.FINALE?.warm();
        K.reveal([lead, date, shot], 150, 250);
        visibility.observe(hoop);
        animate(hoop, { opacity: [0, 1], scale: [0.6, 1], duration: D(800), delay: D(1400), ease: 'outBack(1.4)' });
        K.reveal([cap], 2000, 0);
        // край прошивается: стежки ложатся по кругу
        animate(sts, { opacity: [0, 1], duration: D(140), delay: stagger(D(30), { start: D(1300) }) });
        K.reveal(rest, 2200, 700);
        closing = closePage(sh, cd, 4400);
      },
      leave() { visibility.disconnect(); closing?.pause(); v.pause(); cancelAnimationFrame(raf); K.stopAllVoices(); },
    };
  }

  window.STOP_PAGES[11] = { open(onClose) {
    const sh = K.Shell({ title: 'Ноябрь 2026', steps: 4, onClose, cls: 'is-night nv' });
    K.run(sh, [nearby, move, call, morning]);
    // Карта нужна при раскрытии и сворачивании листа, но дорога при перерисовке под ним.
    const close = sh.close;
    sh.close = () => {
      sh.root.classList.remove('nv-open');
      close();
    };
    Promise.allSettled(sh.root.getAnimations().map(a => a.finished)).then(() => {
      if (!sh.closed) sh.root.classList.add('nv-open');
    });
  } };
})();

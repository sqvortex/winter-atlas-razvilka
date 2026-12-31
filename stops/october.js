/* Остановка 11 — Октябрь: «Можно забронировать твоё время?» (08.10 → 16.10, время Лизы UTC+3).
   Одна страница ежедневника на бумаге: её просьба, бронь на 15-е, и ночь на 16-е — её фото «Лечу лечу». */
(() => {
  'use strict';
  const { animate } = anime;
  const K = window.StopKit;

  function diary(el, sh) {
    const first = 3; // 1 октября 2026 — четверг (пн = 0)
    const cells = [];
    for (let i = 0; i < first; i++) cells.push('<span class="cal__d is-empty"></span>');
    for (let d = 1; d <= 31; d++) cells.push(`<button type="button" class="cal__d${d === 8 ? ' is-today' : ''}${d === 15 ? ' is-target' : ''}" data-d="${d}">${d}</button>`);
    el.innerHTML = `<div class="scene__pad"><div class="page oct">
      <div class="oct__a"><p class="page__date">8 октября 2026</p><div class="slips oct__s1"></div></div>
      <div class="diary oct__page">
        <p class="diary__m">Октябрь</p>
        <div class="cal__w">${['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'].map((w) => `<span>${w}</span>`).join('')}</div>
        <div class="cal__g">${cells.join('')}</div>
        <p class="diary__note">Отметь 15 октября</p>
      </div>
      <div class="slips oct__s2"></div>
      <div class="page__sec oct__night">
        <p class="page__date">Ночь на 16 октября</p>
        <figure class="print oct__photo" style="--r:2deg"><img src="media/oct/lechu.jpg" alt="Ночная приборная панель машины"></figure>
        <div class="slips oct__s3"></div>
      </div>
    </div></div>`;
    const s1 = [K.slip('her', '11:20', ['Привет, можно заранее забронировать твое время?)', 'На 15 число', 'Ночь'])];
    const s2 = [K.slip('his', '11:22', ['Приветик', 'Ну вроде я свободен']), K.slip('her', '11:24', 'Ну просто, чтобы планы не делал)')];
    const s3 = [K.slip('her', '00:15', 'Лечу лечу')];
    const cd = K.coda('Написал тебе «Ну вроде я свободен». Как будто мне ещё надо было подумать.');
    el.querySelector('.oct__night').appendChild(cd);
    s1.forEach((m) => el.querySelector('.oct__s1').appendChild(m.el));
    s2.forEach((m) => el.querySelector('.oct__s2').appendChild(m.el));
    s3.forEach((m) => el.querySelector('.oct__s3').appendChild(m.el));
    [...s1, ...s3].forEach((m) => { m.el.style.opacity = 1; });
    const page = el.querySelector('.oct__page'), note = el.querySelector('.diary__note'), d15 = el.querySelector('[data-d="15"]');
    const top = el.querySelector('.oct__a'), night = el.querySelector('.oct__night');
    const replies = el.querySelector('.oct__s2');
    replies.style.display = night.style.display = 'none';
    let done = false;
    note.setAttribute('role','status');
    for(const day of el.querySelectorAll('.cal__d[data-d]:not(.is-target)')){
      day.tabIndex=-1;
      day.setAttribute('aria-label',day.dataset.d+' октября');
    }
    el.querySelectorAll('.cal__d[data-d]').forEach((b) => b.addEventListener('click', () => {
      if (done) return;
      if (b !== d15) {
        d15.classList.add('is-suggested');
        if(!K.REDUCE) animate(d15, {scale:[1,1.12,1],duration:450,ease:'outQuad'});
        return;
      }
      replies.style.display = night.style.display = '';
      done = true; d15.classList.remove('is-suggested');
      AtlasProgress.earn('booking');
      d15.setAttribute('aria-pressed','true'); d15.setAttribute('aria-label','Ночь на 15 октября забронирована'); d15.classList.add('is-booked'); d15.innerHTML = '15<small>ночь</small>';
      // бронь пришивается: кружок нитью вокруг числа (маленькая пружина)
      animate(d15, K.REDUCE ? { scale: 1, duration: 0 } : { scale: [1.5, 1], rotate: [-10, 0], ease: anime.spring({ mass: 1, stiffness: 240, damping: 12 }) });
      K.haptic();
      const ticket=document.createElement('button');
      ticket.type='button';ticket.className='night-ticket';
      ticket.setAttribute('aria-label','Перевернуть билет на 15 октября');
      ticket.setAttribute('aria-pressed','false');
      ticket.innerHTML='<span class="stub">15<small>ОКТ</small></span><span class="ticket-text"><small>БРОНЬ НА ДВОИХ</small><em>Вся ночь</em></span><span class="ticket-moon" aria-hidden="true">☾</span>';
      const flip=document.createElement('p');
      flip.className='ticket-hint';
      flip.textContent='Коснись билета, чтобы перевернуть';
      page.after(ticket,flip);
      ticket.onclick=()=>{
        flip.hidden=true;
        const reverse=ticket.classList.toggle('turned');
        ticket.setAttribute('aria-pressed',String(reverse));
        ticket.querySelector('.ticket-text').innerHTML=reverse?'<small>15 · 10 · 2026</small><em>Лиза и Владислав</em>':'<small>БРОНЬ НА ДВОИХ</small><em>Вся ночь</em>';
        if(!K.REDUCE)ticket.animate([{transform:'scaleX(1)'},{transform:'scaleX(.08)'},{transform:'scaleX(1)'}],{duration:380,easing:'ease-in-out'});
      };
      animate(note, { opacity: 0, duration: 300, ease: 'inQuad', onComplete: () => { note.textContent = 'Эта ночь — наша'; animate(note, { opacity: [0, 1], duration: 500, ease: 'outCubic' }); } });
      K.reveal(s2.map((m) => m.el), 500, 400);
      K.reveal([night], 1400, 0);
      K.later(() => sh.showNext(), 1600);
      K.codaIn(cd, null, 1500);
    }));
    anime.utils.set([top, page, night], { opacity: 0 });
    return {
      theme: 'day',
      enter() {
        sh.root.classList.remove('on-photo', 'is-night'); sh.snow.set(0, true);
        K.reveal([top, page], 150, 400);
        // календарь ниже экрана: после паузы на чтение лист сам доезжает до него
        K.later(() => { const pad = el.querySelector('.scene__pad'), pr = pad.getBoundingClientRect(), cr = page.getBoundingClientRect(), over = cr.bottom + 16 - pr.bottom; if (over > 0) K.glide(pad, pad.scrollTop + over); }, 2600);
        d15.setAttribute('aria-label', 'Забронировать ночь на 15 октября');
      },
    };
  }

  window.STOP_PAGES[10] = { open(onClose) {
    const sh = K.Shell({ title: 'Октябрь 2026', steps: 1, onClose });
    K.run(sh, [diary]);
  } };
})();

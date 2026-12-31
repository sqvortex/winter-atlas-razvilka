/* Остановка 3 — Февраль. Два сна 3–4 февраля и письмо в ночь на 27-е.
   Одна страница: её голосовые той ночью, его письмо на бумаге, утром — её ответ. */
(() => {
  'use strict';
  const K = window.StopKit, W = window.FEB_WORDS;
  const M = 'media/feb/';
  const V = (n, dur) => ({ src: M + n, words: W[n], dur });

  // Два сна. Утром 3-го — запись Лизы, на следующий день — сообщение Влада.
  function landscape(flight) {
    const id=flight?'isle':'road';
    const tree=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})">
      <path d="M-1 0v-14h2V0" fill="#604947"/>
      <path d="M0-57 -10-33 -6-35 -15-18 -9-20 -19-4 0-7 19-4 10-19 16-17 6-35 11-32Z" fill="#375863"/>
      <path d="M0-57 -10-33 0-40 11-32ZM-6-35 -15-18 0-28 16-17 8-31 13-21 0-33 -11-22ZM-9-20 -19-4 0-13 19-4 13-13 13-9 0-18 -14-9Z" fill="#f3f5e9"/>
    </g>`;
    const car=`<g class="fd-car">
      <ellipse cx="0" cy="3" rx="39" ry="3" fill="#283344" opacity=".23"/>
      <path d="M-34-4 -34-15Q-34-19-29-19L-24-20-17-33Q-15-36-10-36H8Q12-36 22-20L32-17Q36-16 36-4Z" fill="#974052" stroke="#69353b"/>
      <path d="M-20-21 -14-33H-5V-21ZM-2-33H8L18-21H-2Z" fill="#ffdfaa"/>
      <path d="M-34-15H27L35-13M-18-36H10" fill="none" stroke="#ffd99c" stroke-width="2"/>
      <path d="M-4-20V-6" stroke="#713b47"/><path d="M-1-18H4" stroke="#fcf1d0"/>
      <circle cx="33" cy="-13" r="3" fill="#fff8d2"/>
      ${[-21,22].map(x=>`<circle cx="${x}" cy="-4" r="7" fill="#293d4b"/><circle cx="${x}" cy="-4" r="3.3" fill="#f7ecd9"/>`).join('')}
    </g>`;
    const plane=`<g class="fd-plane" stroke="#88634a" stroke-linejoin="round" stroke-width=".95">
      <path d="M-34-13 38-20 -12 15 -14 2Z" fill="#fff8da"/>
      <path d="M-14 2 38-20 -6 5 -12 15Z" fill="#ce9a72"/>
      <path d="M-12 15 -6 5 38-20 1 11Z" fill="#ac634a"/>
      <path d="M-6 5 38-20 17 26Z" fill="#fff1c8"/>
    </g>`;
    return `<svg class="fd-view" viewBox="0 0 360 184" role="img" aria-label="${flight?'Бумажный самолётик летит к острову':'Машинка едет через заснеженный лес'}">
      <defs>
        <linearGradient id="${id}-sky" x2="0" y2="1"><stop stop-color="${flight?'#83b9c9':'#7798b7'}"/><stop offset=".69" stop-color="${flight?'#ffdab3':'#f8dcc9'}"/><stop offset="1" stop-color="#fff5da"/></linearGradient>
        <clipPath id="${id}-frame"><path d="M1 116Q3 77 41 74Q44 32 104 37C142-9 235-6 260 40Q320 30 326 83Q375 98 349 143C319 183 247 164 203 174S96 168 48 164Q-4 161 1 116Z"/></clipPath>
        <g id="${id}-palm"><path d="M0 0Q-1-21-14-36" fill="none" stroke="#825b47" stroke-width="3"/><path d="M-14-36Q-33-46-38-25Q-26-33-14-36Q-29-34-25-16Q-22-29-14-36Q-4-32 0-20Q2-32-14-36Q1-41 10-32Q4-47-14-36Q-20-54-32-50Q-20-45-14-36" fill="#375d56"/></g>
      </defs>
      <g clip-path="url(#${id}-frame)">
        <path fill="url(#${id}-sky)" d="M0 0h360v184H0z"/>
        <circle cx="${flight?258:212}" cy="79" r="38" fill="#fff4cc" opacity=".3"/>
        <circle cx="${flight?258:212}" cy="79" r="27" fill="#fff2c9"/>
        <path d="M15 91Q45 80 61 85Q84 60 119 87L151 91ZM213 58Q244 52 258 55Q281 31 310 56L327 58Z" fill="#fff9ee" opacity=".72"/>
        ${flight?`
        <path d="M0 112H360V184H0Z" fill="#79acb5"/>
        <path d="M0 133Q124 120 212 144T370 125V185H0" fill="#528893"/>
        <path d="M216 116H285M234 121H275M49 126H106M243 155H327M131 157H192M83 146H173" stroke="#fff5d5" stroke-width="2" opacity=".72"/>
        <path d="M190 144Q248 106 323 142Q277 157 190 144" fill="#ffde9e"/>
        <path d="M224 131Q237 119 248 125Q270 107 291 132Z" fill="#668575"/>
        <use href="#isle-palm" transform="translate(253 131) scale(1.2)"/><use href="#isle-palm" transform="translate(265 130) scale(-.84 .84)"/>`:`
        <path d="M0 111L89 67 141 104 181 85 231 115 308 76 360 109V184H0" fill="#829aa7"/>
        <path d="M60 81 89 67 114 85 94 79 90 84 80 78ZM285 89 308 76 337 94 307 84 302 89 298 85Z" fill="#f9f4e3"/>
        <path d="M0 95Q44 88 122 122Q188 152 288 98Q324 84 360 112V184H0" fill="#acbfbe"/>
        ${[[37,128,.78],[61,137,1.21],[90,126,.64],[265,126,.71],[286,122,1.2],[312,139,.93],[331,126,.61]].map(a=>tree(...a)).join('')}
        <path d="M0 136Q70 109 137 130T269 127Q332 111 360 133V184H0Z" fill="#fff9ec"/>
        <path d="M-5 159Q89 123 172 149T370 130V184H0" fill="#c6d6d7"/>
        ${Array.from({length:44},(_,i)=>`<circle cx="${i*113%350}" cy="${i*79%136}" r="${.6+i%3*.45}" fill="#fffcf0"/>`).join('')}`}
        <path class="fd-route" pathLength="1" d="${flight?'M-6 144C80 166 100 61 51 84S105 130 171 70':'M-6 153Q62 129 162 145T366 128'}" fill="none" stroke="var(--thread)" stroke-width="2" stroke-linecap="round"/>
        ${flight?'<g class="fd-fold">'+car+'</g>'+plane:car}
      </g>
    </svg>`;
  }

  function dream(flight) {
    return (el,sh)=>{
      el.innerHTML=`<div class="scene__pad fd-pad"><div class="fd-sheet ${flight?'fd-flight':'fd-road'}">
        <p class="page__date">${flight?'4 февраля · 14:53':'3 февраля · 13:30–13:31'}</p>
        <h2>${flight?'На следующий день<br>я рассказал свой сон':'Вообще-то, мне сегодня<br>сон приснился'}</h2>
        ${landscape(flight)}
        <div class="fd-card"><p class="fd-name">${flight?'Влад':'Лиза'}</p>
          ${flight?'<p>Ну и кароч как-то с тобой встретились и полетели на остров какой-то</p>':''}
        </div>
        <p class="fd-end">${flight?'Мы ещё ни разу не встречались.<br>А во сне уже успели вместе попутешествовать.':'«Ну я думаю, это вещий сон».<br><small>Лиза · 13:31</small>'}</p>
      </div></div>`;
      let v;
      if(!flight){
        v=K.voice({src:M+'dream',dur:33,time:'Голосовое',
          words:[['Мы',.6],['с',.92],['тобой',1],['поехали',1.45],['в',2.08],['путешествие…',2.18]]});
        const card=el.querySelector('.fd-card');
        card.append(v.el);
        const more=document.createElement('details');
        more.innerHTML=`<summary>Весь текст голосового</summary><p>Мы с тобой поехали в путешествие. Оно было как в настоящем, но именно вместе с машинкой вот этой из игрушки.</p>
          <p>Вот. И что-то в моменте я смотрю в окно, ну, в машину, и вижу твоё лицо. У тебя какие-то длинные волосы, не знаю почему.</p>
          <p>И ты начинаешь просто угорать и вот эти звуки издавать. А-а-а.</p>`;
        card.append(more);
        more.ontoggle=()=>{
          if(sh.closed||!el.classList.contains('is-active'))return;
          const pad=el.querySelector('.fd-pad');
          sh.reading=pad;
          if(sh.next.classList.contains('is-on'))sh.showNext('Мой сон');
        };
      }
      return {theme:'day',enter(){
        sh.snow.set(flight?0:.1,true);
        sh.showNext(flight?'К письму':'Мой сон');
      },leave(){v?.pause();}};
    };
  }

  function night(el, sh) {
    el.innerHTML = `<div class="scene__pad"><div class="page feb">
      <div class="feb__top">
        <p class="page__date">Ночь на 27 февраля 2026</p>
        <h2 class="page__h">Той ночью ты говорила, а&nbsp;я&nbsp;написал письмо</h2>
        <div class="slips feb__voices"></div>
        <button class="feb__unfold" type="button" aria-controls="feb-letter" aria-expanded="false">Развернуть письмо</button>
      </div>
      <div class="feb__fold" id="feb-letter" hidden inert>
        <div class="feb__fold-clip">
          <article class="paper feb__letter">
            <p class="paper__head">Влад, 04:31</p>
            <p>То, что мы с тобой общаемся, это очень круто, мне это очень нравится, мне комфортно с тобой и весело.</p>
            <p>Время, которое мы играем с тобой или просто общаемся, это <span class="feb__hl">безумно ценное время для меня</span>.</p>
            <p>Да, у нас бывают различные недопонимания, обиды, даже чуть до конфликтов не доходит, но всё же время, которое мы проводим вместе, когда нам весело и комфортно, стоит этих конфликтов.</p>
            <p>Я не собираюсь прерывать это общение.</p>
            <p class="paper__head">04:46</p>
            <p>Никто никуда не пропадёт и <span class="feb__hl">не разорвёт</span> общение.</p>
            <p class="paper__sign">Доброй ночи, улыбнись, когда проснёшься&nbsp;😊</p>
          </article>
        </div>
      </div>
      <div class="page__sec feb__morning"><p class="page__date">Утром</p><div class="slips"></div></div>
    </div></div>`;
    const cd = K.coda('Я и сейчас подписался бы под каждой строчкой того письма.');
    el.querySelector('.feb').appendChild(cd);
    const voices = [K.slip('her', '02:54', null, V('01', 5)), K.slip('her', '04:04', null, V('02', 4))];
    voices.forEach((m) => el.querySelector('.feb__voices').appendChild(m.el));
    voices[0].voice.onEnd = () => voices[1].voice.play();
    const morning = K.slip('her', '08:09', ['Меня отрубило тогда извини', 'Как по щелчку']);
    el.querySelector('.feb__morning .slips').appendChild(morning.el);
    const top = el.querySelector('.feb__top'), sec = el.querySelector('.feb__morning');
    const unfold = el.querySelector('.feb__unfold'), fold = el.querySelector('.feb__fold');
    unfold.addEventListener('click', () => {
      unfold.setAttribute('aria-disabled', 'true');
      fold.classList.add('is-unfolding');
      fold.hidden = false;
      const finish = () => {
        if (sh.closed) return;
        fold.classList.remove('is-unfolding');
        fold.inert = false;
        unfold.setAttribute('aria-expanded', 'true');
        AtlasProgress.earn('letter');
        unfold.textContent = 'Письмо развёрнуто';
        sh.showNext();
      };
      const [motion] = fold.getAnimations();
      if (motion) motion.finished.then(finish, finish);
      else finish();
    }, { once: true });
    anime.utils.set([top, sec], { opacity: 0 });
    [...voices, morning].forEach((m) => { m.el.style.opacity = 1; });
    return {
      theme: 'night',
      enter() {
        sh.root.classList.remove('on-photo'); sh.root.classList.add('is-night'); sh.snow.set(0.12, false);
        K.reveal([top, sec], 150, 450);
        K.codaIn(cd, null, 1250);
      },
      leave() { K.stopAllVoices(); },
    };
  }

  function open(onClose) {
    const sh = K.Shell({ title: 'Февраль 2026', steps: 3, onClose });
    K.run(sh, [dream(false), dream(true), night]);
  }

  window.STOP_PAGES[2] = { open };
})();

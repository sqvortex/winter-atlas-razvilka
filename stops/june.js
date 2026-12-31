/* Остановка 7. Июнь 2026 — три листа одной остановки. */
(() => {
  'use strict';
  const K = window.StopKit;

  const leaves = [
    {
      date: '5 июня 2026',
      title: 'Я тебя дождусь',
      intro: 'У тебя работа, у меня практика в универе. Видимся по вечерам, а днём ты пропадаешь на нашем сервере в Майнкрафте.',
      messages: [
        ['his', '09:27', 'Ну или когда я приду полистаем'],
        ['her', '09:28', 'я тебя дождусь'],
        ['his', '09:28', 'Не сомневаюсь 😊'],
      ],
      end: 'Мне нравилось знать, что после долгого дня меня кто-то ждёт',
      next: 'К фотокарточкам',
    },
    {
      date: '10 июня 2026 · 16:07',
      title: 'Твои фотокарточки',
      album: 'mc',
      pictures: [1, 2, 3, 4],
      messages: [
        ['her', '16:07', 'фотокарточки'],
        ['his', '16:09', 'Выбрала играться в майнкрафт, вместо посиделок со мной 😒'],
        ['her', '16:09', 'ты на учебе 😑'],
      ],
      end: 'Даже когда мы не были на звонке, ты делилась со мной нашим маленьким миром',
      next: 'К нашему дому',
    },
    {
      date: 'Июнь 2026',
      title: 'Наш дом',
      album: 'house',
      pictures: [2, 1, 3, 4, 5],
      messages: [
        ['her', '7 июля, 12:52', 'А как найти дом'],
        ['his', '12:53', 'Побегай по крепости этой, там где-то будет лесенка из блоков'],
      ],
      end: 'Помнишь, ты спросила, как найти дом? А я сейчас смотрю на эти снимки и думаю, как мне нравится говорить «наш дом».',
      next: 'Вернуться к карте',
    },
  ];

  const stitch = (height, paths) => `<svg class="jun-stitch" aria-hidden="true" viewBox="0 0 360 ${height}">
    ${paths.map(d => `<path pathLength="1" d="${d}"/>`).join('')}
  </svg>`;

  const windows = `<div class="jun-windows">
    <img src="media/jun/windows.svg" alt="" width="360" height="152">
    ${stitch(152, ['M100 139 C132 157 139 99 180 120 C210 100 182 85 180 102 C174 84 150 102 180 120 C215 143 218 151 263 138'])}
  </div>`;

  // По одному стежку от середины разворота к каждой проявленной карточке.
  const albumThread = stitch(244, [
    'M180 122 C142 127 143 107 110 112 S73 127 45 110',
    'M180 122 C206 120 231 102 262 111 S288 122 313 108',
    'M180 122 C167 145 185 190 172 217 Q168 234 155 232 T109 234',
    'M180 122 C193 142 175 196 189 220 S236 226 263 235',
  ]);
  const homeThread = stitch(270, [
    'M86 181 C140 211 183 162 215 186 S299 181 342 199 C373 211 374 267 341 268 S287 258 238 266 S159 257 112 266 S20 276 17 261 C15 250 42 250 34 266 S-5 264 -220 260',
  ]);

  function album(el, leaf) {
    const home = leaf.album === 'house';
    const group = el.querySelector('.jun-prints');
    const hint = el.querySelector('.jun-hint');
    group.innerHTML = home ? homeThread : albumThread;
    const stitches = group.querySelectorAll('.jun-stitch path');
    const cards = leaf.pictures.map((number, i) => {
      const title = (home ? 'Наш дом, снимок ' : 'Фотокарточка из игры ') + (i + 1);
      const src = `media/jun/${leaf.album}${number}.jpg`;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'jun-print';
      button.innerHTML = `<img alt="" decoding="async"><span class="jun-veil" aria-hidden="true">
        <svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice">
          <circle cx="80" cy="39" r="13" fill="#fff5c9"/>
          <path fill="#fffaf0" d="M37 24l1 4 4 1-4 1-1 4-1-4-4-1 4-1zm75-9 1 5 5 1-5 1-1 5-1-5-5-1 5-1zM55 12h2v2h-2zm69 23h2v2h-2z"/>
          <path fill="currentColor" opacity=".38" d="M0 39l30 9 18-3 32 13 32-16 20 1 28-14v61H0Z"/>
          <path fill="currentColor" opacity=".7" d="M0 48q49 0 83 21 29-8 77-20v41H0Z"/>
          <path fill="currentColor" d="M0 62l15 4 7-14-3 1 6-14 6 14-3-1 6 16 21 9 74-11 5-10-2 1 4-10 5 10-3-1 4 8 18-5v31H0Z"/>
        </svg></span>`;
      const img = button.querySelector('img');
      const update = () => {
        const action = button.classList.contains('retry') ? 'Повторить загрузку' :
          button.classList.contains('developed') ? 'Увеличить' : 'Проявить';
        button.setAttribute('aria-label', action + ': ' + title);
      };
      img.onerror = () => { button.classList.add('retry'); update(); };
      img.onload = () => { button.classList.remove('retry'); update(); };
      const id = leaf.album + number;
      if ((home && i === 0) || AtlasProgress.has(id)) {
        button.classList.add('developed', 'restored');
        if (!home) stitches[i].classList.add('draw', 'restored');
      }
      update();
      img.src = src;
      button.addEventListener('click', () => {
        if (button.classList.contains('retry')) { img.src = src; return; }
        if (button.classList.contains('developed')) {
          const shown = cards.filter(c => c.button.classList.contains('developed'));
          Moments.album(el, shown, cards[i]);
          return;
        }
        AtlasProgress.earn(id);
        button.classList.add('developed');
        update();
        if (!home) stitches[i].classList.add('draw');
        updateHint();
      });
      group.insertBefore(button, group.lastElementChild);
      return { button, title, src };
    });
    function updateHint() {
      const count = group.querySelectorAll('.developed').length;
      hint.textContent = count === cards.length
        ? 'Все снимки проявились. Коснись любого, чтобы увеличить.'
        : `Проявлено ${count} из ${cards.length}. Ещё одно касание увеличит снимок.`;
    }
    if (leaf.pictures.some(n => AtlasProgress.has(leaf.album + n))) updateHint();
  }

  function scene(leaf) {
    return (el, sh) => {
      el.innerHTML = `<div class="scene__pad">
        <article class="jun-leaf jun-${leaf.album || 'evening'}">
          <header>
            <p class="jun-date">${leaf.date}</p>
            <h2>${leaf.title}</h2>
          </header>
          ${leaf.album ? `<div class="jun-prints" role="group" aria-label="${leaf.album === 'mc' ? 'Твои фотокарточки из игры' : 'Наш дом'}"></div>
            <p class="jun-hint" aria-live="polite">Коснись, чтобы проявить. Ещё раз — чтобы увеличить.</p>`
            : `${windows}<p class="jun-intro">${leaf.intro}</p>`}
          <div class="slips"></div>
          <p class="jun-end">${leaf.end}</p>
        </article>
      </div>`;
      if (leaf.album) album(el, leaf);
      const slips = el.querySelector('.slips');
      for (const message of leaf.messages) slips.append(K.slip(...message).el);

      let timer;
      return {
        theme: 'day',
        enter() {
          sh.snow.set(0, true);
          const show = () => sh.showNext(leaf.next);
          if (K.REDUCE) show();
          else timer = setTimeout(show, leaf.album === 'house' ? 1550 : 780);
        },
        leave() {
          clearTimeout(timer);
          el.inert = true;
        },
      };
    };
  }

  function open(onClose) {
    const sh = K.Shell({ title: 'Июнь 2026', cls: 'june', steps: leaves.length, onClose });
    K.run(sh, leaves.map(scene));
  }
  window.STOP_PAGES[6] = { open };
})();
